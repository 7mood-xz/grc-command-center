import { FRAMEWORKS } from "../data/frameworks.js";
import { CONTROLS } from "../data/controls.js";

export const STATUSES = ["none", "partial", "done"];
export const VERSION = 3;
// Residual scores above the appetite need action; 9 keeps "high" and "critical" above it by default.
export const DEFAULT_APPETITE = 9;
export const TREATMENTS = ["mitigate", "accept", "transfer", "avoid"];
export const emptyState = () => ({ version: VERSION, controls: {}, exclusions: {}, risks: [], appetite: DEFAULT_APPETITE });
export const reqKey = (fwId, ref) => `${fwId}:${ref}`;

const BLANK = { status: "none", maturity: 0, owner: "", notes: "" };
export const controlState = (state, id) => ({ ...BLANK, ...state.controls[id] });
export const mappedControls = (fwId, ref) => CONTROLS.filter((c) => c.maps[fwId]?.includes(ref));

// A requirement is only as good as the controls behind it: met when every mapped
// control is done, a gap when none has started, partial in between.
export function assess(state, fw, ref) {
  const reason = state.exclusions[reqKey(fw.id, ref)];
  const controls = mappedControls(fw.id, ref);
  if (reason) return { status: "na", reason, controls, maturity: null };
  const states = controls.map((c) => controlState(state, c.id));
  const maturity = states.length ? Math.min(...states.map((s) => s.maturity)) : 0;
  let status = "partial";
  if (states.length === 0 || states.every((s) => s.status === "none")) status = "gap";
  // Where a framework sets a minimum maturity, "done" below that level is not enough.
  else if (states.every((s) => s.status === "done") && maturity >= (fw.targetMaturity ?? 0)) status = "met";
  return { status, controls, maturity };
}

export function summarise(state, fw) {
  const counts = { met: 0, partial: 0, gap: 0, na: 0 };
  let maturity = 0;
  for (const r of fw.reqs) {
    const a = assess(state, fw, r.ref);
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
export const nextRiskId = (risks) => `RSK-${String(Math.max(0, ...risks.map((r) => Number(r.id.slice(4)) || 0)) + 1).padStart(3, "0")}`;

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
  // Version 1 had no risks and version 2 no appetite; both load with the defaults.
  if (!isObj(raw) || ![1, 2, VERSION].includes(raw.version) || !isObj(raw.controls) || !isObj(raw.exclusions)) throw new Error("not a backup");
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
    const reason = text(raw.exclusions[reqKey(fw.id, ref)], 500).trim();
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
  if (Number.isInteger(raw.appetite) && raw.appetite >= 1 && raw.appetite <= 25) out.appetite = raw.appetite;
  return out;
}
