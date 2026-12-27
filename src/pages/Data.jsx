import { useRef, useState } from "react";
import { Download, Trash2, Upload } from "lucide-react";
import { emptyState, parseBackup } from "../lib/grc.js";
import { Btn, Card, PageHead } from "../ui.jsx";

export default function Data({ state, update, t }) {
  const file = useRef(null);
  const [msg, setMsg] = useState("");
  const replaceWarning = t("This replaces everything saved in this browser. Continue?", "سيتم استبدال كل ما هو محفوظ في هذا المتصفح. هل تريد المتابعة؟");

  const save = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `grc-backup-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const restore = async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try {
      const next = parseBackup(await f.text());
      if (!confirm(replaceWarning)) return;
      update(() => next, { force: true });
      setMsg(t("Backup restored.", "تمت استعادة النسخة."));
    } catch {
      setMsg(t("This file is not a backup from this app. Nothing was changed.", "هذا الملف ليس نسخة احتياطية من هذا التطبيق. لم يتغير شيء."));
    }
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
    </>
  );
}
