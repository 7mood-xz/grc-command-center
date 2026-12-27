import { useEffect, useState } from "react";
import { CheckCircle2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { CONTROLS } from "../data/controls.js";
import { canCloseFinding, evidenceStatus, findingView, localToday, nextFindingId, SEVERITIES } from "../lib/grc.js";
import { Btn, Card, cx, field, PageHead, Ref, Tag } from "../ui.jsx";

const SEV_TONE = { low: "met", medium: "partial", high: "gap", critical: "critical" };
const RANK = { critical: 0, high: 1, medium: 2, low: 3 };

export default function Findings({ state, update, t, L, go, focus }) {
  const [title, setTitle] = useState("");
  const [open, setOpen] = useState(focus);
  const [filter, setFilter] = useState("open");
  useEffect(() => { if (focus) document.getElementById(focus)?.scrollIntoView({ block: "center" }); }, [focus]);
  const today = localToday();

  const sevName = { low: t("Low", "منخفضة"), medium: t("Medium", "متوسطة"), high: t("High", "مرتفعة"), critical: t("Critical", "حرجة") };
  const rows = state.findings.map((f) => ({ f, v: findingView(f, today) }));
  const n = { open: rows.filter((x) => x.f.status === "open").length, overdue: rows.filter((x) => x.v.overdue).length, closed: rows.filter((x) => x.f.status === "closed").length };
  // Overdue first, then by severity, then by due date (no date last).
  const shown = rows
    .filter(({ f, v }) => (filter === "overdue" ? v.overdue : filter === "all" || f.status === filter))
    .sort((a, b) => b.v.overdue - a.v.overdue || RANK[a.f.severity] - RANK[b.f.severity] || (a.f.due || "9999").localeCompare(b.f.due || "9999") || a.f.id.localeCompare(b.f.id));
  const set = (id, patch) => update((s) => ({ ...s, findings: s.findings.map((f) => (f.id === id ? { ...f, ...patch } : f)) }));

  const add = (e) => {
    e.preventDefault();
    const name = title.trim();
    if (!name) return;
    const id = nextFindingId(state.findings);
    update((s) => ({ ...s, findings: [...s.findings, { id, title: name, severity: "medium", owner: "", due: "", controls: [], evidence: [], status: "open", closedOn: "", notes: "" }] }));
    setTitle("");
    setFilter("open");
    setOpen(id);
  };
  const remove = (f) => {
    if (!confirm(t(`Delete ${f.id} “${f.title}”?`, `حذف ${f.id} «${f.title}»؟`))) return;
    update((s) => ({ ...s, findings: s.findings.filter((x) => x.id !== f.id) }));
    setOpen(null);
  };

  return (
    <>
      <PageHead title={t("Findings", "الملاحظات")} sub={t("Weaknesses found in audits or reviews, and the plan to fix each one. A finding can only be closed once current evidence of the fix is linked.", "نقاط ضعف ظهرت في تدقيق أو مراجعة، وخطة إصلاح كل منها. لا تُقفل الملاحظة إلا بعد ربط دليل ساري على الإصلاح.")} />

      <div role="group" aria-label={t("Filter findings", "تصفية الملاحظات")} className="mb-4 flex flex-wrap gap-2">
        {[["open", t("Open", "مفتوحة"), n.open], ["overdue", t("Overdue", "متأخرة"), n.overdue], ["closed", t("Closed", "مقفولة"), n.closed], ["all", t("All", "الكل"), rows.length]].map(([k, label, c]) => (
          <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)} className={cx("min-h-11 rounded-lg border px-3 text-sm", filter === k ? "border-indigo-400 bg-indigo-500/15 text-white" : "border-slate-700 text-slate-300 hover:bg-slate-800")}>
            {label} <span className="tabular-nums text-slate-400">{c}</span>
          </button>
        ))}
      </div>

      <form onSubmit={add} className="mb-4 flex flex-wrap items-end gap-3">
        <label className="min-w-52 flex-1 text-xs text-slate-400">{t("New finding", "ملاحظة جديدة")}
          <input className={cx(field, "mt-1")} maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("e.g. VPN accounts have no multi-factor login", "مثال: حسابات VPN بدون تحقق متعدد العوامل")} />
        </label>
        <Btn primary icon={Plus} disabled={!title.trim()}>{t("Add finding", "إضافة ملاحظة")}</Btn>
      </form>

      <Card className="divide-y divide-slate-800">
        {shown.length === 0 && <p className="p-8 text-center text-sm text-slate-400">{rows.length ? t("Nothing in this filter.", "لا شيء في هذا التصنيف.") : t("No findings yet. Add the first one above.", "لا توجد ملاحظات بعد. أضف أول ملاحظة من الأعلى.")}</p>}
        {shown.map(({ f, v }) => {
          const closable = canCloseFinding(f, state, today);
          const linked = state.evidence.filter((e) => f.evidence.includes(e.id));
          return (
            <div key={f.id} id={f.id}>
              <button aria-expanded={open === f.id} onClick={() => setOpen(open === f.id ? null : f.id)} className="flex min-h-14 w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-start hover:bg-slate-800/40">
                <Ref>{f.id}</Ref>
                <span className={cx("min-w-40 flex-1 text-sm", f.status === "closed" && "text-slate-400 line-through decoration-slate-600")}>{f.title.trim() || f.id}
                  {(f.owner || f.due) && <span className="mt-0.5 block text-xs text-slate-400 no-underline">{[f.owner, f.due && t(`due ${f.due}`, `الاستحقاق ${f.due}`)].filter(Boolean).join(" · ")}</span>}
                </span>
                {v.overdue && <Tag tone="gap">{t("Overdue", "متأخرة")}</Tag>}
                {f.status === "closed" ? <Tag tone="met">{t("Closed", "مقفولة")}</Tag> : <Tag tone={SEV_TONE[f.severity]}>{sevName[f.severity]}</Tag>}
              </button>
              {open === f.id && (
                <div className="grid gap-4 bg-slate-950/40 px-4 py-4 text-xs text-slate-400 sm:grid-cols-2">
                  <label className="sm:col-span-2">{t("Title", "العنوان")}
                    <input className={cx(field, "mt-1")} maxLength={200} value={f.title} onChange={(x) => set(f.id, { title: x.target.value })} />
                  </label>
                  <label>{t("Severity", "الخطورة")}
                    <select className={cx(field, "mt-1")} value={f.severity} onChange={(x) => set(f.id, { severity: x.target.value })}>
                      {SEVERITIES.map((k) => <option key={k} value={k}>{sevName[k]}</option>)}
                    </select>
                  </label>
                  <label>{t("Owner", "المسؤول")}
                    <input className={cx(field, "mt-1")} maxLength={120} value={f.owner} onChange={(x) => set(f.id, { owner: x.target.value })} />
                  </label>
                  <label>{t("Fix due by", "موعد الإصلاح")}
                    <input type="date" className={cx(field, "mt-1 block")} value={f.due} onChange={(x) => set(f.id, { due: x.target.value })} />
                    {v.overdue && <span className="mt-1 block text-rose-300">{t("Past the due date and still open.", "تجاوزت موعد الإصلاح وما زالت مفتوحة.")}</span>}
                  </label>

                  <fieldset className="sm:col-span-2">
                    <legend className="mb-1">{t(`Evidence of the fix (${linked.length})`, `دليل الإصلاح (${linked.length})`)}</legend>
                    {state.evidence.length === 0 ? (
                      <button onClick={() => go("evidence")} className="min-h-11 text-start text-indigo-300 underline-offset-2 hover:underline">{t("No evidence recorded yet. Add it on the Evidence page first.", "لا توجد أدلة مسجلة بعد. أضفها من صفحة الأدلة أولًا.")}</button>
                    ) : (
                      <div className="max-h-56 divide-y divide-slate-800 overflow-y-auto rounded-lg border border-slate-800">
                        {state.evidence.map((e) => {
                          const st = evidenceStatus(e, today);
                          return (
                            <label key={e.id} className="flex min-h-11 items-center gap-3 px-3 py-1.5 text-sm text-slate-200">
                              <input type="checkbox" checked={f.evidence.includes(e.id)} className="h-4 w-4 accent-indigo-500"
                                onChange={() => {
                                  const evidence = f.evidence.includes(e.id) ? f.evidence.filter((x) => x !== e.id) : [...f.evidence, e.id];
                                  // Unlinking the last proof of a closed finding reopens it.
                                  set(f.id, { evidence, ...(f.status === "closed" && !evidence.length && { status: "open", closedOn: "" }) });
                                }} />
                              <Ref>{e.id}</Ref><span className="flex-1">{e.title}</span>
                              {st === "expired" && <Tag tone="gap">{t("Expired", "منتهي")}</Tag>}
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </fieldset>

                  <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-800 p-3 sm:col-span-2">
                    {f.status === "open" ? (
                      <>
                        <Btn primary icon={CheckCircle2} disabled={!closable} onClick={() => { set(f.id, { status: "closed", closedOn: today }); if (filter !== "all") setFilter("all"); }}>{t("Close finding", "إقفال الملاحظة")}</Btn>
                        <span className={closable ? "text-emerald-300" : "text-amber-300"}>
                          {closable ? t("Current evidence is linked, so this can be closed.", "يوجد دليل ساري مربوط، يمكن الإقفال.") : t("To close it, link evidence of the fix that has not expired.", "للإقفال، اربط دليلًا على الإصلاح غير منتهي.")}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-emerald-300">{t(`Closed on ${f.closedOn || "—"}.`, `أُقفلت في ${f.closedOn || "—"}.`)}</span>
                        <Btn icon={RotateCcw} onClick={() => set(f.id, { status: "open", closedOn: "" })}>{t("Reopen", "إعادة فتح")}</Btn>
                      </>
                    )}
                  </div>

                  <fieldset className="sm:col-span-2">
                    <legend className="mb-1">{t(`Controls affected (${f.controls.length})`, `الضوابط المتأثرة (${f.controls.length})`)}</legend>
                    <div className="max-h-56 divide-y divide-slate-800 overflow-y-auto rounded-lg border border-slate-800">
                      {CONTROLS.map((c) => (
                        <label key={c.id} className="flex min-h-11 items-center gap-3 px-3 py-1.5 text-sm text-slate-200">
                          <input type="checkbox" checked={f.controls.includes(c.id)} className="h-4 w-4 accent-indigo-500"
                            onChange={() => set(f.id, { controls: f.controls.includes(c.id) ? f.controls.filter((x) => x !== c.id) : [...f.controls, c.id] })} />
                          <Ref>{c.id}</Ref><span className="flex-1">{L(c)}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  {f.controls.length > 0 && (
                    <ul className="flex flex-wrap gap-2 sm:col-span-2">
                      {f.controls.map((id) => <li key={id}><button onClick={() => go("controls", id)} className="min-h-11 rounded-lg border border-slate-700 px-3 text-sm text-slate-200 hover:bg-slate-800"><Ref>{id}</Ref></button></li>)}
                    </ul>
                  )}
                  <label className="sm:col-span-2">{t("Notes and fix plan", "ملاحظات وخطة الإصلاح")}
                    <textarea rows={3} className={cx(field, "mt-1")} maxLength={2000} value={f.notes} onChange={(x) => set(f.id, { notes: x.target.value })} />
                  </label>
                  <div className="sm:col-span-2"><Btn icon={Trash2} onClick={() => remove(f)}>{t("Delete finding", "حذف الملاحظة")}</Btn></div>
                </div>
              )}
            </div>
          );
        })}
      </Card>
    </>
  );
}
