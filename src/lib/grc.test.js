import test from "node:test";
import assert from "node:assert/strict";
import { FRAMEWORKS } from "../data/frameworks.js";
import { CONTROLS } from "../data/controls.js";
import { assess, effectiveStatus, emptyState, evidenceStatus, nextEvidenceId, mappedControls, nextRiskId, parseBackup, reqKey, riskLevel, riskView, summarise } from "./grc.js";

const fw = (id) => FRAMEWORKS.find((f) => f.id === id);
const withControls = (o) => ({ ...emptyState(), controls: o });

test("catalogue: expected sizes, unique refs, both languages", () => {
  assert.deepEqual(FRAMEWORKS.map((f) => [f.id, f.reqs.length]), [["ecc", 28], ["sama", 32], ["iso", 93], ["nist", 22], ["pdpl", 25]]);
  for (const f of FRAMEWORKS) {
    assert.equal(new Set(f.reqs.map((r) => r.ref)).size, f.reqs.length, f.id);
    for (const r of f.reqs) assert.ok(r.en && r.ar && r.group?.en && r.group?.ar, `${f.id} ${r.ref}`);
  }
});

test("mappings point at real requirements and leave none uncovered", () => {
  assert.equal(new Set(CONTROLS.map((c) => c.id)).size, CONTROLS.length);
  for (const c of CONTROLS) for (const [id, refs] of Object.entries(c.maps))
    for (const ref of refs) assert.ok(fw(id).reqs.some((r) => r.ref === ref), `${c.id} -> ${id} ${ref}`);
  for (const f of FRAMEWORKS) for (const r of f.reqs) assert.ok(mappedControls(f.id, r.ref).length, `unmapped ${f.id} ${r.ref}`);
});

test("requirement needs every mapped control", () => {
  const one = withControls({ "IAM-01": { status: "done", maturity: 3 } });
  assert.equal(assess(emptyState(), fw("ecc"), "2-2").status, "gap");
  assert.equal(assess(one, fw("ecc"), "2-2").status, "partial");
  const both = withControls({ ...one.controls, "IAM-02": { status: "done", maturity: 3 } });
  assert.equal(assess(both, fw("ecc"), "2-2").status, "met");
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
  const s = { ...withControls({ "GOV-01": { status: "done", maturity: 4, owner: "CISO", notes: "" } }), exclusions: { "iso:8.4": "No code" }, risks: [risk], appetite: 15, evidence: [{ id: "EVD-001", title: "Policy approval minutes", controls: ["GOV-01"], collected: "2026-12-01", expires: "", owner: "CISO", location: "Board pack Dec 2026", notes: "" }] };
  assert.deepEqual(parseBackup(JSON.stringify(s)), s);
  const bad = parseBackup(JSON.stringify({ version: 4, appetite: 40, evidence: [{ id: "EVD-001", title: "", controls: ["NOPE", "GOV-01"], collected: "yesterday", expires: "2027-01-01", location: 7 }, { id: "bad" }], controls: { "GOV-01": { status: "x", maturity: 99, owner: 5 }, EVIL: {} }, exclusions: { "iso:99": "x", "iso:8.4": {} },
    risks: [{ id: "RSK-001", title: "  ", likelihood: 3 }, { id: "x", title: "bad id" }, { id: "RSK-002", title: "Keep", likelihood: 9, impact: 2, treatment: "ignore", controls: ["OPS-01", "NOPE", "OPS-01"], acceptedUntil: "soon" }, { id: "RSK-002", title: "duplicate" }] }));
  assert.deepEqual(bad, { version: 4, appetite: 9, evidence: [{ id: "EVD-001", title: "EVD-001", controls: ["GOV-01"], collected: "", expires: "2027-01-01", owner: "", location: "", notes: "" }], controls: { "GOV-01": { status: "none", maturity: 0, owner: "", notes: "" } }, exclusions: {},
    risks: [{ id: "RSK-001", title: "RSK-001", likelihood: 3, impact: 3, resLikelihood: 3, resImpact: 3, treatment: "mitigate", owner: "", controls: [], acceptedUntil: "", notes: "" }, { id: "RSK-002", title: "Keep", likelihood: 3, impact: 2, resLikelihood: 3, resImpact: 2, treatment: "mitigate", owner: "", controls: ["OPS-01"], acceptedUntil: "", notes: "" }] });
  for (const j of ["null", "[]", '{"version":5,"controls":{},"exclusions":{}}', "nope"]) assert.throws(() => parseBackup(j));
});

test("version 1 data still loads, with an empty risk register", () => {
  const v1 = { version: 1, controls: { "GOV-01": { status: "done", maturity: 3, owner: "", notes: "" } }, exclusions: {} };
  assert.deepEqual(parseBackup(JSON.stringify(v1)), { ...v1, version: 4, risks: [], appetite: 9, evidence: [] });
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
