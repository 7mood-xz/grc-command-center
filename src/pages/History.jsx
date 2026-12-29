import { useState } from "react";
import { cx, field, Ref } from "../ui.jsx";

const PAGE = { risks: "risks", evidence: "evidence", findings: "findings", vendors: "vendors", policies: "policies", controls: "controls" };

export default function History({ state, t, go, name, setName }) {
  const [q, setQ] = useState("");
  const kind = { risks: t("Risk", "خطر"), evidence: t("Evidence", "دليل"), findings: t("Finding", "ملاحظة"), vendors: t("Vendor", "مورد"), policies: t("Policy", "سياسة"),
    controls: t("Control", "ضابط"), exclusions: t("Exclusion", "استثناء"), appetite: t("Risk appetite", "شهية المخاطر") };
  const action = { created: t("added", "اتضاف"), changed: t("changed", "اتعدّل"), deleted: t("deleted", "اتحذف") };
  const fieldName = {
    title: t("title", "العنوان"), name: t("name", "الاسم"), owner: t("owner", "المسؤول"), status: t("status", "الحالة"), notes: t("notes", "الملاحظات"),
    controls: t("controls", "الضوابط"), evidence: t("evidence", "الأدلة"), severity: t("severity", "الخطورة"), due: t("due date", "الموعد"),
    likelihood: t("likelihood", "الاحتمال"), impact: t("impact", "الأثر"), resLikelihood: t("residual likelihood", "الاحتمال المتبقي"), resImpact: t("residual impact", "الأثر المتبقي"),
    treatment: t("treatment", "المعالجة"), acceptedUntil: t("acceptance end", "نهاية القبول"), maturity: t("maturity", "النضج"), collected: t("collected", "تاريخ الجمع"),
    expires: t("expiry", "الانتهاء"), location: t("location", "المكان"), access: t("access", "الوصول"), answers: t("answers", "الإجابات"), service: t("service", "الخدمة"),
    approved: t("approval date", "تاريخ الاعتماد"), nextReview: t("review date", "تاريخ المراجعة"), closedOn: t("closed on", "تاريخ الإقفال"),
  };
  const s = q.trim().toLowerCase();
  const rows = state.history.filter((h) => !s || [h.id, h.by, kind[h.kind]].some((x) => x.toLowerCase().includes(s))).slice(-200).reverse();
  const when = (at) => new Date(at).toLocaleString(t("en-GB", "ar-EG-u-nu-latn"), { dateStyle: "medium", timeStyle: "short" });

  return (
    <>
      <h2 className="font-semibold">{t("Change history", "سجل التغييرات")}</h2>
      <p className="mt-1 mb-4 text-sm text-slate-400">{t(`Who added, changed or deleted what, and when. It is saved in the backup. ${state.history.length} entries.`, `منو ضاف أو عدّل أو حذف شنو، ومتين. بيتحفظ مع النسخة الاحتياطية. عدد السجلات: ${state.history.length}.`)}</p>
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-slate-400">{t("Your name on this device", "اسمك في الجهاز ده")}
          <input className={cx(field, "mt-1")} maxLength={120} value={name} onChange={(e) => setName(e.target.value)} placeholder={t("e.g. Sara, compliance", "مثال: سارة، الالتزام")} />
          {!name.trim() && <span className="mt-1 block text-amber-300">{t("Add your name so your changes show who made them.", "اكتب اسمك عشان تغييراتك تظهر باسمك.")}</span>}
        </label>
        <label className="text-xs text-slate-400">{t("Filter", "تصفية")}
          <input type="search" className={cx(field, "mt-1")} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("ID, name or type, e.g. RSK-001", "الرقم أو الاسم أو النوع، مثلاً RSK-001")} />
        </label>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-slate-400">{state.history.length ? t("Nothing matches this filter.", "ما في حاجة بتطابق التصفية.") : t("No changes recorded yet. Edits you make from now on show here.", "ما في تغييرات لسه. أي تعديل بتعملو من هسي بيظهر هنا.")}</p>
      ) : (
        <ol className="max-h-96 divide-y divide-slate-800 overflow-y-auto rounded-lg border border-slate-800">
          {rows.map((h, i) => {
            const link = h.action !== "deleted" && PAGE[h.kind];
            const body = (
              <>
                <span className="block text-sm text-slate-200">{kind[h.kind]} {h.kind !== "appetite" && <Ref>{h.id}</Ref>} {action[h.action]}
                  {h.fields.length > 0 && <span className="text-slate-400"> · {h.fields.map((f) => fieldName[f] || f).join(t(", ", "، "))}</span>}
                </span>
                <span className="block text-xs text-slate-400">{when(h.at)} · {h.by || t("no name", "بدون اسم")}</span>
              </>
            );
            return (
              <li key={`${h.at}-${h.kind}-${h.id}-${i}`}>
                {link ? <button onClick={() => go(link, h.id)} className="block min-h-11 w-full px-3 py-2 text-start hover:bg-slate-800/40">{body}</button>
                  : <div className="min-h-11 px-3 py-2">{body}</div>}
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}
