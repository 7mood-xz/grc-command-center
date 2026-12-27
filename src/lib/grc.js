import { FRAMEWORKS } from "../data/frameworks.js";
import { CONTROLS } from "../data/controls.js";

export const STATUSES = ["none", "partial", "done"];
export const VERSION = 1;
export const emptyState = () => ({ version: VERSION, controls: {}, exclusions: {} });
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

const text = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

// Backups come from disk and may be edited or from elsewhere: keep only known ids and valid values.
export function parseBackup(json) {
  const raw = JSON.parse(json);
  if (!isObj(raw) || raw.version !== VERSION || !isObj(raw.controls) || !isObj(raw.exclusions)) throw new Error("not a backup");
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
  return out;
}
