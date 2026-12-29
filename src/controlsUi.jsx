import { useState } from "react";
import { CONTROLS } from "./data/controls.js";
import { QUICK_FIX } from "./data/quickfix.js";
import { quickFixes } from "./lib/grc.js";
import { cx, field, Ref, Tag } from "./ui.jsx";

// One picker for every register: selected controls on top, and a search by id or name in either language.
export function ControlPicker({ legend, selected, onToggle, t, L, note }) {
  const [q, setQ] = useState("");
  const s = q.trim().toLowerCase();
  const list = CONTROLS
    .filter((c) => !s || [c.id, c.en, c.ar].some((x) => x.toLowerCase().includes(s)))
    .sort((a, b) => selected.includes(b.id) - selected.includes(a.id));
  return (
    <fieldset className="sm:col-span-2">
      <legend className="mb-1">{legend}</legend>
      <input type="search" className={cx(field, "mb-2")} value={q} onChange={(e) => setQ(e.target.value)}
        aria-label={t("Search controls", "بحث في الضوابط")} placeholder={t("Search by ID or name, e.g. backup", "ابحث بالرقم أو الاسم، مثلاً نسخ احتياطي")} />
      <div className="max-h-64 divide-y divide-slate-800 overflow-y-auto rounded-lg border border-slate-800">
        {list.length === 0 && <p className="px-3 py-3 text-sm text-slate-400">{t("No control matches this search.", "ما في ضابط بيطابق البحث ده.")}</p>}
        {list.map((c) => {
          const on = selected.includes(c.id);
          return (
            <label key={c.id} className={cx("flex min-h-11 items-center gap-3 px-3 py-1.5 text-sm text-slate-200", on && "bg-slate-800/40")}>
              <input type="checkbox" checked={on} onChange={() => onToggle(c.id)} className="h-4 w-4 accent-indigo-500" />
              <Ref>{c.id}</Ref><span className="flex-1">{L(c)}</span>
              {on && note?.(c.id)}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

// The fastest next move for each linked control that is not in place yet, most urgent first.
export function QuickFix({ state, ids, today, t, L, go }) {
  const list = quickFixes(state, ids, today);
  const name = Object.fromEntries(CONTROLS.map((c) => [c.id, c]));
  return (
    <section aria-labelledby="quick-fix" className="rounded-lg border border-slate-800 p-3 sm:col-span-2">
      <h3 id="quick-fix" className="text-sm font-semibold text-slate-100">{t("Quick fix", "الحل السريع")}</h3>
      {ids.length === 0 ? (
        <p className="mt-1 text-sm text-slate-400">{t("Link a control below and its first steps show here.", "اربط ضابط من تحت، وخطواتو الأولى بتظهر هنا.")}</p>
      ) : list.length === 0 ? (
        <p className="mt-1 text-sm text-emerald-300">{t("Every linked control is in place. Keep its evidence current, and if the score is still too high, link another control.", "كل الضوابط المربوطة مطبّقة. خلّي أدلتها سارية، ولو الدرجة لسه عالية اربط ضابط تاني.")}</p>
      ) : (
        <ol className="mt-2 grid gap-3">
          {list.map(({ id, status }) => (
            <li key={id} className="text-sm">
              <div className="flex flex-wrap items-center gap-x-2">
                <button onClick={() => go("controls", id)} className="min-h-11 text-start text-slate-200 hover:underline"><Ref>{id}</Ref> {L(name[id])}</button>
                <Tag tone={status === "none" ? "gap" : "partial"}>{status === "none" ? t("Not started", "لم يبدأ") : t("In progress", "قيد التنفيذ")}</Tag>
              </div>
              <ol className="list-decimal space-y-1 ps-5 text-slate-300">
                {t(QUICK_FIX[id].en, QUICK_FIX[id].ar).map((step) => <li key={step}>{step}</li>)}
              </ol>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
