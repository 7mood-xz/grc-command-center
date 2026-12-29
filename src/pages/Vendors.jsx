import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { nextVendorId, VENDOR_ACCESS, VENDOR_QUESTIONS, vendorView } from "../lib/grc.js";
import { Btn, Card, cx, field, PageHead, Ref, Tag } from "../ui.jsx";

const TONE = { low: "met", medium: "partial", high: "gap", critical: "critical" };
const RANK = { critical: 0, high: 1, medium: 2, low: 3 };

export default function Vendors({ state, update, t, focus }) {
  const [name, setName] = useState("");
  const [open, setOpen] = useState(focus);
  useEffect(() => { if (focus) document.getElementById(focus)?.scrollIntoView({ block: "center" }); }, [focus]);

  const levelName = { low: t("Low risk", "خطر منخفض"), medium: t("Medium risk", "خطر متوسط"), high: t("High risk", "خطر مرتفع"), critical: t("Critical risk", "خطر حرج") };
  const accessName = {
    none: t("Nothing of ours (e.g. office supplies)", "لا يصل لشي عندنا (مثل الأدوات المكتبية)"),
    internal: t("Our systems or internal data", "أنظمتنا أو بياناتنا الداخلية"),
    personal: t("Personal or sensitive data", "بيانات شخصية أو حساسة"),
  };
  const question = {
    certified: t("Holds a current security certificate (e.g. ISO 27001 or SOC 2)", "عنده شهادة أمن سارية، مثلاً ISO 27001 أو SOC 2"),
    contract: t("Our contract with them has security and confidentiality clauses", "العقد معاه فيه بنود أمن وسرية"),
    mfa: t("Their staff use multi-factor login to reach our data or systems", "موظفينه يدخلوا لبياناتنا أو أنظمتنا بتحقق متعدد العوامل"),
    encryption: t("They encrypt our data when sending and storing it", "يشفّر بياناتنا وهي ماشية وهي مخزّنة"),
    breachNotice: t("They must tell us about a breach within 72 hours", "ملزم يبلّغنا بأي اختراق خلال 72 ساعة"),
    continuity: t("They have a backup and continuity plan they have tested", "عنده خطة نسخ احتياطي واستمرارية مجرّبة"),
  };
  const rows = state.vendors.map((v) => ({ v, view: vendorView(v) }))
    .sort((a, b) => RANK[a.view.level] - RANK[b.view.level] || a.view.score - b.view.score || a.v.id.localeCompare(b.v.id));
  const set = (id, patch) => update((s) => ({ ...s, vendors: s.vendors.map((v) => (v.id === id ? { ...v, ...patch } : v)) }));

  const add = (e) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    const id = nextVendorId(state.vendors);
    update((s) => ({ ...s, vendors: [...s.vendors, { id, name: n, service: "", owner: "", access: "internal", answers: Object.fromEntries(VENDOR_QUESTIONS.map((k) => [k, ""])), notes: "" }] }));
    setName("");
    setOpen(id);
  };
  const remove = (v) => {
    if (!confirm(t(`Delete ${v.id} “${v.name}”?`, `حذف ${v.id} «${v.name}»؟`))) return;
    update((s) => ({ ...s, vendors: s.vendors.filter((x) => x.id !== v.id) }));
    setOpen(null);
  };

  return (
    <>
      <PageHead title={t("Vendors", "الموردون")} sub={t("Companies that work for you or hold your data. Answer six questions about each one; the riskiest come first.", "الشركات اللي بتشتغل معاك أو عندها بياناتك. جاوب ست أسئلة عن كل واحدة، والأخطر بتطلع أول.")} />

      <form onSubmit={add} className="mb-4 flex flex-wrap items-end gap-3">
        <label className="min-w-52 flex-1 text-xs text-slate-400">{t("New vendor", "مورد جديد")}
          <input className={cx(field, "mt-1")} maxLength={200} value={name} onChange={(e) => setName(e.target.value)} placeholder={t("e.g. the company that hosts your website", "مثال: الشركة اللي مستضيفة موقعك")} />
        </label>
        <Btn primary icon={Plus} disabled={!name.trim()}>{t("Add vendor", "إضافة مورد")}</Btn>
      </form>

      <Card className="divide-y divide-slate-800">
        {rows.length === 0 && <p className="p-8 text-center text-sm text-slate-400">{t("No vendors yet. Start with the one that holds the most of your data.", "ما في موردين لسه. ابدأ بالمورد اللي عنده أكتر بيانات من بياناتك.")}</p>}
        {rows.map(({ v, view }) => (
          <div key={v.id} id={v.id}>
            <button aria-expanded={open === v.id} onClick={() => setOpen(open === v.id ? null : v.id)} className="flex min-h-14 w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-start hover:bg-slate-800/40">
              <Ref>{v.id}</Ref>
              <span className="min-w-40 flex-1 text-sm">{v.name}
                <span className="mt-0.5 block text-xs text-slate-400">
                  {[v.service, t(`${VENDOR_QUESTIONS.length - view.missing} of ${VENDOR_QUESTIONS.length} safeguards`, `${VENDOR_QUESTIONS.length - view.missing} من ${VENDOR_QUESTIONS.length} ضمانات`), view.unanswered && t(`${view.unanswered} unanswered`, `${view.unanswered} بدون إجابة`)].filter(Boolean).join(" · ")}
                </span>
              </span>
              <Tag tone={TONE[view.level]}>{levelName[view.level]}</Tag>
            </button>
            {open === v.id && (
              <div className="grid gap-4 bg-slate-950/40 px-4 py-4 text-xs text-slate-400 sm:grid-cols-2">
                <label>{t("Name", "الاسم")}
                  <input className={cx(field, "mt-1")} maxLength={200} value={v.name} onChange={(x) => set(v.id, { name: x.target.value })} />
                </label>
                <label>{t("What they do for you", "بيقدّم ليك شنو")}
                  <input className={cx(field, "mt-1")} maxLength={200} value={v.service} onChange={(x) => set(v.id, { service: x.target.value })} />
                </label>
                <label>{t("Who looks after this vendor", "المسؤول عن المورد")}
                  <input className={cx(field, "mt-1")} maxLength={120} value={v.owner} onChange={(x) => set(v.id, { owner: x.target.value })} />
                </label>
                <label>{t("What can they reach?", "بيوصل لشنو عندنا؟")}
                  <select className={cx(field, "mt-1")} value={v.access} onChange={(x) => set(v.id, { access: x.target.value })}>
                    {VENDOR_ACCESS.map((k) => <option key={k} value={k}>{accessName[k]}</option>)}
                  </select>
                </label>

                <fieldset className="sm:col-span-2">
                  <legend className="mb-1">{t("Safeguards", "الضمانات")}</legend>
                  <div className="divide-y divide-slate-800 rounded-lg border border-slate-800">
                    {VENDOR_QUESTIONS.map((k) => (
                      <div key={k} role="group" aria-label={question[k]} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
                        <span className="min-w-48 flex-1 text-sm text-slate-200">{question[k]}</span>
                        <div className="flex gap-1">
                          {[["yes", t("Yes", "نعم")], ["no", t("No", "لا")]].map(([ans, label]) => (
                            <button key={ans} aria-pressed={v.answers[k] === ans}
                              onClick={() => set(v.id, { answers: { ...v.answers, [k]: v.answers[k] === ans ? "" : ans } })}
                              className={cx("min-h-11 min-w-14 rounded-lg border px-3 text-sm", v.answers[k] === ans
                                ? (ans === "yes" ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-200" : "border-rose-500/60 bg-rose-500/15 text-rose-200")
                                : "border-slate-700 text-slate-300 hover:bg-slate-800")}>{label}</button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </fieldset>

                <p className="rounded-lg border border-slate-800 p-3 text-sm text-slate-300 sm:col-span-2">
                  <span className="font-semibold text-slate-100">{levelName[view.level]}</span>{" · "}
                  {view.missing === 0
                    ? t("Every safeguard is in place.", "كل الضمانات موجودة.")
                    : t(`${view.missing} safeguard(s) missing for a vendor that can reach: ${accessName[v.access].toLowerCase()}. An unanswered question counts as missing until you check it.`,
                      `${view.missing} ضمانة ناقصة لمورد بيوصل إلى: ${accessName[v.access]}. السؤال اللي ما جاوبته يُحسب ناقص لحدي ما تتأكد.`)}
                </p>

                <label className="sm:col-span-2">{t("Notes", "ملاحظات")}
                  <textarea rows={3} className={cx(field, "mt-1")} maxLength={2000} value={v.notes} onChange={(x) => set(v.id, { notes: x.target.value })} />
                </label>
                <div className="sm:col-span-2"><Btn icon={Trash2} onClick={() => remove(v)}>{t("Delete vendor", "حذف المورد")}</Btn></div>
              </div>
            )}
          </div>
        ))}
      </Card>
      {rows.length > 0 && <p className="mt-3 text-xs text-slate-400">{t("How the risk is worked out: the more the vendor can reach, the fewer missing safeguards it takes to raise the risk. For personal data one gap is medium, two are high, four are critical.", "طريقة حساب الخطر: كل ما المورد وصل لأشياء أكتر، كل ما الضمانات الناقصة القليلة رفعت الخطر أسرع. للبيانات الشخصية: ضمانة ناقصة وحدة = متوسط، اتنين = مرتفع، أربعة = حرج.")}</p>}
    </>
  );
}
