import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { CONTROLS } from "../data/controls.js";
import { evidenceStatus, localToday, nextEvidenceId } from "../lib/grc.js";
import { Btn, Card, cx, field, PageHead, Ref, Tag } from "../ui.jsx";

const TONE = { current: "met", expiring: "partial", expired: "gap" };

export default function Evidence({ state, update, t, L, go, focus }) {
  const [title, setTitle] = useState("");
  const [open, setOpen] = useState(focus);
  const [filter, setFilter] = useState("all");
  useEffect(() => { if (focus) document.getElementById(focus)?.scrollIntoView({ block: "center" }); }, [focus]);
  const today = localToday();

  const names = { current: t("Current", "ساري"), expiring: t("Expires within 30 days", "ينتهي خلال 30 يومًا"), expired: t("Expired", "منتهي") };
  const rows = state.evidence.map((e) => ({ e, s: evidenceStatus(e, today) }));
  const count = (k) => rows.filter((x) => x.s === k).length;
  // Soonest expiry first; evidence that never expires goes last.
  const shown = rows.filter((x) => filter === "all" || x.s === filter).sort((a, b) => (a.e.expires || "9999").localeCompare(b.e.expires || "9999") || a.e.id.localeCompare(b.e.id));
  const set = (id, patch) => update((s) => ({ ...s, evidence: s.evidence.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));

  const add = (ev) => {
    ev.preventDefault();
    const name = title.trim();
    if (!name) return;
    const id = nextEvidenceId(state.evidence);
    update((s) => ({ ...s, evidence: [...s.evidence, { id, title: name, controls: [], collected: today, expires: "", owner: "", location: "", notes: "" }] }));
    setTitle("");
    setFilter("all");
    setOpen(id);
  };
  const remove = (e) => {
    if (!confirm(t(`Delete ${e.id} “${e.title}”?`, `حذف ${e.id} «${e.title}»؟`))) return;
    // Also unlink it from findings; a closed finding left with no proof reopens, matching the rule on load.
    update((s) => ({
      ...s,
      evidence: s.evidence.filter((x) => x.id !== e.id),
      findings: s.findings.map((f) => {
        if (!f.evidence.includes(e.id)) return f;
        const evidence = f.evidence.filter((x) => x !== e.id);
        return { ...f, evidence, ...(f.status === "closed" && !evidence.length && { status: "open", closedOn: "" }) };
      }),
    }));
    setOpen(null);
  };

  return (
    <>
      <PageHead title={t("Evidence", "الأدلة")} sub={t("Proof that a control works. When all evidence for an implemented control has expired, the control counts as in progress in every framework score.", "إثبات أن الضابط يعمل. إذا انتهت كل أدلة ضابط مُطبّق، يُحسب الضابط قيد التنفيذ في نتائج كل الأطر.")} />

      <div role="group" aria-label={t("Filter evidence", "تصفية الأدلة")} className="mb-4 flex flex-wrap gap-2">
        {[["all", t("All", "الكل"), rows.length], ["expired", names.expired, count("expired")], ["expiring", names.expiring, count("expiring")], ["current", names.current, count("current")]].map(([k, label, n]) => (
          <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)} className={cx("min-h-11 rounded-lg border px-3 text-sm", filter === k ? "border-indigo-400 bg-indigo-500/15 text-white" : "border-slate-700 text-slate-300 hover:bg-slate-800")}>
            {label} <span className="tabular-nums text-slate-400">{n}</span>
          </button>
        ))}
      </div>

      <form onSubmit={add} className="mb-4 flex flex-wrap items-end gap-3">
        <label className="min-w-52 flex-1 text-xs text-slate-400">{t("New evidence", "دليل جديد")}
          <input className={cx(field, "mt-1")} maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("e.g. Quarterly access review sign-off", "مثال: اعتماد مراجعة الصلاحيات الربعية")} />
        </label>
        <Btn primary icon={Plus} disabled={!title.trim()}>{t("Add evidence", "إضافة دليل")}</Btn>
      </form>

      <Card className="divide-y divide-slate-800">
        {shown.length === 0 && <p className="p-8 text-center text-sm text-slate-400">{rows.length ? t("Nothing in this filter.", "لا شيء في هذا التصنيف.") : t("No evidence yet. Add the first item above.", "لا توجد أدلة بعد. أضف أول دليل من الأعلى.")}</p>}
        {shown.map(({ e, s }) => (
          <div key={e.id} id={e.id}>
            <button aria-expanded={open === e.id} onClick={() => setOpen(open === e.id ? null : e.id)} className="flex min-h-14 w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-start hover:bg-slate-800/40">
              <Ref>{e.id}</Ref>
              <span className="min-w-40 flex-1 text-sm">{e.title.trim() || e.id}
                <span className="mt-0.5 block text-xs text-slate-400" dir="auto">{e.controls.length ? e.controls.join(", ") : t("Not linked to a control", "غير مربوط بضابط")}</span>
              </span>
              {e.expires && <span className="text-xs tabular-nums text-slate-400" dir="ltr">{e.expires}</span>}
              <Tag tone={TONE[s]}>{e.expires ? names[s] : t("No expiry", "بلا انتهاء")}</Tag>
            </button>
            {open === e.id && (
              <div className="grid gap-4 bg-slate-950/40 px-4 py-4 text-xs text-slate-400 sm:grid-cols-2">
                <label className="sm:col-span-2">{t("Title", "العنوان")}
                  <input className={cx(field, "mt-1")} maxLength={200} value={e.title} onChange={(x) => set(e.id, { title: x.target.value })} />
                </label>
                <label>{t("Collected on", "تاريخ الجمع")}
                  <input type="date" className={cx(field, "mt-1 block")} value={e.collected} onChange={(x) => set(e.id, { collected: x.target.value })} />
                </label>
                <label>{t("Expires on (leave empty if it never expires)", "ينتهي في (اتركه فارغًا إن لم ينتهِ)")}
                  <input type="date" className={cx(field, "mt-1 block")} value={e.expires} onChange={(x) => set(e.id, { expires: x.target.value })} />
                  {e.expires && e.collected && e.expires < e.collected && <span className="mt-1 block text-amber-300">{t("Expiry is before the collection date.", "تاريخ الانتهاء قبل تاريخ الجمع.")}</span>}
                </label>
                <label>{t("Owner", "المسؤول")}
                  <input className={cx(field, "mt-1")} maxLength={120} value={e.owner} onChange={(x) => set(e.id, { owner: x.target.value })} />
                </label>
                <label>{t("Where it is kept (link or file path)", "مكان حفظه (رابط أو مسار ملف)")}
                  <input className={cx(field, "mt-1")} maxLength={500} dir="auto" value={e.location} onChange={(x) => set(e.id, { location: x.target.value })} />
                </label>
                <fieldset className="sm:col-span-2">
                  <legend className="mb-1">{t(`Controls this proves (${e.controls.length})`, `الضوابط التي يثبتها (${e.controls.length})`)}</legend>
                  <div className="max-h-64 divide-y divide-slate-800 overflow-y-auto rounded-lg border border-slate-800">
                    {CONTROLS.map((c) => (
                      <label key={c.id} className="flex min-h-11 items-center gap-3 px-3 py-1.5 text-sm text-slate-200">
                        <input type="checkbox" checked={e.controls.includes(c.id)} className="h-4 w-4 accent-indigo-500"
                          onChange={() => set(e.id, { controls: e.controls.includes(c.id) ? e.controls.filter((x) => x !== c.id) : [...e.controls, c.id] })} />
                        <Ref>{c.id}</Ref><span className="flex-1">{L(c)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                {e.controls.length > 0 && (
                  <ul className="flex flex-wrap gap-2 sm:col-span-2">
                    {e.controls.map((id) => <li key={id}><button onClick={() => go("controls", id)} className="min-h-11 rounded-lg border border-slate-700 px-3 text-sm text-slate-200 hover:bg-slate-800"><Ref>{id}</Ref></button></li>)}
                  </ul>
                )}
                <label className="sm:col-span-2">{t("Notes", "ملاحظات")}
                  <textarea rows={3} className={cx(field, "mt-1")} maxLength={2000} value={e.notes} onChange={(x) => set(e.id, { notes: x.target.value })} />
                </label>
                <div className="sm:col-span-2"><Btn icon={Trash2} onClick={() => remove(e)}>{t("Delete evidence", "حذف الدليل")}</Btn></div>
              </div>
            )}
          </div>
        ))}
      </Card>
    </>
  );
}
