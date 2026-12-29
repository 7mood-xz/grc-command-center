import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { localToday, nextPolicyId, policyView } from "../lib/grc.js";
import { Btn, Card, cx, field, PageHead, Ref, Tag } from "../ui.jsx";

const ORDER = { overdue: 0, missing: 1, soon: 2, draft: 3, ok: 4 };

export default function Policies({ state, update, t, focus }) {
  const [title, setTitle] = useState("");
  const [open, setOpen] = useState(focus);
  useEffect(() => { if (focus) document.getElementById(focus)?.scrollIntoView({ block: "center" }); }, [focus]);
  const today = localToday();

  const reviewTag = {
    overdue: <Tag tone="gap">{t("Review overdue", "المراجعة متأخرة")}</Tag>,
    missing: <Tag tone="partial">{t("No review date", "بدون تاريخ مراجعة")}</Tag>,
    soon: <Tag tone="partial">{t("Review soon", "المراجعة قرّبت")}</Tag>,
    draft: <Tag tone="na">{t("Draft", "مسودة")}</Tag>,
    ok: <Tag tone="met">{t("Up to date", "محدّثة")}</Tag>,
  };
  const rows = state.policies.map((p) => ({ p, v: policyView(p, today) }))
    .sort((a, b) => ORDER[a.v.review] - ORDER[b.v.review] || (a.p.nextReview || "9999").localeCompare(b.p.nextReview || "9999") || a.p.id.localeCompare(b.p.id));
  const set = (id, patch) => update((s) => ({ ...s, policies: s.policies.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));

  const add = (e) => {
    e.preventDefault();
    const name = title.trim();
    if (!name) return;
    const id = nextPolicyId(state.policies);
    update((s) => ({ ...s, policies: [...s.policies, { id, title: name, owner: "", status: "draft", approved: "", nextReview: "", notes: "" }] }));
    setTitle("");
    setOpen(id);
  };
  const remove = (p) => {
    if (!confirm(t(`Delete ${p.id} “${p.title}”?`, `حذف ${p.id} «${p.title}»؟`))) return;
    update((s) => ({ ...s, policies: s.policies.filter((x) => x.id !== p.id) }));
    setOpen(null);
  };
  // Approving sets today as the approval date and a review a year out, unless dates are already filled in.
  const approve = (p) => {
    const approved = p.approved || today;
    const y = new Date(`${approved}T00:00:00Z`); y.setUTCFullYear(y.getUTCFullYear() + 1);
    set(p.id, { status: "approved", approved, nextReview: p.nextReview || y.toISOString().slice(0, 10) });
  };

  return (
    <>
      <PageHead title={t("Policies", "السياسات")} sub={t("Each policy, who owns it, when it was approved and when it is due for review. Overdue reviews come first and show on the Overview.", "كل سياسة، منو المسؤول منها، اتعتمدت متين، ومراجعتها الجاية متين. المتأخرة بتطلع أول وبتظهر في النظرة العامة.")} />

      <form onSubmit={add} className="mb-4 flex flex-wrap items-end gap-3">
        <label className="min-w-52 flex-1 text-xs text-slate-400">{t("New policy", "سياسة جديدة")}
          <input className={cx(field, "mt-1")} maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("e.g. Password policy", "مثال: سياسة كلمات المرور")} />
        </label>
        <Btn primary icon={Plus} disabled={!title.trim()}>{t("Add policy", "إضافة سياسة")}</Btn>
      </form>

      <Card className="divide-y divide-slate-800">
        {rows.length === 0 && <p className="p-8 text-center text-sm text-slate-400">{t("No policies yet. Start with your information security policy.", "ما في سياسات لسه. ابدأ بسياسة أمن المعلومات.")}</p>}
        {rows.map(({ p, v }) => (
          <div key={p.id} id={p.id}>
            <button aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)} className="flex min-h-14 w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-start hover:bg-slate-800/40">
              <Ref>{p.id}</Ref>
              <span className="min-w-40 flex-1 text-sm">{p.title}
                {(p.owner || p.nextReview) && <span className="mt-0.5 block text-xs text-slate-400">{[p.owner, p.status === "approved" && p.nextReview && t(`review by ${p.nextReview}`, `المراجعة قبل \u2066${p.nextReview}\u2069`)].filter(Boolean).join(" · ")}</span>}
              </span>
              {reviewTag[v.review]}
            </button>
            {open === p.id && (
              <div className="grid gap-4 bg-slate-950/40 px-4 py-4 text-xs text-slate-400 sm:grid-cols-2">
                <label className="sm:col-span-2">{t("Title", "العنوان")}
                  <input className={cx(field, "mt-1")} maxLength={200} value={p.title} onChange={(x) => set(p.id, { title: x.target.value })} />
                </label>
                <label>{t("Owner", "المسؤول")}
                  <input className={cx(field, "mt-1")} maxLength={120} value={p.owner} onChange={(x) => set(p.id, { owner: x.target.value })} />
                </label>
                <div className="flex flex-wrap items-end gap-3">
                  {p.status === "draft"
                    ? <Btn primary onClick={() => approve(p)}>{t("Mark as approved", "اعتمدها")}</Btn>
                    : <Btn onClick={() => set(p.id, { status: "draft" })}>{t("Back to draft", "رجّعها مسودة")}</Btn>}
                </div>
                {p.status === "approved" && <>
                  <label>{t("Approved on", "تاريخ الاعتماد")}
                    <input type="date" className={cx(field, "mt-1 block")} value={p.approved} onChange={(x) => set(p.id, { approved: x.target.value })} />
                    {v.noApprovalDate && <span className="mt-1 block text-amber-300">{t("Add the date it was approved.", "ضيف تاريخ الاعتماد.")}</span>}
                  </label>
                  <label>{t("Next review by", "المراجعة الجاية قبل")}
                    <input type="date" className={cx(field, "mt-1 block")} value={p.nextReview} onChange={(x) => set(p.id, { nextReview: x.target.value })} />
                    {v.review === "overdue" && <span className="mt-1 block text-rose-300">{t("The review date has passed. Review it, then set the next date.", "تاريخ المراجعة فات. راجعها وحدد التاريخ الجاي.")}</span>}
                    {v.review === "missing" && <span className="mt-1 block text-amber-300">{t("Set a review date, usually a year after approval.", "حدد تاريخ مراجعة، عادةً بعد سنة من الاعتماد.")}</span>}
                  </label>
                </>}
                <label className="sm:col-span-2">{t("Notes", "ملاحظات")}
                  <textarea rows={3} className={cx(field, "mt-1")} maxLength={2000} value={p.notes} onChange={(x) => set(p.id, { notes: x.target.value })} />
                </label>
                <div className="sm:col-span-2"><Btn icon={Trash2} onClick={() => remove(p)}>{t("Delete policy", "حذف السياسة")}</Btn></div>
              </div>
            )}
          </div>
        ))}
      </Card>
    </>
  );
}
