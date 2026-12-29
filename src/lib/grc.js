import { FRAMEWORKS } from "../data/frameworks.js";
import { CONTROLS } from "../data/controls.js";

export const STATUSES = ["none", "partial", "done"];
export const VERSION = 8;
export const SEVERITIES = ["low", "medium", "high", "critical"];
// Residual scores above the appetite need action; 9 keeps "high" and "critical" above it by default.
export const DEFAULT_APPETITE = 9;
export const TREATMENTS = ["mitigate", "accept", "transfer", "avoid"];
export const emptyState = () => ({ version: VERSION, controls: {}, exclusions: {}, risks: [], appetite: DEFAULT_APPETITE, evidence: [], findings: [], vendors: [], policies: [], history: [] });
export const reqKey = (fwId, ref) => `${fwId}:${ref}`;

const BLANK = { status: "none", maturity: 0, owner: "", notes: "" };
export const controlState = (state, id) => ({ ...BLANK, ...state.controls[id] });
export const localToday = () => new Date().toLocaleDateString("sv"); // YYYY-MM-DD in the user's own time zone
export const addDays = (day, n) => { const d = new Date(`${day}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

// Evidence with no expiry date never expires. ISO dates compare correctly as strings.
export function evidenceStatus(e, today) {
  if (!e.expires) return "current";
  if (e.expires < today) return "expired";
  return e.expires <= addDays(today, 30) ? "expiring" : "current";
}

// An implemented control whose evidence has all expired counts only as in progress.
// A control with no evidence linked keeps its status, so recording evidence is never a penalty.
export function effectiveStatus(state, id, today) {
  const s = controlState(state, id);
  const linked = (state.evidence ?? []).filter((e) => e.controls.includes(id));
  const stale = s.status === "done" && linked.length > 0 && linked.every((e) => evidenceStatus(e, today) === "expired");
  return { ...s, status: stale ? "partial" : s.status, stale, evidence: linked.length };
}
// ECC is mapped by subdomain (e.g. 2-2): a library control mapped there covers every ECC control inside it (2-2-1 ... 2-2-4).
const eccSub = (ref) => ref.split("-").slice(0, 2).join("-");
export const mappedControls = (fwId, ref) => CONTROLS.filter((c) => c.maps[fwId]?.includes(fwId === "ecc" ? eccSub(ref) : ref));

// A requirement is only as good as the controls behind it: met when every mapped
// control is done, a gap when none has started, partial in between.
export function assess(state, fw, ref, today = localToday()) {
  const reason = state.exclusions[reqKey(fw.id, ref)];
  const controls = mappedControls(fw.id, ref);
  if (reason) return { status: "na", reason, controls, maturity: null };
  const states = controls.map((c) => effectiveStatus(state, c.id, today));
  const maturity = states.length ? Math.min(...states.map((s) => s.maturity)) : 0;
  let status = "partial";
  if (states.length === 0 || states.every((s) => s.status === "none")) status = "gap";
  // Where a framework sets a minimum maturity, "done" below that level is not enough.
  else if (states.every((s) => s.status === "done") && maturity >= (fw.targetMaturity ?? 0)) status = "met";
  return { status, controls, maturity };
}

export function summarise(state, fw, today = localToday()) {
  const counts = { met: 0, partial: 0, gap: 0, na: 0 };
  let maturity = 0;
  for (const r of fw.reqs) {
    const a = assess(state, fw, r.ref, today);
    counts[a.status]++;
    maturity += a.maturity ?? 0;
  }
  const inScope = fw.reqs.length - counts.na;
  // Floor, so 100% only ever means every in-scope requirement is met.
  return {
    ...counts, inScope,
    pct: inScope ? Math.floor((counts.met / inScope) * 100) : 0,
    maturity: inScope ? Math.round((maturity / inScope) * 10) / 10 : 0,
  };
}

// Risk score is likelihood x impact on a 5x5 grid (1-25).
export const riskLevel = (score) => (score >= 15 ? "critical" : score >= 10 ? "high" : score >= 5 ? "medium" : "low");
const nextId = (prefix) => (list) => `${prefix}-${String(Math.max(0, ...list.map((r) => Number(r.id.slice(4)) || 0)) + 1).padStart(3, "0")}`;
export const nextRiskId = nextId("RSK");
export const nextEvidenceId = nextId("EVD");
export const nextFindingId = nextId("FND");
export const nextVendorId = nextId("VND");
export const nextPolicyId = nextId("POL");

// A finding is fixed only when proof of the fix is on file and still valid.
export const canCloseFinding = (f, state, today) =>
  f.evidence.some((id) => { const e = state.evidence.find((x) => x.id === id); return e && evidenceStatus(e, today) !== "expired"; });
export const findingView = (f, today) => ({ overdue: f.status === "open" && !!f.due && f.due < today });

// today is "YYYY-MM-DD"; ISO dates compare correctly as strings.
export function riskView(r, today, appetite = DEFAULT_APPETITE) {
  const inherent = r.likelihood * r.impact;
  const residual = r.resLikelihood * r.resImpact;
  const acceptance = r.treatment !== "accept" ? null : !r.acceptedUntil ? "missing" : r.acceptedUntil < today ? "expired" : "valid";
  return { inherent, residual, level: riskLevel(residual), acceptance, residualAboveInherent: residual > inherent, aboveAppetite: residual > appetite };
}

const text = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

// Backups come from disk and may be edited or from elsewhere: keep only known ids and valid values.
export function parseBackup(json) {
  const raw = JSON.parse(json);
  // Older versions lack risks (v1), appetite (v2), evidence (v3), findings (v4), vendors (v5), policies (v6) or history (v7); they load with the defaults.
  if (!isObj(raw) || ![1, 2, 3, 4, 5, 6, 7, VERSION].includes(raw.version) || !isObj(raw.controls) || !isObj(raw.exclusions)) throw new Error("not a backup");
  const out = emptyState();
  for (const { id } of CONTROLS) {
    const s = raw.controls[id];
    if (!isObj(s)) continue;
    out.controls[id] = {
      status: STATUSES.includes(s.status) ? s.status : "none",
      maturity: Number.isInteger(s.maturity) && s.maturity >= 0 && s.maturity <= 5 ? s.maturity : 0,
      owner: text(s.owner, 120),
      notes: text(s.notes, 2000),
    };
  }
  for (const fw of FRAMEWORKS) for (const { ref } of fw.reqs) {
    // Before control level (v8 and older), ECC exclusions were saved per subdomain; they apply to each of its controls.
    const own = text(raw.exclusions[reqKey(fw.id, ref)], 500).trim();
    const reason = own || (fw.id === "ecc" ? text(raw.exclusions[reqKey("ecc", eccSub(ref))], 500).trim() : "");
    if (reason) out.exclusions[reqKey(fw.id, ref)] = reason;
  }
  const known = new Set(CONTROLS.map((c) => c.id));
  const seen = new Set();
  const level = (v, d) => (Number.isInteger(v) && v >= 1 && v <= 5 ? v : d);
  out.risks = (Array.isArray(raw.risks) ? raw.risks : []).slice(0, 1000).flatMap((r) => {
    if (!isObj(r) || typeof r.id !== "string" || !/^RSK-\d{3,6}$/.test(r.id) || seen.has(r.id)) return [];
    seen.add(r.id);
    // A blank title (cleared while editing) falls back to the id rather than losing the risk.
    const title = text(r.title, 200).trim() || r.id;
    const likelihood = level(r.likelihood, 3), impact = level(r.impact, 3);
    return [{
      id: r.id, title,
      likelihood, impact,
      resLikelihood: level(r.resLikelihood, likelihood), resImpact: level(r.resImpact, impact),
      treatment: TREATMENTS.includes(r.treatment) ? r.treatment : "mitigate",
      owner: text(r.owner, 120),
      controls: Array.isArray(r.controls) ? [...new Set(r.controls.filter((id) => known.has(id)))] : [],
      acceptedUntil: typeof r.acceptedUntil === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.acceptedUntil) ? r.acceptedUntil : "",
      notes: text(r.notes, 2000),
    }];
  });
  const date = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
  const seenEv = new Set();
  out.evidence = (Array.isArray(raw.evidence) ? raw.evidence : []).slice(0, 2000).flatMap((e) => {
    if (!isObj(e) || typeof e.id !== "string" || !/^EVD-\d{3,6}$/.test(e.id) || seenEv.has(e.id)) return [];
    seenEv.add(e.id);
    return [{
      id: e.id, title: text(e.title, 200).trim() || e.id,
      controls: Array.isArray(e.controls) ? [...new Set(e.controls.filter((id) => known.has(id)))] : [],
      collected: date(e.collected), expires: date(e.expires),
      owner: text(e.owner, 120), location: text(e.location, 500), notes: text(e.notes, 2000),
    }];
  });
  const evIds = new Set(out.evidence.map((e) => e.id));
  const seenF = new Set();
  out.findings = (Array.isArray(raw.findings) ? raw.findings : []).slice(0, 2000).flatMap((f) => {
    if (!isObj(f) || typeof f.id !== "string" || !/^FND-\d{3,6}$/.test(f.id) || seenF.has(f.id)) return [];
    seenF.add(f.id);
    const evidence = Array.isArray(f.evidence) ? [...new Set(f.evidence.filter((id) => evIds.has(id)))] : [];
    // Closed needs proof; a file that says closed without any linked evidence is reopened. (Evidence may expire after closing; that is fine.)
    const closed = f.status === "closed" && evidence.length > 0;
    return [{
      id: f.id, title: text(f.title, 200).trim() || f.id,
      severity: SEVERITIES.includes(f.severity) ? f.severity : "medium",
      owner: text(f.owner, 120), due: date(f.due),
      controls: Array.isArray(f.controls) ? [...new Set(f.controls.filter((id) => known.has(id)))] : [],
      evidence, status: closed ? "closed" : "open", closedOn: closed ? date(f.closedOn) : "",
      notes: text(f.notes, 2000),
    }];
  });
  const seenV = new Set();
  out.vendors = (Array.isArray(raw.vendors) ? raw.vendors : []).slice(0, 1000).flatMap((v) => {
    if (!isObj(v) || typeof v.id !== "string" || !/^VND-\d{3,6}$/.test(v.id) || seenV.has(v.id)) return [];
    seenV.add(v.id);
    const a = isObj(v.answers) ? v.answers : {};
    return [{
      id: v.id, name: text(v.name, 200).trim() || v.id, service: text(v.service, 200), owner: text(v.owner, 120),
      access: VENDOR_ACCESS.includes(v.access) ? v.access : "internal",
      answers: Object.fromEntries(VENDOR_QUESTIONS.map((k) => [k, ["yes", "no"].includes(a[k]) ? a[k] : ""])),
      notes: text(v.notes, 2000),
    }];
  });
  const seenP = new Set();
  out.policies = (Array.isArray(raw.policies) ? raw.policies : []).slice(0, 1000).flatMap((p) => {
    if (!isObj(p) || typeof p.id !== "string" || !/^POL-\d{3,6}$/.test(p.id) || seenP.has(p.id)) return [];
    seenP.add(p.id);
    return [{ id: p.id, title: text(p.title, 200).trim() || p.id, owner: text(p.owner, 120), status: p.status === "approved" ? "approved" : "draft",
      approved: date(p.approved), nextReview: date(p.nextReview), notes: text(p.notes, 2000) }];
  });
  out.history = (Array.isArray(raw.history) ? raw.history : []).slice(-HISTORY_MAX).flatMap((h) => {
    if (!isObj(h) || typeof h.at !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(h.at)
      || !HISTORY_KINDS.includes(h.kind) || !["created", "changed", "deleted"].includes(h.action) || !text(h.id, 40)) return [];
    return [{ at: h.at, by: text(h.by, 120), kind: h.kind, id: text(h.id, 40), action: h.action,
      fields: Array.isArray(h.fields) ? h.fields.filter((f) => typeof f === "string" && f.length <= 40).slice(0, 20) : [] }];
  });
  if (Number.isInteger(raw.appetite) && raw.appetite >= 1 && raw.appetite <= 25) out.appetite = raw.appetite;
  return out;
}

// Everything that needs someone's attention today, each list sorted most urgent first.
export function attention(state, today) {
  const soon = addDays(today, 30);
  const byDate = (key) => (a, b) => (a[key] || "").localeCompare(b[key] || "") || a.id.localeCompare(b.id);
  const expiredEvidence = state.evidence.filter((e) => evidenceStatus(e, today) === "expired").sort(byDate("expires"));
  const overdueFindings = state.findings.filter((f) => findingView(f, today).overdue).sort(byDate("due"));
  const risksAboveAppetite = state.risks.filter((r) => riskView(r, today, state.appetite).aboveAppetite)
    .sort((a, b) => b.resLikelihood * b.resImpact - a.resLikelihood * a.resImpact || a.id.localeCompare(b.id));
  const acceptanceDue = state.risks.filter((r) => r.treatment === "accept" && (!r.acceptedUntil || r.acceptedUntil <= soon)).sort(byDate("acceptedUntil"));
  const policiesDue = state.policies.filter((p) => ["overdue", "missing"].includes(policyView(p, today).review)).sort(byDate("nextReview"));
  return { expiredEvidence, overdueFindings, risksAboveAppetite, acceptanceDue, policiesDue,
    total: expiredEvidence.length + overdueFindings.length + risksAboveAppetite.length + acceptanceDue.length + policiesDue.length };
}

// Data for the printable report: each framework's score, the requirements not yet met, and the exclusions.
export const gapReport = (state, today) => FRAMEWORKS.map((fw) => {
  const rows = fw.reqs.map((req) => ({ ref: req.ref, req, ...assess(state, fw, req.ref, today) }));
  return {
    fw, summary: summarise(state, fw, today),
    open: rows.filter((r) => r.status === "gap" || r.status === "partial"),
    excluded: rows.filter((r) => r.status === "na").map(({ ref, req, reason }) => ({ ref, req, reason })),
  };
});

// CSV for spreadsheets: BOM so Excel reads Arabic; cells starting with = + - @ get a ' so they are never run as formulas.
export const toCsv = (rows) => "\uFEFF" + rows.map((row) => row.map((v) => {
  let s = v == null ? "" : String(v);
  if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}).join(",")).join("\r\n") + "\r\n";

// ISO 27001 Statement of Applicability: every Annex A control, whether it applies and why.
export const soaRows = (state, today) => {
  const iso = FRAMEWORKS.find((f) => f.id === "iso");
  return iso.reqs.map((req) => {
    const a = assess(state, iso, req.ref, today);
    return { ref: req.ref, req, applicable: a.status !== "na", justification: a.reason || "", status: a.status, controls: a.controls.map((c) => c.id) };
  });
};

// Rows (header first) for the three CSV downloads.
export const exportTables = (state, today) => ({
  requirements: [["framework", "ref", "label_en", "label_ar", "status", "excluded_reason", "controls"],
    ...FRAMEWORKS.flatMap((fw) => fw.reqs.map((req) => {
      const a = assess(state, fw, req.ref, today);
      return [fw.name, req.ref, req.en, req.ar, a.status, a.reason || "", a.controls.map((c) => c.id).join(" ")];
    }))],
  controls: [["id", "label_en", "label_ar", "status", "evidence_expired", "maturity", "owner", "evidence_items"],
    ...CONTROLS.map((c) => {
      const s = effectiveStatus(state, c.id, today);
      return [c.id, c.en, c.ar, s.status, s.stale ? "yes" : "no", s.maturity, s.owner, s.evidence];
    })],
  risks: [["id", "title", "inherent", "residual", "level", "treatment", "owner", "accepted_until", "above_appetite", "controls"],
    ...state.risks.map((r) => {
      const v = riskView(r, today, state.appetite);
      return [r.id, r.title, v.inherent, v.residual, v.level, r.treatment, r.owner, r.acceptedUntil, v.aboveAppetite ? "yes" : "no", r.controls.join(" ")];
    })],
});

// True when anything has been entered, so loading the sample must ask before replacing it.
export const hasData = (s) => Object.keys(s.controls).length + Object.keys(s.exclusions).length + s.risks.length + s.evidence.length + s.findings.length + s.vendors.length + s.policies.length > 0;

// Third-party risk: six safeguards a vendor should have. "Yes" means it is in place; no answer counts as missing.
export const VENDOR_QUESTIONS = ["certified", "contract", "mfa", "encryption", "breachNotice", "continuity"];
export const VENDOR_ACCESS = ["none", "internal", "personal"]; // what the vendor can reach: nothing, our systems or internal data, personal or sensitive data
// Missing safeguards at which the risk becomes medium / high / critical, per access level.
const VENDOR_STEPS = { none: [4, 99, 99], internal: [2, 4, 99], personal: [1, 2, 4] };
export function vendorView(v) {
  const missing = VENDOR_QUESTIONS.filter((k) => v.answers[k] !== "yes").length;
  const unanswered = VENDOR_QUESTIONS.filter((k) => !v.answers[k]).length;
  const steps = VENDOR_STEPS[v.access] ?? VENDOR_STEPS.internal;
  const level = ["low", "medium", "high", "critical"][steps.filter((n) => missing >= n).length];
  return { score: Math.round(((VENDOR_QUESTIONS.length - missing) / VENDOR_QUESTIONS.length) * 100), missing, unanswered, level };
}

// Quick fix list for one risk or finding: linked controls not yet in place, not started first,
// then in progress; ties go to the control behind the highest-scoring risk, then by id.
export function quickFixes(state, ids, today) {
  const known = new Set(CONTROLS.map((c) => c.id));
  const top = (id) => Math.max(0, ...state.risks.filter((r) => r.controls.includes(id)).map((r) => riskView(r, today, state.appetite).residual));
  const rank = { none: 0, partial: 1 };
  return [...new Set(ids)].filter((id) => known.has(id))
    .map((id) => ({ id, status: effectiveStatus(state, id, today).status, top: top(id) }))
    .filter((x) => x.status !== "done")
    .sort((a, b) => rank[a.status] - rank[b.status] || b.top - a.top || a.id.localeCompare(b.id))
    .map(({ id, status }) => ({ id, status }));
}

// Policy review: draft (no cycle yet), missing (approved but no next review date), overdue, soon (within 30 days) or ok.
export function policyView(p, today) {
  const noApprovalDate = p.status === "approved" && !p.approved;
  if (p.status !== "approved") return { review: "draft", noApprovalDate };
  if (!p.nextReview) return { review: "missing", noApprovalDate };
  const review = p.nextReview < today ? "overdue" : p.nextReview <= addDays(today, 30) ? "soon" : "ok";
  return { review, noApprovalDate };
}

// Change history: compare the state before and after an edit and log each record that was created, changed or deleted.
// Edits by the same person to the same record within 10 minutes fold into one entry, so typing is not logged per key.
export const HISTORY_MAX = 5000;
export const HISTORY_KINDS = ["risks", "evidence", "findings", "vendors", "policies", "controls", "exclusions", "appetite"];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function recordChanges(prev, next, by, at) {
  const items = (s, k) => (k === "appetite" ? { appetite: s.appetite }
    : Array.isArray(s[k]) ? Object.fromEntries(s[k].map((r) => [r.id, r])) : s[k] || {});
  const found = [];
  for (const kind of HISTORY_KINDS) {
    const a = items(prev, kind), b = items(next, kind);
    for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (!(id in b)) found.push({ kind, id, action: "deleted", fields: [] });
      else if (!(id in a)) found.push({ kind, id, action: kind === "appetite" ? "changed" : "created", fields: [] });
      else if (!same(a[id], b[id])) {
        const fields = typeof b[id] === "object" && b[id] ? Object.keys(b[id]).filter((f) => !same(a[id][f], b[id][f])) : [];
        found.push({ kind, id, action: "changed", fields: kind === "appetite" || kind === "exclusions" ? [] : fields });
      }
    }
  }
  if (!found.length) return next;
  const history = [...(prev.history || [])];
  for (const f of found) {
    const last = history.at(-1);
    if (f.action === "changed" && last && last.by === by && last.kind === f.kind && last.id === f.id && last.action !== "deleted"
      && Date.parse(at) - Date.parse(last.at) < 10 * 60 * 1000) {
      history[history.length - 1] = { ...last, at, fields: [...new Set([...last.fields, ...f.fields])] };
    } else history.push({ at, by, ...f });
  }
  return { ...next, history: history.slice(-HISTORY_MAX) };
}
