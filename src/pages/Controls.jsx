import { useEffect, useState } from "react";
import { CONTROLS } from "../data/controls.js";
import { FRAMEWORKS } from "../data/frameworks.js";
import { controlState, effectiveStatus, evidenceStatus, localToday, STATUSES } from "../lib/grc.js";
import { Card, cx, field, PageHead, Ref, Tag } from "../ui.jsx";

const TONE = { none: "gap", partial: "partial", done: "met" };

export default function Controls({ state, update, t, L, go, focus }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(focus);
  useEffect(() => { if (focus) document.getElementById(focus)?.scrollIntoView({ block: "center" }); }, [focus]);

  const names = { none: t("Not started", "لم يبدأ"), partial: t("In progress", "قيد التنفيذ"), done: t("Implemented", "مُطبّق") };
  const levels = [t("0 · Non-existent", "0 · غير موجود"), t("1 · Ad hoc", "1 · عشوائي"), t("2 · Repeatable, informal", "2 · متكرر غير رسمي"), t("3 · Structured and formal", "3 · منظم ورسمي"), t("4 · Managed and measured", "4 · مُدار ويُقاس"), t("5 · Adaptive", "5 · متكيّف")];
  const query = q.trim().toLowerCase();
  const list = CONTROLS.filter((c) => `${c.id} ${c.en} ${c.ar} ${controlState(state, c.id).owner}`.toLowerCase().includes(query));
  const done = CONTROLS.filter((c) => controlState(state, c.id).status === "done").length;
  const set = (id, patch) => update((s) => ({ ...s, controls: { ...s.controls, [id]: { ...controlState(s, id), ...patch } } }));

  return (
    <>
      <PageHead title={t("Controls", "الضوابط")} sub={t(`${done} of ${CONTROLS.length} implemented`, `${done} من ${CONTROLS.length} مُطبّقة`)} />
      <input type="search" className={cx(field, "mb-4 sm:max-w-sm")} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("Search controls", "بحث في الضوابط")} placeholder={t("Search by name, number or owner", "ابحث بالاسم أو الرقم أو المسؤول")} />
      <Card className="divide-y divide-slate-800">
        {list.length === 0 && <p className="p-8 text-center text-sm text-slate-400">{t("No control matches this search.", "لا يوجد ضابط يطابق البحث.")}</p>}
        {list.map((c) => {
          const s = controlState(state, c.id);
          const eff = effectiveStatus(state, c.id, localToday());
          const evidence = state.evidence.filter((e) => e.controls.includes(c.id));
          return (
            <div key={c.id} id={c.id}>
              <button aria-expanded={open === c.id} onClick={() => setOpen(open === c.id ? null : c.id)} className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-start hover:bg-slate-800/40">
                <Ref>{c.id}</Ref>
                <span className="flex-1 text-sm">{L(c)}{s.owner && <span className="mt-0.5 block text-xs text-slate-400">{s.owner}</span>}</span>
                {eff.stale && <Tag tone="gap">{t("Evidence expired", "الأدلة منتهية")}</Tag>}
                <Tag tone={TONE[s.status]}>{names[s.status]}</Tag>
              </button>
              {open === c.id && (
                <div className="grid gap-4 bg-slate-950/40 px-4 py-4 text-xs text-slate-400 sm:grid-cols-3">
                  <label>{t("Status", "الحالة")}
                    <select className={cx(field, "mt-1")} value={s.status} onChange={(e) => set(c.id, { status: e.target.value })}>{STATUSES.map((k) => <option key={k} value={k}>{names[k]}</option>)}</select>
                  </label>
                  <label>{t("Maturity", "مستوى النضج")}
                    <select className={cx(field, "mt-1")} value={s.maturity} onChange={(e) => set(c.id, { maturity: Number(e.target.value) })}>{levels.map((l, i) => <option key={i} value={i}>{l}</option>)}</select>
                  </label>
                  <label>{t("Owner", "المسؤول")}
                    <input className={cx(field, "mt-1")} maxLength={120} value={s.owner} onChange={(e) => set(c.id, { owner: e.target.value })} />
                  </label>
                  <label className="sm:col-span-3">{t("Notes", "ملاحظات")}
                    <textarea rows={3} className={cx(field, "mt-1")} maxLength={2000} value={s.notes} onChange={(e) => set(c.id, { notes: e.target.value })} />
                  </label>
                  <div className="sm:col-span-3">
                    <p className="mb-1">{t(`Evidence (${evidence.length})`, `الأدلة (${evidence.length})`)}</p>
                    {eff.stale && <p className="mb-2 text-rose-300">{t("All evidence for this control has expired, so it counts as in progress in every score. Add or renew evidence.", "كل أدلة هذا الضابط منتهية، لذلك يُحسب قيد التنفيذ في كل النتائج. أضف دليلًا أو جدّده.")}</p>}
                    {evidence.length === 0 ? <button onClick={() => go("evidence")} className="min-h-10 text-indigo-300 underline-offset-2 hover:underline">{t("No evidence yet. Open the evidence page to add some.", "لا توجد أدلة بعد. افتح صفحة الأدلة لإضافة دليل.")}</button> : (
                      <ul className="flex flex-wrap gap-2">
                        {evidence.map((e) => <li key={e.id}><button onClick={() => go("evidence", e.id)} className={cx("min-h-10 rounded-lg border px-3 text-sm text-slate-200 hover:bg-slate-800", evidenceStatus(e, localToday()) === "expired" ? "border-rose-500/60" : "border-slate-700")}><Ref>{e.id}</Ref> {e.title}</button></li>)}
                      </ul>
                    )}
                  </div>
                  <dl className="space-y-1.5 sm:col-span-3">
                    {FRAMEWORKS.filter((f) => c.maps[f.id]).map((f) => (
                      <div key={f.id} className="flex flex-wrap gap-x-3"><dt dir="ltr">{f.name}</dt><dd dir="ltr" className="font-mono text-slate-300">{c.maps[f.id].join(", ")}</dd></div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          );
        })}
      </Card>
    </>
  );
}
