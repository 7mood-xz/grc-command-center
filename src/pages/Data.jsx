import { useRef, useState } from "react";
import { Building2, Download, FileSpreadsheet, Trash2, Upload } from "lucide-react";
import { sampleState } from "../data/sample.js";
import { emptyState, exportTables, hasData, localToday, parseBackup, toCsv } from "../lib/grc.js";
import { Btn, Card, PageHead } from "../ui.jsx";
import History from "./History.jsx";

export default function Data({ state, update, t, go, name, setName }) {
  const file = useRef(null);
  const [msg, setMsg] = useState("");
  const replaceWarning = t("This replaces everything saved in this browser. Continue?", "سيتم استبدال كل ما هو محفوظ في هذا المتصفح. هل تريد المتابعة؟");

  const download = (name, text, type) => {
    const url = URL.createObjectURL(new Blob([text], { type }));
    Object.assign(document.createElement("a"), { href: url, download: `${name}-${localToday()}.${type.includes("csv") ? "csv" : "json"}` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const save = () => download("grc-backup", JSON.stringify(state, null, 2), "application/json");
  const csv = (key) => download(`grc-${key}`, toCsv(exportTables(state, localToday())[key]), "text/csv;charset=utf-8");
  const restore = async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    // A real backup is far smaller; a huge file would freeze the page while it is read.
    if (f.size > 20_000_000) return setMsg(t("This file is too big to be a backup from this app (over 20 MB). Nothing was changed.", "هذا الملف أكبر من أن يكون نسخة احتياطية من هذا التطبيق (أكثر من 20 ميغابايت). لم يتغير شيء."));
    try {
      const next = parseBackup(await f.text());
      if (!confirm(replaceWarning)) return;
      update(() => next, { force: true });
      setMsg(t("Backup restored.", "تمت استعادة النسخة."));
    } catch {
      setMsg(t("This file is not a backup from this app. Nothing was changed.", "هذا الملف ليس نسخة احتياطية من هذا التطبيق. لم يتغير شيء."));
    }
  };
  const loadSample = () => {
    if (hasData(state) && !confirm(t("Load the sample company? It replaces everything saved in this browser. Download a backup first if you may need it.", "تحميل الشركة التجريبية؟ ستستبدل كل ما هو محفوظ في هذا المتصفح. نزّل نسخة احتياطية أولًا إن كنت قد تحتاجها."))) return;
    update(() => sampleState(localToday(), t("en", "ar")), { force: true });
    setMsg(t("Sample company loaded. Everything in it is made up. Open Overview to see it, and delete it here when you are done.", "تم تحميل الشركة التجريبية. كل ما فيها وهمي. افتح «نظرة عامة» لتراها، واحذفها من هنا عند الانتهاء."));
  };
  const clear = () => {
    if (!confirm(t("Delete everything saved in this browser? Download a backup first if you may need it.", "حذف كل ما هو محفوظ في هذا المتصفح؟ نزّل نسخة احتياطية أولًا إن كنت قد تحتاجها."))) return;
    update(emptyState, { force: true });
    setMsg(t("All data deleted.", "تم حذف كل البيانات."));
  };

  return (
    <>
      <PageHead title={t("My data", "بياناتي")} sub={t("Everything stays in this browser. Nothing is sent to a server, and clearing the browser deletes it, so keep a backup.", "كل شيء محفوظ داخل هذا المتصفح ولا يُرسل إلى أي خادم. مسح بيانات المتصفح يحذفه، لذلك احتفظ بنسخة احتياطية.")} />
      <Card className="flex flex-wrap gap-3 p-5">
        <Btn primary icon={Download} onClick={save}>{t("Download backup", "تنزيل نسخة احتياطية")}</Btn>
        <Btn icon={Upload} onClick={() => file.current.click()}>{t("Restore backup", "استعادة نسخة")}</Btn>
        <Btn icon={Trash2} onClick={clear}>{t("Delete all data", "حذف كل البيانات")}</Btn>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={restore} />
      </Card>
      <p role="status" className="mt-3 text-sm text-slate-300">{msg}</p>
      <Card className="mt-6 p-5">
        <h2 className="font-semibold">{t("Try it with a sample company", "جرّب بشركة تجريبية")}</h2>
        <p className="mt-1 mb-4 text-sm text-slate-400">{t("A made-up company with controls, risks, evidence and findings already filled in, so you can see how every page works. Nothing in it is real.", "شركة وهمية فيها ضوابط ومخاطر وأدلة وملاحظات جاهزة، لتشوف كيف تعمل كل صفحة. لا شيء فيها حقيقي.")}</p>
        <Btn icon={Building2} onClick={loadSample}>{t("Load sample company", "تحميل الشركة التجريبية")}</Btn>
      </Card>
      <Card className="mt-6 p-5">
        <h2 className="font-semibold">{t("Export to a spreadsheet (CSV)", "تصدير إلى جدول بيانات (CSV)")}</h2>
        <p className="mt-1 mb-4 text-sm text-slate-400">{t("Opens in Excel, Google Sheets or Numbers. Use it to share results or keep your own records; it cannot be restored here, so keep the backup too.", "يفتح في Excel أو Google Sheets أو Numbers. استخدمه لمشاركة النتائج أو لسجلاتك. لا يمكن استعادته هنا، لذلك احتفظ بالنسخة الاحتياطية أيضًا.")}</p>
        <div className="flex flex-wrap gap-3">
          <Btn icon={FileSpreadsheet} onClick={() => csv("requirements")}>{t("Requirements (CSV)", "المتطلبات (CSV)")}</Btn>
          <Btn icon={FileSpreadsheet} onClick={() => csv("controls")}>{t("Controls (CSV)", "الضوابط (CSV)")}</Btn>
          <Btn icon={FileSpreadsheet} disabled={!state.risks.length} onClick={() => csv("risks")}>{t("Risks (CSV)", "المخاطر (CSV)")}</Btn>
        </div>
        {!state.risks.length && <p className="mt-2 text-xs text-slate-400">{t("Add a risk in Registers to export risks.", "أضف خطرًا من السجلات لتصدير المخاطر.")}</p>}
      </Card>
      <Card className="mt-6 p-5">
        <History state={state} t={t} go={go} name={name} setName={setName} />
      </Card>
    </>
  );
}
