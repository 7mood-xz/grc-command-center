import { ChevronLeft, ChevronRight } from "lucide-react";
import { FRAMEWORKS } from "../data/frameworks.js";
import { attention, localToday, riskView, summarise } from "../lib/grc.js";
import { Card, PageHead, Ref, StackBar, Tag } from "../ui.jsx";

export default function Overview({ state, t, go }) {
  const today = localToday();
  const a = attention(state, today);
  const Arrow = t(ChevronRight, ChevronLeft); // points toward the reading direction

  const sections = [
    { key: "risksAboveAppetite", page: "risks", title: t("Risks above appetite", "مخاطر فوق الشهية"),
      why: t(`Residual score higher than your appetite of ${state.appetite}. Reduce them or decide to accept them.`, `الدرجة المتبقية أعلى من شهيتك (${state.appetite}). خفّضها أو قرّر قبولها.`),
      tag: (r) => <Tag tone="gap">{riskView(r, today, state.appetite).residual}</Tag> },
    { key: "acceptanceDue", page: "risks", title: t("Accepted risks to review", "مخاطر مقبولة تحتاج مراجعة"),
      why: t("Acceptance has ended, ends within 30 days, or has no end date.", "القبول انتهى، أو ينتهي خلال 30 يومًا، أو بدون تاريخ انتهاء."),
      tag: (r) => !r.acceptedUntil ? <Tag tone="partial">{t("No end date", "بدون تاريخ")}</Tag>
        : <Tag tone={r.acceptedUntil < today ? "gap" : "partial"}><span dir="ltr">{r.acceptedUntil}</span></Tag> },
    { key: "overdueFindings", page: "findings", title: t("Overdue findings", "ملاحظات متأخرة"),
      why: t("Still open after the fix due date.", "ما زالت مفتوحة بعد موعد الإصلاح."),
      tag: (f) => <Tag tone="gap"><span dir="ltr">{f.due}</span></Tag> },
    { key: "policiesDue", page: "policies", title: t("Policies to review", "سياسات تحتاج مراجعة"),
      why: t("Approved policies past their review date, or with no review date.", "سياسات معتمدة فات تاريخ مراجعتها، أو ما ليها تاريخ مراجعة."),
      tag: (p) => p.nextReview ? <Tag tone="gap"><span dir="ltr">{p.nextReview}</span></Tag> : <Tag tone="partial">{t("No date", "بدون تاريخ")}</Tag> },
    { key: "expiredEvidence", page: "evidence", title: t("Expired evidence", "أدلة منتهية"),
      why: t("Renew it: a control whose evidence has all expired counts as in progress.", "جدّدها: الضابط الذي انتهت كل أدلته يُحسب قيد التنفيذ."),
      tag: (e) => <Tag tone="gap"><span dir="ltr">{e.expires}</span></Tag> },
  ];

  return (
    <>
      <PageHead title={t("Overview", "نظرة عامة")} sub={a.total
        ? t(`${a.total} item(s) need attention today. Tap one to open it.`, `${a.total} عنصر يحتاج انتباهك اليوم. اضغط أي عنصر لفتحه.`)
        : t("Nothing needs attention today.", "لا شيء يحتاج انتباهك اليوم.")} />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {FRAMEWORKS.map((f) => {
          const s = summarise(state, f, today);
          return (
            <button key={f.id} onClick={() => go("frameworks")} className="rounded-xl border border-slate-800 bg-slate-900 p-3 text-start shadow-sm shadow-black/30 hover:border-slate-600">
              <span dir="ltr" className="block truncate text-xs text-slate-400">{f.name}</span>
              <span dir="ltr" className="my-1 block text-xl font-semibold tabular-nums">{s.pct}%</span>
              <StackBar s={s} label={t(`${s.met} met, ${s.partial} partial, ${s.gap} gaps`, `${s.met} مستوفى، ${s.partial} جزئي، ${s.gap} فجوة`)} />
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {sections.map(({ key, page, title, why, tag }) => {
          const list = a[key];
          return (
            <Card key={key} className="min-w-0">
              <div className="flex items-baseline justify-between gap-3 border-b border-slate-800 px-4 py-3">
                <h2 className="font-semibold">{title}</h2>
                <span className={list.length ? "text-lg font-semibold tabular-nums text-rose-300" : "text-lg font-semibold tabular-nums text-emerald-300"}>{list.length}</span>
              </div>
              {list.length === 0 ? <p className="px-4 py-4 text-sm text-slate-400">{t("All clear.", "لا شيء هنا.")}</p> : (
                <>
                  <p className="px-4 pt-3 text-xs text-slate-400">{why}</p>
                  <ul className="divide-y divide-slate-800">
                    {list.map((x) => (
                      <li key={x.id}>
                        <button onClick={() => go(page, x.id)} className="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-start hover:bg-slate-800/40">
                          <Ref>{x.id}</Ref><span dir="auto" className="min-w-0 flex-1 truncate text-start text-sm">{x.title}</span>{tag(x)}<Arrow size={16} aria-hidden className="text-slate-500" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}
