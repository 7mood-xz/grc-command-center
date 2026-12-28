import { useState } from "react";
import { Printer } from "lucide-react";
import { FRAMEWORKS } from "../data/frameworks.js";
import { assess, reqKey, summarise } from "../lib/grc.js";
import { Btn, Card, cx, field, PageHead, Ref, StackBar, Tag } from "../ui.jsx";

export default function Frameworks({ state, update, t, L, go }) {
  const [id, setId] = useState("ecc");
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(null);
  const fw = FRAMEWORKS.find((f) => f.id === id);
  const names = { met: t("Met", "مستوفى"), partial: t("Partial", "جزئي"), gap: t("Gap", "فجوة"), na: t("Not applicable", "لا ينطبق") };
  const rows = fw.reqs.map((r) => ({ ...r, a: assess(state, fw, r.ref) })).filter((r) => filter === "all" || r.a.status === filter);
  const groups = [...new Set(rows.map((r) => r.group))];
  const sum = summarise(state, fw);

  return (
    <>
      <PageHead title={t("Gap assessment", "تقييم الفجوات")} sub={t("Results come from the status of your controls. Set a control once and it counts in every framework.", "النتائج محسوبة من حالة ضوابطك. حدّد حالة الضابط مرة واحدة وتنعكس على كل الأطر.")} />
      <div className="-mt-2 mb-5"><Btn icon={Printer} onClick={() => go("report")}>{t("Printable report", "تقرير للطباعة")}</Btn></div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FRAMEWORKS.map((f) => {
          const s = summarise(state, f);
          return (
            <button key={f.id} aria-pressed={f.id === id} onClick={() => { setId(f.id); setFilter("all"); setOpen(null); }}
              className={cx("flex flex-col items-stretch rounded-xl border bg-slate-900 p-4 text-start", f.id === id ? "border-indigo-400" : "border-slate-800 hover:border-slate-600")}>
              <div className="flex items-baseline justify-between gap-3">
                <span dir="ltr" className="text-sm font-semibold">{f.name}</span>
                <span dir="ltr" className="text-lg font-semibold tabular-nums">{s.pct}%</span>
              </div>
              <div className="my-3"><StackBar s={s} label={`${names.met} ${s.met}, ${names.partial} ${s.partial}, ${names.gap} ${s.gap}`} /></div>
              <div className="text-xs text-slate-400">
                {t(`${s.met} of ${s.inScope} ${f.level.en} met`, `${s.met} من ${s.inScope} ${f.level.ar} مستوفاة`)}
                {f.targetMaturity && t(` · average maturity ${s.maturity}, minimum ${f.targetMaturity}`, ` · متوسط النضج ${s.maturity} والحد الأدنى ${f.targetMaturity}`)}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label={t("Filter by result", "تصفية حسب النتيجة")}>
        {["all", "gap", "partial", "met", "na"].map((k) => (
          <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)}
            className={cx("min-h-11 rounded-lg border px-3 text-sm", filter === k ? "border-indigo-400 bg-indigo-500/10 text-white" : "border-slate-800 text-slate-400 hover:text-slate-200")}>
            {k === "all" ? t("All", "الكل") : names[k]} <span className="tabular-nums">{k === "all" ? fw.reqs.length : sum[k]}</span>
          </button>
        ))}
      </div>

      {rows.length === 0 && <Card className="p-8 text-center text-sm text-slate-400">{t("Nothing here with this result.", "لا يوجد شيء بهذه النتيجة.")}</Card>}
      {groups.map((g) => (
        <section key={g.en} className="mb-5">
          <h2 className="mb-2 text-sm font-semibold text-slate-300">{L(g)}</h2>
          <Card className="divide-y divide-slate-800">
            {rows.filter((r) => r.group === g).map((r) => (
              <div key={r.ref}>
                <button aria-expanded={open === r.ref} onClick={() => setOpen(open === r.ref ? null : r.ref)} className="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-start hover:bg-slate-800/40">
                  <Ref>{r.ref}</Ref><span className="flex-1 text-sm">{L(r)}</span><Tag tone={r.a.status}>{names[r.a.status]}</Tag>
                </button>
                {open === r.ref && <Detail fw={fw} r={r} {...{ update, t, L, go }} />}
              </div>
            ))}
          </Card>
        </section>
      ))}
      <p className="text-xs leading-relaxed text-slate-500">{t("Labels are short summaries, not the official text. Check the published framework before a formal submission.", "العناوين ملخصات قصيرة وليست النص الرسمي. راجع الإطار المنشور قبل أي تقديم رسمي.")}</p>
    </>
  );
}

function Detail({ fw, r, update, t, L, go }) {
  const [reason, setReason] = useState(r.a.reason ?? "");
  const key = reqKey(fw.id, r.ref);
  const exclude = (e) => { e.preventDefault(); update((s) => ({ ...s, exclusions: { ...s.exclusions, [key]: reason.trim() } })); };
  const include = () => update((s) => { const { [key]: _, ...exclusions } = s.exclusions; return { ...s, exclusions }; });

  return (
    <div className="space-y-4 bg-slate-950/40 px-4 py-4 text-sm">
      <div>
        <div className="mb-2 text-xs text-slate-400">{t("Controls behind this requirement", "الضوابط التي تغطي هذا المتطلب")}</div>
        <ul className="space-y-1">
          {r.a.controls.map((c) => (
            <li key={c.id}><button onClick={() => go("controls", c.id)} className="flex min-h-11 items-center gap-3 text-start hover:underline"><Ref>{c.id}</Ref>{L(c)}</button></li>
          ))}
        </ul>
        {fw.targetMaturity && r.a.maturity !== null && <p className="mt-2 text-xs text-slate-400">{t(`Lowest control maturity: ${r.a.maturity}. At least ${fw.targetMaturity} is needed.`, `أقل مستوى نضج بين الضوابط: ${r.a.maturity}. المطلوب ${fw.targetMaturity} على الأقل.`)}</p>}
      </div>
      {r.a.status === "na" ? (
        <div className="flex flex-wrap items-center gap-3"><p className="flex-1 text-slate-300">{t("Excluded because: ", "مستبعد بسبب: ")}{r.a.reason}</p><Btn onClick={include}>{t("Bring back into scope", "إعادته إلى النطاق")}</Btn></div>
      ) : (
        <form onSubmit={exclude} className="flex flex-wrap items-end gap-3">
          <label className="min-w-52 flex-1 text-xs text-slate-400">{t("Not applicable? Give the reason", "لا ينطبق؟ اكتب السبب")}
            <input className={cx(field, "mt-1")} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          <Btn disabled={!reason.trim()}>{t("Exclude", "استبعاد")}</Btn>
        </form>
      )}
    </div>
  );
}
