import test from "node:test";
import assert from "node:assert/strict";
import { FRAMEWORKS } from "../data/frameworks.js";
import { CONTROLS } from "../data/controls.js";
import { assess, effectiveStatus, emptyState, evidenceStatus, nextEvidenceId, mappedControls, nextRiskId, parseBackup, reqKey, riskLevel, riskView, summarise } from "./grc.js";

const fw = (id) => FRAMEWORKS.find((f) => f.id === id);
const withControls = (o) => ({ ...emptyState(), controls: o });

test("catalogue: expected sizes, unique refs, both languages", () => {
  assert.deepEqual(FRAMEWORKS.map((f) => [f.id, f.reqs.length]), [["ecc", 108], ["sama", 32], ["iso", 93], ["nist", 22], ["pdpl", 25]]);
  for (const f of FRAMEWORKS) {
    assert.equal(new Set(f.reqs.map((r) => r.ref)).size, f.reqs.length, f.id);
    for (const r of f.reqs) assert.ok(r.en && r.ar && r.group?.en && r.group?.ar, `${f.id} ${r.ref}`);
  }
});

test("mappings point at real requirements and leave none uncovered", () => {
  assert.equal(new Set(CONTROLS.map((c) => c.id)).size, CONTROLS.length);
  for (const c of CONTROLS) for (const [id, refs] of Object.entries(c.maps))
    // ECC maps to a subdomain (e.g. 2-2), which covers every control inside it (2-2-1 ... 2-2-4).
    for (const ref of refs) assert.ok(fw(id).reqs.some((r) => (id === "ecc" ? r.ref.startsWith(`${ref}-`) : r.ref === ref)), `${c.id} -> ${id} ${ref}`);
  for (const f of FRAMEWORKS) for (const r of f.reqs) assert.ok(mappedControls(f.id, r.ref).length, `unmapped ${f.id} ${r.ref}`);
});

test("requirement needs every mapped control", () => {
  const one = withControls({ "IAM-01": { status: "done", maturity: 3 } });
  assert.equal(assess(emptyState(), fw("ecc"), "2-2-3").status, "gap");
  assert.equal(assess(one, fw("ecc"), "2-2-3").status, "partial");
  const both = withControls({ ...one.controls, "IAM-02": { status: "done", maturity: 3 } });
  assert.equal(assess(both, fw("ecc"), "2-2-3").status, "met");
});

test("SAMA: done below maturity 3 is only partial", () => {
  const at = (maturity) => assess(withControls({ "GOV-02": { status: "done", maturity } }), fw("sama"), "3.1.3").status;
  assert.equal(at(2), "partial");
  assert.equal(at(3), "met");
});

test("exclusions leave the score's denominator", () => {
  const s = { ...emptyState(), exclusions: { [reqKey("pdpl", "Art. 24")]: "No credit data" } };
  const r = summarise(s, fw("pdpl"));
  assert.equal(r.na, 1);
  assert.equal(r.inScope, 24);
  assert.equal(r.pct, 0);
});

test("backup: round trip, and bad input is dropped or refused", () => {
  const risk = { id: "RSK-001", title: "Ransomware", likelihood: 4, impact: 5, resLikelihood: 2, resImpact: 5, treatment: "accept", owner: "CRO", controls: ["OPS-01"], acceptedUntil: "2027-06-30", notes: "" };
  const s = { ...withControls({ "GOV-01": { status: "done", maturity: 4, owner: "CISO", notes: "" } }), exclusions: { "iso:8.4": "No code" }, risks: [risk], appetite: 15, evidence: [{ id: "EVD-001", title: "Policy approval minutes", controls: ["GOV-01"], collected: "2026-12-01", expires: "", owner: "CISO", location: "Board pack Dec 2026", notes: "" }],
    findings: [{ id: "FND-001", title: "Policy not signed", severity: "high", owner: "CISO", due: "2027-01-15", controls: ["GOV-01"], evidence: ["EVD-001"], status: "closed", closedOn: "2026-12-20", notes: "" }] };
  assert.deepEqual(parseBackup(JSON.stringify(s)), s);
  const bad = parseBackup(JSON.stringify({ version: 5, appetite: 40, evidence: [{ id: "EVD-001", title: "", controls: ["NOPE", "GOV-01"], collected: "yesterday", expires: "2027-01-01", location: 7 }, { id: "bad" }], controls: { "GOV-01": { status: "x", maturity: 99, owner: 5 }, EVIL: {} }, exclusions: { "iso:99": "x", "iso:8.4": {} },
    risks: [{ id: "RSK-001", title: "  ", likelihood: 3 }, { id: "x", title: "bad id" }, { id: "RSK-002", title: "Keep", likelihood: 9, impact: 2, treatment: "ignore", controls: ["OPS-01", "NOPE", "OPS-01"], acceptedUntil: "soon" }, { id: "RSK-002", title: "duplicate" }] }));
  assert.deepEqual(bad, { version: 8, appetite: 9, findings: [], vendors: [], policies: [], history: [], evidence: [{ id: "EVD-001", title: "EVD-001", controls: ["GOV-01"], collected: "", expires: "2027-01-01", owner: "", location: "", notes: "" }], controls: { "GOV-01": { status: "none", maturity: 0, owner: "", notes: "" } }, exclusions: {},
    risks: [{ id: "RSK-001", title: "RSK-001", likelihood: 3, impact: 3, resLikelihood: 3, resImpact: 3, treatment: "mitigate", owner: "", controls: [], acceptedUntil: "", notes: "" }, { id: "RSK-002", title: "Keep", likelihood: 3, impact: 2, resLikelihood: 3, resImpact: 2, treatment: "mitigate", owner: "", controls: ["OPS-01"], acceptedUntil: "", notes: "" }] });
  for (const j of ["null", "[]", '{"version":9,"controls":{},"exclusions":{}}', "nope"]) assert.throws(() => parseBackup(j));
});

test("version 1 data still loads, with an empty risk register", () => {
  const v1 = { version: 1, controls: { "GOV-01": { status: "done", maturity: 3, owner: "", notes: "" } }, exclusions: {} };
  assert.deepEqual(parseBackup(JSON.stringify(v1)), { ...v1, version: 8, risks: [], appetite: 9, evidence: [], findings: [], vendors: [], policies: [], history: [] });
  assert.equal(parseBackup(JSON.stringify({ ...v1, version: 2, risks: [] })).appetite, 9);
});

test("risk scoring, levels, acceptance expiry and ids", () => {
  assert.deepEqual([1, 4, 5, 9, 10, 14, 15, 25].map(riskLevel), ["low", "low", "medium", "medium", "high", "high", "critical", "critical"]);
  const r = { likelihood: 4, impact: 5, resLikelihood: 2, resImpact: 3, treatment: "accept", acceptedUntil: "2027-01-31" };
  assert.deepEqual(riskView(r, "2027-01-31"), { inherent: 20, residual: 6, level: "medium", acceptance: "valid", residualAboveInherent: false, aboveAppetite: false });
  assert.equal(riskView(r, "2027-02-01").acceptance, "expired");
  assert.equal(riskView({ ...r, acceptedUntil: "" }, "2027-01-01").acceptance, "missing");
  assert.equal(riskView({ ...r, treatment: "mitigate" }, "2030-01-01").acceptance, null);
  assert.equal(riskView({ ...r, resLikelihood: 5, resImpact: 5 }, "2027-01-01").residualAboveInherent, true);
  assert.equal(riskView(r, "2027-01-01", 5).aboveAppetite, true);
  assert.equal(riskView(r, "2027-01-01", 6).aboveAppetite, false);
  assert.equal(nextRiskId([]), "RSK-001");
  assert.equal(nextRiskId([{ id: "RSK-009" }, { id: "RSK-002" }]), "RSK-010");
});

test("evidence: expiry status, and an implemented control with only expired evidence scores as partial", () => {
  assert.equal(evidenceStatus({ expires: "" }, "2027-01-01"), "current");
  assert.equal(evidenceStatus({ expires: "2026-12-31" }, "2027-01-01"), "expired");
  assert.equal(evidenceStatus({ expires: "2027-01-01" }, "2027-01-01"), "expiring");
  assert.equal(evidenceStatus({ expires: "2027-01-31" }, "2027-01-01"), "expiring");
  assert.equal(evidenceStatus({ expires: "2027-02-01" }, "2027-01-01"), "current");

  const ecc = FRAMEWORKS.find((f) => f.id === "ecc");
  const ref = ecc.reqs.find((r) => mappedControls("ecc", r.ref).length === 1).ref;
  const [ctl] = mappedControls("ecc", ref);
  const base = { ...emptyState(), controls: { [ctl.id]: { status: "done", maturity: 3, owner: "", notes: "" } } };
  const ev = (expires) => ({ id: "EVD-001", title: "x", controls: [ctl.id], collected: "", expires, owner: "", location: "", notes: "" });
  assert.equal(assess(base, ecc, ref, "2027-01-01").status, "met"); // no evidence: unchanged
  assert.equal(assess({ ...base, evidence: [ev("2027-06-01")] }, ecc, ref, "2027-01-01").status, "met");
  const stale = { ...base, evidence: [ev("2026-06-01")] };
  assert.equal(assess(stale, ecc, ref, "2027-01-01").status, "partial");
  assert.equal(effectiveStatus(stale, ctl.id, "2027-01-01").stale, true);
  assert.equal(assess({ ...base, evidence: [ev("2026-06-01"), { ...ev(""), id: "EVD-002" }] }, ecc, ref, "2027-01-01").status, "met");
  assert.equal(nextEvidenceId([{ id: "EVD-004" }]), "EVD-005");
});

test("findings: close only with linked current evidence; overdue only while open", async () => {
  const { canCloseFinding, findingView, nextFindingId } = await import("./grc.js");
  const ev = (id, expires) => ({ id, title: id, controls: [], collected: "", expires, owner: "", location: "", notes: "" });
  const state = { ...emptyState(), evidence: [ev("EVD-001", "2026-01-01"), ev("EVD-002", "")] };
  const f = { id: "FND-001", title: "No MFA on VPN", severity: "high", owner: "IT", due: "2027-01-10", controls: ["IAM-01"], evidence: [], status: "open", closedOn: "", notes: "" };
  assert.equal(canCloseFinding(f, state, "2027-01-01"), false); // no evidence
  assert.equal(canCloseFinding({ ...f, evidence: ["EVD-001"] }, state, "2027-01-01"), false); // only expired
  assert.equal(canCloseFinding({ ...f, evidence: ["EVD-404"] }, state, "2027-01-01"), false); // deleted evidence
  assert.equal(canCloseFinding({ ...f, evidence: ["EVD-001", "EVD-002"] }, state, "2027-01-01"), true);
  assert.equal(findingView(f, "2027-01-10").overdue, false);
  assert.equal(findingView(f, "2027-01-11").overdue, true);
  assert.equal(findingView({ ...f, status: "closed" }, "2027-02-01").overdue, false);
  assert.equal(findingView({ ...f, due: "" }, "2030-01-01").overdue, false);
  assert.equal(nextFindingId([{ id: "FND-007" }]), "FND-008");
});

test("findings in backups: validated, and a closed finding with no evidence reopens", () => {
  const raw = { version: 5, controls: {}, exclusions: {}, risks: [], appetite: 9,
    evidence: [{ id: "EVD-001", title: "Scan", controls: [], collected: "", expires: "", owner: "", location: "", notes: "" }],
    findings: [
      { id: "FND-001", title: "Closed ok", severity: "critical", owner: "A", due: "2027-01-01", controls: ["IAM-01", "NOPE"], evidence: ["EVD-001", "EVD-999"], status: "closed", closedOn: "2027-01-02", notes: "" },
      { id: "FND-002", title: "Closed without proof", severity: "weird", due: "soon", status: "closed", closedOn: "2027-01-02" },
      { id: "FND-002", title: "duplicate" }, { id: "x" },
    ] };
  const out = parseBackup(JSON.stringify(raw)).findings;
  assert.deepEqual(out, [
    { id: "FND-001", title: "Closed ok", severity: "critical", owner: "A", due: "2027-01-01", controls: ["IAM-01"], evidence: ["EVD-001"], status: "closed", closedOn: "2027-01-02", notes: "" },
    { id: "FND-002", title: "Closed without proof", severity: "medium", owner: "", due: "", controls: [], evidence: [], status: "open", closedOn: "", notes: "" },
  ]);
  const v4 = { version: 4, controls: {}, exclusions: {}, risks: [], appetite: 9, evidence: [] };
  assert.deepEqual(parseBackup(JSON.stringify(v4)).findings, []);
  assert.equal(parseBackup(JSON.stringify(v4)).version, 8);
});

test("overview: lists what needs attention today", async () => {
  const { attention } = await import("./grc.js");
  const risk = (id, extra) => ({ id, title: id, likelihood: 5, impact: 5, resLikelihood: 1, resImpact: 1, treatment: "mitigate", owner: "", controls: [], acceptedUntil: "", notes: "", ...extra });
  const ev = (id, expires) => ({ id, title: id, controls: [], collected: "", expires, owner: "", location: "", notes: "" });
  const fnd = (id, due, status = "open") => ({ id, title: id, severity: "high", owner: "", due, controls: [], evidence: [], status, closedOn: "", notes: "" });
  const state = { ...emptyState(), appetite: 9,
    risks: [risk("RSK-001", { resLikelihood: 2, resImpact: 5 }), risk("RSK-002", { resLikelihood: 3, resImpact: 3 }),
      risk("RSK-003", { treatment: "accept", acceptedUntil: "2027-01-31" }), risk("RSK-004", { treatment: "accept", acceptedUntil: "2027-02-01" }),
      risk("RSK-005", { treatment: "accept", acceptedUntil: "2026-12-01" }), risk("RSK-006", { treatment: "accept", acceptedUntil: "" })],
    evidence: [ev("EVD-001", "2026-12-31"), ev("EVD-002", "2027-01-01"), ev("EVD-003", "")],
    findings: [fnd("FND-001", "2026-12-31"), fnd("FND-002", "2027-01-01"), fnd("FND-003", "2026-01-01", "closed")],
    policies: [["POL-001", "approved", "2026-12-31"], ["POL-002", "approved", "2027-01-01"], ["POL-003", "approved", ""], ["POL-004", "draft", "2020-01-01"]]
      .map(([id, status, nextReview]) => ({ id, title: id, owner: "", status, approved: "2026-01-01", nextReview, notes: "" })) };
  const a = attention(state, "2027-01-01");
  // Approved policies past their review date or with none set; drafts and policies due today are not flagged.
  assert.deepEqual(a.policiesDue.map((x) => x.id), ["POL-003", "POL-001"]);
  assert.deepEqual(a.expiredEvidence.map((x) => x.id), ["EVD-001"]);
  assert.deepEqual(a.overdueFindings.map((x) => x.id), ["FND-001"]);
  assert.deepEqual(a.risksAboveAppetite.map((x) => x.id), ["RSK-001"]); // 10 > 9; 9 is within appetite
  // Accepted risks with no end date, an end date passed, or one within 30 days; missing dates first, then soonest.
  assert.deepEqual(a.acceptanceDue.map((x) => x.id), ["RSK-006", "RSK-005", "RSK-003"]);
  assert.equal(attention(emptyState(), "2027-01-01").total, 0);
  assert.equal(a.total, 8);
});

test("gap report: per framework, open requirements in catalogue order, exclusions with reasons", async () => {
  const { gapReport } = await import("./grc.js");
  const iso = FRAMEWORKS.find((f) => f.id === "iso");
  const state = { ...emptyState(), exclusions: { "iso:8.4": "No in-house software" } };
  const done = Object.fromEntries(CONTROLS.map((c) => [c.id, { status: "done", maturity: 5, owner: "", notes: "" }]));
  const rep = gapReport(state, "2027-01-01");
  assert.deepEqual(rep.map((r) => r.fw.id), FRAMEWORKS.map((f) => f.id));
  const isoRep = rep.find((r) => r.fw.id === "iso");
  assert.equal(isoRep.open.length, iso.reqs.length - 1); // everything but the excluded one is a gap
  assert.deepEqual(isoRep.open.map((x) => x.ref), iso.reqs.map((r) => r.ref).filter((r) => r !== "8.4"));
  assert.deepEqual(isoRep.excluded, [{ ref: "8.4", req: iso.reqs.find((r) => r.ref === "8.4"), reason: "No in-house software" }]);
  assert.equal(isoRep.open[0].status, "gap");
  assert.ok(isoRep.open[0].controls.length > 0);
  // With every control done, nothing is open anywhere.
  assert.ok(gapReport({ ...emptyState(), controls: done }, "2027-01-01").every((r) => r.open.length === 0));
});

test("csv: quotes, commas, new lines, and no spreadsheet formulas", async () => {
  const { toCsv } = await import("./grc.js");
  const out = toCsv([["id", "note"], ["A", 'He said "hi", then left\nsoon'], ["B", "=HYPERLINK(\"x\")"], ["C", "-1+2"], ["D", 7], ["E", null]]);
  assert.ok(out.startsWith("\uFEFF"), "BOM so Excel reads Arabic");
  assert.equal(out.slice(1), 'id,note\r\nA,"He said ""hi"", then left\nsoon"\r\nB,"\'=HYPERLINK(""x"")"\r\nC,\'-1+2\r\nD,7\r\nE,\r\n');
});

test("statement of applicability: every ISO Annex A control, applicable or excluded with reason", async () => {
  const { soaRows } = await import("./grc.js");
  const iso = FRAMEWORKS.find((f) => f.id === "iso");
  const done = Object.fromEntries(CONTROLS.map((c) => [c.id, { status: "done", maturity: 3, owner: "", notes: "" }]));
  const rows = soaRows({ ...emptyState(), controls: done, exclusions: { "iso:8.4": "No in-house software" } }, "2027-01-01");
  assert.equal(rows.length, iso.reqs.length);
  const ex = rows.find((r) => r.ref === "8.4");
  assert.deepEqual([ex.applicable, ex.justification, ex.status], [false, "No in-house software", "na"]);
  const inc = rows.find((r) => r.ref === "5.1");
  assert.equal(inc.applicable, true);
  assert.equal(inc.status, "met");
  assert.ok(inc.controls.includes("GOV-02"));
});

test("csv export: requirements, controls and risks tables", async () => {
  const { exportTables } = await import("./grc.js");
  const state = { ...emptyState(), risks: [{ id: "RSK-001", title: "Ransomware", likelihood: 4, impact: 5, resLikelihood: 2, resImpact: 5, treatment: "mitigate", owner: "IT", controls: ["OPS-01"], acceptedUntil: "", notes: "" }] };
  const t = exportTables(state, "2027-01-01");
  const total = FRAMEWORKS.reduce((n, f) => n + f.reqs.length, 0);
  assert.equal(t.requirements.length, total + 1); // + header row
  assert.equal(t.controls.length, CONTROLS.length + 1);
  assert.deepEqual(t.risks[0].slice(0, 4), ["id", "title", "inherent", "residual"]);
  assert.deepEqual(t.risks[1].slice(0, 4), ["RSK-001", "Ransomware", 20, 10]);
});

test("sample company: valid like a backup, fictional, and gives the overview something to show", async () => {
  const { sampleState } = await import("../data/sample.js");
  const { hasData, attention } = await import("./grc.js");
  const today = "2027-03-15";
  const s = sampleState(today);
  assert.deepEqual(parseBackup(JSON.stringify(s)), s, "passes the same checks as a backup file, unchanged");
  assert.ok([...s.risks, ...s.evidence, ...s.findings, ...s.vendors, ...s.policies].every((x) => /fictional/i.test(x.notes)), "every record says it is fictional");
  const a = attention(s, today);
  for (const k of ["expiredEvidence", "overdueFindings", "risksAboveAppetite", "acceptanceDue", "policiesDue"]) assert.ok(a[k].length > 0, k);
  const sa = sampleState(today, "ar");
  assert.deepEqual(parseBackup(JSON.stringify(sa)), sa, "the Arabic sample is valid too");
  assert.equal(sa.risks[0].title, "برنامج فدية يشفّر خوادم الملفات");
  assert.equal(hasData(emptyState()), false);
  assert.equal(hasData(s), true);
  assert.equal(hasData({ ...emptyState(), exclusions: { "iso:8.4": "x" } }), true);
});

test("vendors: score is the share of safeguards in place; risk depends on what the vendor can reach", async () => {
  const { vendorView, VENDOR_QUESTIONS, nextVendorId } = await import("./grc.js");
  const all = (ans) => Object.fromEntries(VENDOR_QUESTIONS.map((k) => [k, ans]));
  const v = (access, answers) => ({ id: "VND-001", name: "x", service: "", owner: "", access, answers, notes: "" });
  assert.equal(VENDOR_QUESTIONS.length, 6);
  assert.deepEqual(vendorView(v("personal", all("yes"))), { score: 100, missing: 0, unanswered: 0, level: "low" });
  // One "no" for a vendor holding personal data is already medium; unanswered counts as missing.
  const one = { ...all("yes"), [VENDOR_QUESTIONS[0]]: "no" };
  assert.deepEqual(vendorView(v("personal", one)), { score: 83, missing: 1, unanswered: 0, level: "medium" });
  assert.equal(vendorView(v("personal", { ...one, [VENDOR_QUESTIONS[1]]: "" })).level, "high");
  assert.equal(vendorView(v("personal", all("no"))).level, "critical");
  assert.equal(vendorView(v("internal", one)).level, "low");
  assert.equal(vendorView(v("internal", all("no"))).level, "high");
  assert.equal(vendorView(v("none", all("no"))).level, "medium");
  assert.deepEqual(vendorView(v("internal", {})), { score: 0, missing: 6, unanswered: 6, level: "high" });
  assert.equal(nextVendorId([{ id: "VND-002" }]), "VND-003");
});

test("vendors in backups: validated, and version 5 backups load with an empty vendor list", async () => {
  const { VENDOR_QUESTIONS } = await import("./grc.js");
  const v5 = JSON.stringify({ ...emptyState(), version: 5, vendors: undefined });
  assert.deepEqual(parseBackup(v5).vendors, []);
  const raw = { ...emptyState(), vendors: [
    { id: "VND-001", name: "  Cloud host  ", service: "Hosting", owner: "IT", access: "personal", answers: { [VENDOR_QUESTIONS[0]]: "yes", bogus: "yes", [VENDOR_QUESTIONS[1]]: "maybe" }, notes: "n" },
    { id: "VND-001", name: "duplicate" }, { id: "bad", name: "x" }, { id: "VND-002", name: "", access: "galaxy" },
  ] };
  const out = parseBackup(JSON.stringify(raw)).vendors;
  assert.deepEqual(out.map((x) => x.id), ["VND-001", "VND-002"]);
  assert.equal(out[0].name, "Cloud host");
  assert.deepEqual(out[0].answers, Object.fromEntries(VENDOR_QUESTIONS.map((k, i) => [k, i === 0 ? "yes" : ""])));
  assert.deepEqual([out[1].name, out[1].access], ["VND-002", "internal"]);
});

test("quick fix: every control has 2-3 steps in both languages", async () => {
  const { QUICK_FIX } = await import("../data/quickfix.js");
  assert.deepEqual(Object.keys(QUICK_FIX).sort(), CONTROLS.map((c) => c.id).sort());
  for (const [id, q] of Object.entries(QUICK_FIX)) {
    assert.ok(q.en.length >= 2 && q.en.length <= 3 && q.en.length === q.ar.length, id);
    assert.ok([...q.en, ...q.ar].every((s) => typeof s === "string" && s.trim().length > 5), id);
    assert.ok(q.ar.every((s) => /[\u0600-\u06FF]/.test(s)), id);
  }
});

test("quick fix order: not started first, then in progress; done is left out; ties go to the control behind the highest risk", async () => {
  const { quickFixes } = await import("./grc.js");
  const today = "2026-06-01";
  const s = { ...emptyState(),
    controls: { "OPS-01": { status: "done", maturity: 3, owner: "", notes: "" }, "IAM-02": { status: "partial", maturity: 1, owner: "", notes: "" } },
    risks: [
      { id: "RSK-001", title: "a", likelihood: 2, impact: 2, resLikelihood: 2, resImpact: 2, treatment: "mitigate", owner: "", controls: ["GOV-01"], acceptedUntil: "", notes: "" },
      { id: "RSK-002", title: "b", likelihood: 5, impact: 5, resLikelihood: 4, resImpact: 5, treatment: "mitigate", owner: "", controls: ["NET-01"], acceptedUntil: "", notes: "" },
    ] };
  const ids = quickFixes(s, ["IAM-02", "OPS-01", "GOV-01", "NET-01", "NOPE"], today).map((x) => x.id);
  assert.deepEqual(ids, ["NET-01", "GOV-01", "IAM-02"]);
  assert.equal(quickFixes(s, ["IAM-02"], today)[0].status, "partial");
  assert.deepEqual(quickFixes(s, ["OPS-01"], today), []);
});

test("policies: review is overdue after the next review date, due soon within 30 days", async () => {
  const { policyView, nextPolicyId } = await import("./grc.js");
  const p = (status, approved, nextReview) => ({ id: "POL-001", title: "x", owner: "", status, approved, nextReview, notes: "" });
  const today = "2026-06-15";
  assert.equal(policyView(p("approved", "2025-06-01", "2026-06-14"), today).review, "overdue");
  assert.equal(policyView(p("approved", "2025-06-01", "2026-06-15"), today).review, "soon");
  assert.equal(policyView(p("approved", "2025-06-01", "2026-07-15"), today).review, "soon");
  assert.equal(policyView(p("approved", "2025-06-01", "2026-07-16"), today).review, "ok");
  assert.equal(policyView(p("approved", "2025-06-01", ""), today).review, "missing");
  // A draft has no review cycle yet; an approved policy without an approval date is flagged.
  assert.equal(policyView(p("draft", "", ""), today).review, "draft");
  assert.equal(policyView(p("approved", "", "2027-01-01"), today).noApprovalDate, true);
  assert.equal(nextPolicyId([{ id: "POL-009" }]), "POL-010");
});

test("policies in backups: validated, and version 6 backups load with no policies", async () => {
  const v6 = JSON.stringify({ ...emptyState(), version: 6, policies: undefined });
  assert.deepEqual(parseBackup(v6).policies, []);
  const out = parseBackup(JSON.stringify({ ...emptyState(), policies: [
    { id: "POL-001", title: " Access policy ", owner: "CISO", status: "approved", approved: "2026-01-10", nextReview: "2027-01-10", notes: "n" },
    { id: "POL-001", title: "dup" }, { id: "nope" }, { id: "POL-002", title: "", status: "weird", approved: "soon", nextReview: 5 },
  ] })).policies;
  assert.deepEqual(out, [
    { id: "POL-001", title: "Access policy", owner: "CISO", status: "approved", approved: "2026-01-10", nextReview: "2027-01-10", notes: "n" },
    { id: "POL-002", title: "POL-002", owner: "", status: "draft", approved: "", nextReview: "", notes: "" },
  ]);
});

test("history: records who created, changed or deleted what, and when; quick edits merge", async () => {
  const { recordChanges } = await import("./grc.js");
  const pol = (extra) => ({ id: "POL-001", title: "A", owner: "", status: "draft", approved: "", nextReview: "", notes: "", ...extra });
  const s0 = emptyState();
  const s1 = recordChanges(s0, { ...s0, policies: [pol()] }, "Sara", "2026-06-01T10:00:00.000Z");
  assert.deepEqual(s1.history, [{ at: "2026-06-01T10:00:00.000Z", by: "Sara", kind: "policies", id: "POL-001", action: "created", fields: [] }]);
  // Typing in the title a few minutes later folds into the same entry.
  const s2 = recordChanges(s1, { ...s1, policies: [pol({ title: "AB" })] }, "Sara", "2026-06-01T10:04:00.000Z");
  assert.equal(s2.history.length, 1);
  assert.deepEqual(s2.history[0], { at: "2026-06-01T10:04:00.000Z", by: "Sara", kind: "policies", id: "POL-001", action: "created", fields: ["title"] });
  // Someone else, or much later, is a new entry.
  const s3 = recordChanges(s2, { ...s2, policies: [pol({ title: "AB", owner: "HR" })] }, "Omar", "2026-06-01T10:05:00.000Z");
  assert.deepEqual(s3.history.at(-1), { at: "2026-06-01T10:05:00.000Z", by: "Omar", kind: "policies", id: "POL-001", action: "changed", fields: ["owner"] });
  const s4 = recordChanges(s3, { ...s3, controls: { "GOV-01": { status: "done", maturity: 3, owner: "", notes: "" } }, exclusions: { "iso:8.4": "no dev" }, appetite: 12, policies: [] }, "", "2026-06-02T09:00:00.000Z");
  assert.deepEqual(s4.history.slice(-4).map((h) => [h.kind, h.id, h.action, h.by]), [
    ["policies", "POL-001", "deleted", ""], ["controls", "GOV-01", "created", ""], ["exclusions", "iso:8.4", "created", ""], ["appetite", "appetite", "changed", ""]]);
  // Nothing changed: same object back.
  assert.equal(recordChanges(s4, { ...s4 }, "x", "2026-06-03T00:00:00.000Z").history, s4.history);
});

test("history in backups: validated and capped; version 7 backups load with none", async () => {
  assert.deepEqual(parseBackup(JSON.stringify({ ...emptyState(), version: 7, history: undefined })).history, []);
  const good = { at: "2026-06-01T10:00:00.000Z", by: "Sara", kind: "risks", id: "RSK-001", action: "changed", fields: ["title", 5] };
  const out = parseBackup(JSON.stringify({ ...emptyState(), history: [good, { ...good, kind: "nope" }, { ...good, at: "yesterday" }, { ...good, action: "hacked" }, "x"] })).history;
  assert.deepEqual(out, [{ ...good, fields: ["title"] }]);
  const many = Array.from({ length: 6000 }, (_, i) => ({ ...good, id: `RSK-${String(i).padStart(4, "0")}` }));
  const kept = parseBackup(JSON.stringify({ ...emptyState(), history: many })).history;
  assert.equal(kept.length, 5000);
  assert.equal(kept.at(-1).id, "RSK-5999", "the newest entries are kept");
});

test("ECC-2:2024 at control level: 108 controls in 28 subdomains, numbered as in the NCA document", () => {
  const ecc = fw("ecc");
  const subs = [...new Set(ecc.reqs.map((r) => r.ref.split("-").slice(0, 2).join("-")))];
  assert.equal(subs.length, 28);
  // Controls per subdomain, counted from the official ECC-2:2024 PDF.
  const count = Object.fromEntries(subs.map((s) => [s, ecc.reqs.filter((r) => r.ref.startsWith(`${s}-`)).length]));
  assert.deepEqual(count, { "1-1": 3, "1-2": 3, "1-3": 4, "1-4": 2, "1-5": 4, "1-6": 4, "1-7": 1, "1-8": 3, "1-9": 6, "1-10": 5,
    "2-1": 6, "2-2": 4, "2-3": 4, "2-4": 4, "2-5": 4, "2-6": 4, "2-7": 3, "2-8": 4, "2-9": 4, "2-10": 4, "2-11": 4, "2-12": 4, "2-13": 4, "2-14": 4, "2-15": 4,
    "3-1": 4, "4-1": 4, "4-2": 4 });
  for (const r of ecc.reqs) assert.match(r.ref, /^[1-4]-\d+-\d+$/);
  // Each control is covered by the internal controls mapped to its subdomain.
  assert.deepEqual(mappedControls("ecc", "2-9-3").map((c) => c.id), mappedControls("ecc", "2-9-1").map((c) => c.id));
});

test("ECC exclusions saved on a subdomain (before control level) carry over to each of its controls", () => {
  const out = parseBackup(JSON.stringify({ ...emptyState(), version: 8, exclusions: { "ecc:2-6": "No mobile devices", "ecc:2-6-2": "own reason", "ecc:9-9": "x" } }));
  assert.deepEqual(out.exclusions, { "ecc:2-6-1": "No mobile devices", "ecc:2-6-2": "own reason", "ecc:2-6-3": "No mobile devices", "ecc:2-6-4": "No mobile devices" });
});
