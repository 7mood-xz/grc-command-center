import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { CONTROLS } from "../data/controls.js";
import { controlState, localToday, nextRiskId, riskLevel, riskView, TREATMENTS } from "../lib/grc.js";
import { Btn, Card, cx, field, PageHead, Ref, Tag } from "../ui.jsx";

const LEVEL_TONE = { low: "met", medium: "partial", high: "gap", critical: "critical" };
const LEVELS = ["critical", "high", "medium", "low"];

export default function Risks({ state, update, t, L, go, focus }) {
  const [title, setTitle] = useState("");
  const [open, setOpen] = useState(focus);
  useEffect(() => { if (focus) document.getElementById(focus)?.scrollIntoView({ block: "center" }); }, [focus]);
  const [mode, setMode] = useState("residual");
  const [cell, setCell] = useState(null); // [likelihood, impact] picked on the heat map
  const today = localToday();

  const levelName = { low: t("Low", "منخفض"), medium: t("Medium", "متوسط"), high: t("High", "مرتفع"), critical: t("Critical", "حرِج") };
  const rows = state.risks.map((r) => ({ r, v: riskView(r, today, state.appetite) })).sort((a, b) => b.v.residual - a.v.residual || a.r.id.localeCompare(b.r.id));
  const count = (lvl) => rows.filter((x) => x.v.level === lvl).length;
  const at = (r) => (mode === "residual" ? [r.resLikelihood, r.resImpact] : [r.likelihood, r.impact]);
  const shown = cell ? rows.filter(({ r }) => at(r)[0] === cell[0] && at(r)[1] === cell[1]) : rows;
  const above = rows.filter((x) => x.v.aboveAppetite).length;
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

      <Card className="mb-5 p-4">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div role="group" aria-label={t("Heat map view", "عرض الخريطة")} className="flex rounded-lg border border-slate-700 p-0.5 text-sm">
            {[["inherent", t("Inherent", "الكامن")], ["residual", t("Residual", "المتبقي")]].map(([k, label]) => (
              <button key={k} aria-pressed={mode === k} onClick={() => { setMode(k); setCell(null); }} className={cx("min-h-11 rounded-md px-3", mode === k ? "bg-slate-700 text-white" : "text-slate-400")}>{label}</button>
            ))}
          </div>
          <label className="text-xs text-slate-400">{t("Risk appetite: accept residual scores up to", "شهية المخاطر: قبول الدرجة المتبقية حتى")}
            <select className={cx(field, "mt-1 sm:w-48")} value={state.appetite} onChange={(e) => update((s) => ({ ...s, appetite: Number(e.target.value) }))}>
              {Array.from({ length: 25 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} · {levelName[riskLevel(n)]}</option>)}
            </select>
          </label>
        </div>
        <HeatMap {...{ rows, at, cell, setCell, appetite: state.appetite, mode, t }} />
        <p className="mt-3 text-sm">
          {above === 0 ? <span className="text-emerald-300">{t("All risks are within appetite.", "كل المخاطر ضمن الشهية.")}</span>
            : <span className="text-rose-300">{t(`${above} risk(s) above appetite need treatment.`, `${above} خطر فوق الشهية تحتاج معالجة.`)}</span>}
        </p>
      </Card>

      <form onSubmit={add} className="mb-4 flex flex-wrap items-end gap-3">
        <label className="min-w-52 flex-1 text-xs text-slate-400">{t("New risk", "خطر جديد")}
          <input className={cx(field, "mt-1")} maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("e.g. Ransomware encrypts file servers", "مثال: فيروس فدية يشفّر خوادم الملفات")} />
        </label>
        <Btn primary icon={Plus} disabled={!title.trim()}>{t("Add risk", "إضافة خطر")}</Btn>
      </form>

      {cell && (
        <p className="mb-2 flex flex-wrap items-center gap-3 text-sm text-slate-300">
          {t(`Showing ${shown.length} risk(s) at likelihood ${cell[0]}, impact ${cell[1]} (${mode}).`, `عرض ${shown.length} خطر عند الاحتمال ${cell[0]} والأثر ${cell[1]} (${mode === "residual" ? "المتبقي" : "الكامن"}).`)}
          <Btn onClick={() => setCell(null)}>{t("Show all", "عرض الكل")}</Btn>
        </p>
      )}
      <Card className="divide-y divide-slate-800">
        {rows.length === 0 && <p className="p-8 text-center text-sm text-slate-400">{t("No risks yet. Add the first one above.", "لا توجد مخاطر بعد. أضف أول خطر من الأعلى.")}</p>}
        {shown.map(({ r, v }) => (
          <div key={r.id} id={r.id}>
            <button aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)} className="flex min-h-14 w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-start hover:bg-slate-800/40">
              <Ref>{r.id}</Ref>
              <span className="min-w-40 flex-1 text-sm">{r.title.trim() || r.id}{r.owner && <span className="mt-0.5 block text-xs text-slate-400">{r.owner}</span>}</span>
              {v.aboveAppetite && <Tag tone="gap">{t("Above appetite", "فوق الشهية")}</Tag>}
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

const CELL = { low: "bg-emerald-500/20", medium: "bg-amber-500/25", high: "bg-orange-500/30", critical: "bg-rose-500/40" };

// 5x5 grid, impact rows from 5 (top) to 1, likelihood columns 1 to 5. Kept left-to-right in both languages, as risk matrices are drawn.
function HeatMap({ rows, at, cell, setCell, appetite, mode, t }) {
  const n = (l, i) => rows.filter(({ r }) => at(r)[0] === l && at(r)[1] === i).length;
  return (
    <div dir="ltr" className="mx-auto max-w-md text-xs text-slate-400">
      <div className="mb-1" dir="auto">↑ {t("Impact", "الأثر")}</div>
      <div>
        <div className="grid grid-cols-[1.25rem_repeat(5,minmax(0,1fr))] gap-1">
          {[5, 4, 3, 2, 1].map((i) => [
            <span key={`i${i}`} className="flex items-center justify-center tabular-nums">{i}</span>,
            ...[1, 2, 3, 4, 5].map((l) => {
              const count = n(l, i), score = l * i, picked = cell?.[0] === l && cell?.[1] === i;
              return (
                <button key={`${l}-${i}`} disabled={!count} onClick={() => setCell(picked ? null : [l, i])} aria-pressed={picked}
                  aria-label={t(`Likelihood ${l}, impact ${i}, score ${score}: ${count} ${mode} risk(s)${score > appetite ? ", above appetite" : ""}`, `الاحتمال ${l}، الأثر ${i}، الدرجة ${score}: ${count} خطر${score > appetite ? "، فوق الشهية" : ""}`)}
                  className={cx("flex aspect-square min-h-11 flex-col items-center justify-center rounded-md border text-base font-semibold tabular-nums text-white", CELL[riskLevel(score)],
                    score > appetite ? "border-slate-300/50" : "border-transparent", picked && "ring-2 ring-indigo-400", !count && "font-normal text-slate-500")}>
                  {count || "·"}
                </button>
              );
            }),
          ])}
          <span />
          {[1, 2, 3, 4, 5].map((l) => <span key={l} className="text-center tabular-nums">{l}</span>)}
        </div>
        <div className="mt-1 text-center">{t("Likelihood", "الاحتمال")} →</div>
      </div>
    </div>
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
          {r.controls.map((id) => <li key={id}><button onClick={() => go("controls", id)} className="min-h-11 rounded-lg border border-slate-700 px-3 text-sm text-slate-200 hover:bg-slate-800"><Ref>{id}</Ref></button></li>)}
        </ul>
      )}
      <label className="sm:col-span-2">{t("Notes", "ملاحظات")}
        <textarea rows={3} className={cx(field, "mt-1")} maxLength={2000} value={r.notes} onChange={(e) => set(r.id, { notes: e.target.value })} />
      </label>
      <div className="sm:col-span-2"><Btn icon={Trash2} onClick={() => remove(r)}>{t("Delete risk", "حذف الخطر")}</Btn></div>
    </div>
  );
}
