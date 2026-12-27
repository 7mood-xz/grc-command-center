import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { CONTROLS } from "../data/controls.js";
import { controlState, nextRiskId, riskView, TREATMENTS } from "../lib/grc.js";
import { Btn, Card, cx, field, PageHead, Ref, Tag } from "../ui.jsx";

const LEVEL_TONE = { low: "met", medium: "partial", high: "gap", critical: "critical" };
const LEVELS = ["critical", "high", "medium", "low"];
const localToday = () => new Date().toLocaleDateString("sv"); // YYYY-MM-DD in the user's own time zone

export default function Risks({ state, update, t, L, go }) {
  const [title, setTitle] = useState("");
  const [open, setOpen] = useState(null);
  const today = localToday();

  const levelName = { low: t("Low", "منخفض"), medium: t("Medium", "متوسط"), high: t("High", "مرتفع"), critical: t("Critical", "حرِج") };
  const rows = state.risks.map((r) => ({ r, v: riskView(r, today) })).sort((a, b) => b.v.residual - a.v.residual || a.r.id.localeCompare(b.r.id));
  const count = (lvl) => rows.filter((x) => x.v.level === lvl).length;
  const set = (id, patch) => update((s) => ({ ...s, risks: s.risks.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));

  const add = (e) => {
    e.preventDefault();
    const name = title.trim();
    if (!name) return;
    const id = nextRiskId(state.risks);
    update((s) => ({ ...s, risks: [...s.risks, { id, title: name, likelihood: 3, impact: 3, resLikelihood: 3, resImpact: 3, treatment: "mitigate", owner: "", controls: [], acceptedUntil: "", notes: "" }] }));
    setTitle("");
    setOpen(id);
  };
  const remove = (r) => {
    if (!confirm(t(`Delete ${r.id} “${r.title}”?`, `حذف ${r.id} «${r.title}»؟`))) return;
    update((s) => ({ ...s, risks: s.risks.filter((x) => x.id !== r.id) }));
    setOpen(null);
  };

  return (
    <>
      <PageHead title={t("Risk register", "سجل المخاطر")} sub={t("Score = likelihood × impact (1–25). Sorted by residual risk, highest first.", "الدرجة = الاحتمال × الأثر (1–25). مرتبة حسب الخطر المتبقي، الأعلى أولًا.")} />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {LEVELS.map((lvl) => (
          <Card key={lvl} className="p-4">
            <div className="text-2xl font-semibold tabular-nums">{count(lvl)}</div>
            <div className="mt-1"><Tag tone={LEVEL_TONE[lvl]}>{levelName[lvl]}</Tag></div>
          </Card>
        ))}
      </div>

      <form onSubmit={add} className="mb-4 flex flex-wrap items-end gap-3">
        <label className="min-w-52 flex-1 text-xs text-slate-400">{t("New risk", "خطر جديد")}
          <input className={cx(field, "mt-1")} maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("e.g. Ransomware encrypts file servers", "مثال: فيروس فدية يشفّر خوادم الملفات")} />
        </label>
        <Btn primary icon={Plus} disabled={!title.trim()}>{t("Add risk", "إضافة خطر")}</Btn>
      </form>

      <Card className="divide-y divide-slate-800">
        {rows.length === 0 && <p className="p-8 text-center text-sm text-slate-400">{t("No risks yet. Add the first one above.", "لا توجد مخاطر بعد. أضف أول خطر من الأعلى.")}</p>}
        {rows.map(({ r, v }) => (
          <div key={r.id}>
            <button aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)} className="flex min-h-14 w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-start hover:bg-slate-800/40">
              <Ref>{r.id}</Ref>
              <span className="min-w-40 flex-1 text-sm">{r.title.trim() || r.id}{r.owner && <span className="mt-0.5 block text-xs text-slate-400">{r.owner}</span>}</span>
              {v.acceptance === "expired" && <Tag tone="gap">{t("Acceptance expired", "انتهى القبول")}</Tag>}
              {v.acceptance === "missing" && <Tag tone="partial">{t("No acceptance date", "بدون تاريخ قبول")}</Tag>}
              <span className="flex items-center gap-1.5 text-xs text-slate-400" dir="ltr">
                <span className="tabular-nums">{v.inherent}</span>→<Tag tone={LEVEL_TONE[v.level]}><span className="tabular-nums">{v.residual}</span> <span dir="auto">{levelName[v.level]}</span></Tag>
              </span>
            </button>
            {open === r.id && <Editor {...{ state, r, v, set, remove, t, L, go, levelName }} />}
          </div>
        ))}
      </Card>
    </>
  );
}

function Editor({ state, r, v, set, remove, t, L, go, levelName }) {
  const likelihood = [t("1 · Rare", "1 · نادر"), t("2 · Unlikely", "2 · غير مرجّح"), t("3 · Possible", "3 · محتمل"), t("4 · Likely", "4 · مرجّح"), t("5 · Almost certain", "5 · شبه مؤكد")];
  const impact = [t("1 · Negligible", "1 · ضئيل"), t("2 · Minor", "2 · طفيف"), t("3 · Moderate", "3 · متوسط"), t("4 · Major", "4 · كبير"), t("5 · Severe", "5 · جسيم")];
  const treatment = { mitigate: t("Mitigate", "تخفيف"), accept: t("Accept", "قبول"), transfer: t("Transfer", "نقل"), avoid: t("Avoid", "تجنّب") };
  const pick = (label, key, options) => (
    <label>{label}
      <select className={cx(field, "mt-1")} value={r[key]} onChange={(e) => set(r.id, { [key]: Number(e.target.value) })}>
        {options.map((o, i) => <option key={i} value={i + 1}>{o}</option>)}
      </select>
    </label>
  );
  const toggle = (id) => set(r.id, { controls: r.controls.includes(id) ? r.controls.filter((x) => x !== id) : [...r.controls, id] });
  const statusName = { none: t("Not started", "لم يبدأ"), partial: t("In progress", "قيد التنفيذ"), done: t("Implemented", "مُطبّق") };

  return (
    <div className="grid gap-4 bg-slate-950/40 px-4 py-4 text-xs text-slate-400 sm:grid-cols-2">
      <label className="sm:col-span-2">{t("Title", "العنوان")}
        <input className={cx(field, "mt-1")} maxLength={200} value={r.title} onChange={(e) => set(r.id, { title: e.target.value })} />
      </label>
      <fieldset className="grid gap-3 rounded-lg border border-slate-800 p-3">
        <legend className="px-1 text-slate-300">{t("Inherent (before controls)", "الكامن (قبل الضوابط)")} · <span className="tabular-nums">{v.inherent}</span></legend>
        {pick(t("Likelihood", "الاحتمال"), "likelihood", likelihood)}
        {pick(t("Impact", "الأثر"), "impact", impact)}
      </fieldset>
      <fieldset className="grid gap-3 rounded-lg border border-slate-800 p-3">
        <legend className="px-1 text-slate-300">{t("Residual (after controls)", "المتبقي (بعد الضوابط)")} · <span className="tabular-nums">{v.residual}</span> {levelName[v.level]}</legend>
        {pick(t("Likelihood", "الاحتمال"), "resLikelihood", likelihood)}
        {pick(t("Impact", "الأثر"), "resImpact", impact)}
      </fieldset>
      {v.residualAboveInherent && <p role="alert" className="text-amber-300 sm:col-span-2">{t("Residual risk is higher than inherent risk. Check the scores.", "الخطر المتبقي أعلى من الكامن. راجع الدرجات.")}</p>}
      <label>{t("Treatment", "المعالجة")}
        <select className={cx(field, "mt-1")} value={r.treatment} onChange={(e) => set(r.id, { treatment: e.target.value })}>
          {TREATMENTS.map((k) => <option key={k} value={k}>{treatment[k]}</option>)}
        </select>
      </label>
      <label>{t("Owner", "المسؤول")}
        <input className={cx(field, "mt-1")} maxLength={120} value={r.owner} onChange={(e) => set(r.id, { owner: e.target.value })} />
      </label>
      {r.treatment === "accept" && (
        <label className="sm:col-span-2">{t("Acceptance valid until", "القبول ساري حتى")}
          <input type="date" className={cx(field, "mt-1 block sm:max-w-xs")} value={r.acceptedUntil} onChange={(e) => set(r.id, { acceptedUntil: e.target.value })} />
          {v.acceptance === "expired" && <span className="mt-1 block text-rose-300">{t("Expired: review the risk and renew or change the treatment.", "منتهي: راجع الخطر وجدّد القبول أو غيّر المعالجة.")}</span>}
          {v.acceptance === "missing" && <span className="mt-1 block text-amber-300">{t("An accepted risk needs an end date for review.", "الخطر المقبول يحتاج تاريخ انتهاء للمراجعة.")}</span>}
        </label>
      )}
      <fieldset className="sm:col-span-2">
        <legend className="mb-1">{t(`Controls that reduce this risk (${r.controls.length})`, `الضوابط التي تخفّض هذا الخطر (${r.controls.length})`)}</legend>
        <div className="max-h-64 divide-y divide-slate-800 overflow-y-auto rounded-lg border border-slate-800">
          {CONTROLS.map((c) => {
            const on = r.controls.includes(c.id);
            return (
              <label key={c.id} className="flex min-h-11 items-center gap-3 px-3 py-1.5 text-sm text-slate-200">
                <input type="checkbox" checked={on} onChange={() => toggle(c.id)} className="h-4 w-4 accent-indigo-500" />
                <Ref>{c.id}</Ref><span className="flex-1">{L(c)}</span>
                {on && <span className="text-xs text-slate-400">{statusName[controlState(state, c.id).status]}</span>}
              </label>
            );
          })}
        </div>
      </fieldset>
      {r.controls.length > 0 && (
        <ul className="flex flex-wrap gap-2 sm:col-span-2">
          {r.controls.map((id) => <li key={id}><button onClick={() => go("controls", id)} className="min-h-10 rounded-lg border border-slate-700 px-3 text-sm text-slate-200 hover:bg-slate-800"><Ref>{id}</Ref></button></li>)}
        </ul>
      )}
      <label className="sm:col-span-2">{t("Notes", "ملاحظات")}
        <textarea rows={3} className={cx(field, "mt-1")} maxLength={2000} value={r.notes} onChange={(e) => set(r.id, { notes: e.target.value })} />
      </label>
      <div className="sm:col-span-2"><Btn icon={Trash2} onClick={() => remove(r)}>{t("Delete risk", "حذف الخطر")}</Btn></div>
    </div>
  );
}
