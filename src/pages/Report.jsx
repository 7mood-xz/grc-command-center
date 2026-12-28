import { useState } from "react";
import { ArrowLeft, ArrowRight, Printer } from "lucide-react";
import { effectiveStatus, gapReport, localToday, soaRows } from "../lib/grc.js";
import { Btn, cx } from "../ui.jsx";

// A plain, printable page: the browser's Print dialog turns it into a PDF, so no PDF library is needed.
export default function Report({ state, t, L, go }) {
  const today = localToday();
  const report = gapReport(state, today);
  const [picked, setPicked] = useState(() => report.map((r) => r.fw.id));
  const shown = report.filter((r) => picked.includes(r.fw.id));
  const [mode, setMode] = useState("gap");
  const soa = mode === "soa" ? soaRows(state, today) : [];
  const statusName = { met: t("Met", "مستوفى"), gap: t("Gap", "فجوة"), partial: t("Partial", "جزئي"), none: t("Not started", "لم يبدأ"), done: t("Implemented", "مُطبّق") };
  const tone = { met: "text-emerald-300 print:text-emerald-700", gap: "text-rose-300 print:text-rose-700", partial: "text-amber-300 print:text-amber-700", none: "text-rose-300 print:text-rose-700", done: "text-emerald-300 print:text-emerald-700" };
  const Back = t(ArrowLeft, ArrowRight);
  const th = "border-b border-slate-700 px-2 py-1.5 text-start font-medium print:border-slate-400";
  const td = "border-b border-slate-800 px-2 py-1.5 align-top print:border-slate-300";

  return (
    <article className="report text-sm">
      <div className="mb-5 flex flex-wrap items-center gap-3 print:hidden">
        <Btn icon={Back} onClick={() => go("frameworks")}>{t("Back", "رجوع")}</Btn>
        <Btn primary icon={Printer} disabled={mode === "gap" && !shown.length} onClick={() => window.print()}>{t("Print or save as PDF", "طباعة أو حفظ PDF")}</Btn>
        <span className="text-xs text-slate-400">{t("In the print window choose “Save as PDF” to get a file.", "في نافذة الطباعة اختر «حفظ بتنسيق PDF» للحصول على ملف.")}</span>
      </div>
      <div role="group" aria-label={t("Report type", "نوع التقرير")} className="mb-5 flex rounded-xl border border-slate-800 bg-slate-900 p-1 print:hidden">
        {[["gap", t("Gap report", "تقرير الفجوات")], ["soa", t("ISO Statement of Applicability", "بيان قابلية التطبيق ISO")]].map(([k, label]) => (
          <button key={k} aria-pressed={mode === k} onClick={() => setMode(k)}
            className={cx("min-h-11 flex-1 rounded-lg px-3 text-sm font-medium", mode === k ? "bg-slate-700 text-white" : "text-slate-400 hover:text-slate-200")}>{label}</button>
        ))}
      </div>
      {mode === "gap" && <fieldset className="mb-6 flex flex-wrap gap-2 print:hidden">
        <legend className="mb-1 w-full text-xs text-slate-400">{t("Frameworks in the report", "الأطر في التقرير")}</legend>
        {report.map(({ fw }) => (
          <label key={fw.id} className={cx("flex min-h-11 items-center gap-2 rounded-lg border px-3", picked.includes(fw.id) ? "border-indigo-400 bg-indigo-500/15" : "border-slate-700")}>
            <input type="checkbox" className="h-4 w-4 accent-indigo-500" checked={picked.includes(fw.id)}
              onChange={() => setPicked((p) => (p.includes(fw.id) ? p.filter((x) => x !== fw.id) : [...p, fw.id]))} />
            <span dir="ltr">{fw.name}</span>
          </label>
        ))}
      </fieldset>}

      <header className="mb-6 border-b border-slate-700 pb-4 print:border-slate-400">
        <h1 className="text-2xl font-semibold">{mode === "gap" ? t("Gap assessment report", "تقرير تقييم الفجوات") : t("Statement of Applicability", "بيان قابلية التطبيق")}</h1>
        {mode === "soa" && <p className="mt-1 font-medium"><span dir="ltr">ISO/IEC 27001:2022 Annex A</span></p>}
        <p className="mt-1 text-slate-400 print:text-slate-600">{t("Generated on", "تاريخ الإصدار")} <span dir="ltr">{today}</span> · GRC Command Center</p>
      </header>

      {mode === "gap" && <>
      {shown.length === 0 && <p className="text-slate-400 print:hidden">{t("Pick at least one framework above.", "اختر إطارًا واحدًا على الأقل من الأعلى.")}</p>}
      {shown.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-2 text-lg font-semibold">{t("Summary", "الملخص")}</h2>
          <table className="w-full border-collapse">
            <thead><tr>{[t("Framework", "الإطار"), t("Met", "مستوفى"), t("Partial", "جزئي"), t("Gap", "فجوة"), t("Excluded", "مستبعد"), t("Score", "النسبة")].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody>
              {shown.map(({ fw, summary: s }) => (
                <tr key={fw.id} className="break-inside-avoid">
                  <td className={td}><span dir="ltr">{fw.name}</span>{fw.targetMaturity && <span className="block text-xs text-slate-400 print:text-slate-600">{t(`Average maturity ${s.maturity} (target ${fw.targetMaturity})`, `متوسط النضج ${s.maturity} (المستهدف ${fw.targetMaturity})`)}</span>}</td>
                  {[s.met, s.partial, s.gap, s.na].map((n, i) => <td key={i} className={cx(td, "tabular-nums")}>{n}</td>)}
                  <td className={cx(td, "font-semibold tabular-nums")}>{s.pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-slate-400 print:text-slate-600">{t("Score = met ÷ requirements in scope. Excluded requirements are left out of the score.", "النسبة = المستوفى ÷ المتطلبات داخل النطاق. المتطلبات المستبعدة لا تدخل في الحساب.")}</p>
        </section>
      )}

      {shown.map(({ fw, open, excluded }) => (
        <section key={fw.id} className="mb-8 print:break-before-page">
          <h2 className="mb-2 text-lg font-semibold"><span dir="ltr">{fw.name}</span></h2>
          <h3 className="mb-2 font-medium">{t(`Requirements not yet met (${open.length})`, `متطلبات غير مستوفاة (${open.length})`)}</h3>
          {open.length === 0 ? <p className="mb-4 text-emerald-300 print:text-emerald-700">{t("Every requirement in scope is met.", "كل المتطلبات داخل النطاق مستوفاة.")}</p> : (
            <table className="mb-4 w-full border-collapse">
              <thead><tr>{[t("Ref", "المرجع"), t("Requirement", "المتطلب"), t("Status", "الحالة"), t("Controls behind it", "الضوابط المرتبطة")].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
              <tbody>
                {open.map((r) => (
                  <tr key={r.ref} className="break-inside-avoid">
                    <td className={cx(td, "whitespace-nowrap font-mono text-xs")} dir="ltr">{r.ref}</td>
                    <td className={td}>{L(r.req)}</td>
                    <td className={cx(td, "whitespace-nowrap", tone[r.status])}>{statusName[r.status]}</td>
                    <td className={td}>
                      {r.controls.map((c) => { const s = effectiveStatus(state, c.id, today).status; return (
                        <span key={c.id} className="me-3 inline-block whitespace-nowrap text-xs"><span dir="ltr" className="font-mono">{c.id}</span> <span className={tone[s]}>{statusName[s]}</span></span>
                      ); })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {excluded.length > 0 && (
            <>
              <h3 className="mb-2 font-medium">{t(`Excluded from scope (${excluded.length})`, `مستبعد من النطاق (${excluded.length})`)}</h3>
              <table className="w-full border-collapse">
                <thead><tr>{[t("Ref", "المرجع"), t("Requirement", "المتطلب"), t("Reason", "السبب")].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                <tbody>{excluded.map((x) => (
                  <tr key={x.ref} className="break-inside-avoid"><td className={cx(td, "font-mono text-xs")} dir="ltr">{x.ref}</td><td className={td}>{L(x.req)}</td><td className={td}>{x.reason}</td></tr>
                ))}</tbody>
              </table>
            </>
          )}
        </section>
      ))}

      </>}

      {mode === "soa" && (
        <section className="mb-8">
          <p className="mb-3 text-slate-400 print:text-slate-600">{t(`${soa.filter((r) => r.applicable).length} of ${soa.length} controls apply. Exclude a control on the Frameworks page and give the reason; it shows here as the justification.`, `${soa.filter((r) => r.applicable).length} من ${soa.length} ضابطًا ينطبق. لاستبعاد ضابط اذهب إلى صفحة الأطر واكتب السبب، وسيظهر هنا كمبرر.`)}</p>
          <table className="w-full border-collapse">
            <thead><tr>{[t("Ref", "المرجع"), t("Annex A control", "ضابط الملحق أ"), t("Applies", "ينطبق"), t("Justification", "المبرر"), t("Implementation", "التطبيق")].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody>
              {soa.map((r) => (
                <tr key={r.ref} className="break-inside-avoid">
                  <td className={cx(td, "whitespace-nowrap font-mono text-xs")} dir="ltr">{r.ref}</td>
                  <td className={td}>{L(r.req)}</td>
                  <td className={cx(td, "whitespace-nowrap")}>{r.applicable ? t("Yes", "نعم") : <span className="text-slate-400 print:text-slate-600">{t("No", "لا")}</span>}</td>
                  <td className={td}>{r.applicable ? <span className="text-xs text-slate-400 print:text-slate-600">{t("In scope; covered by", "داخل النطاق، يغطيه")} <span dir="ltr" className="font-mono">{r.controls.join(", ")}</span></span> : r.justification}</td>
                  <td className={cx(td, "whitespace-nowrap", tone[r.status])}>{r.applicable ? statusName[r.status] : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <footer className="border-t border-slate-700 pt-3 text-xs text-slate-400 print:border-slate-400 print:text-slate-600">
        {t("Requirement labels are short paraphrases for tracking. Check the official framework text for the exact wording.", "عناوين المتطلبات صياغة مختصرة للمتابعة. ارجع إلى النص الرسمي للإطار للصياغة الدقيقة.")}
      </footer>
    </article>
  );
}
