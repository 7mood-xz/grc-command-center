import test from "node:test";
import assert from "node:assert/strict";
import { FRAMEWORKS } from "../data/frameworks.js";
import { CONTROLS } from "../data/controls.js";
import { assess, emptyState, mappedControls, parseBackup, reqKey, summarise } from "./grc.js";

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
  const s = { ...withControls({ "GOV-01": { status: "done", maturity: 4, owner: "CISO", notes: "" } }), exclusions: { "iso:8.4": "No code" } };
  assert.deepEqual(parseBackup(JSON.stringify(s)), s);
  const bad = parseBackup(JSON.stringify({ version: 1, controls: { "GOV-01": { status: "x", maturity: 99, owner: 5 }, EVIL: {} }, exclusions: { "iso:99": "x", "iso:8.4": {} } }));
  assert.deepEqual(bad, { version: 1, controls: { "GOV-01": { status: "none", maturity: 0, owner: "", notes: "" } }, exclusions: {} });
  for (const j of ["null", "[]", '{"version":2,"controls":{},"exclusions":{}}', "nope"]) assert.throws(() => parseBackup(j));
});
