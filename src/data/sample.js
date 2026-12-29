// A made-up company so people can see every screen with data in it. Dates are relative to today.
import { addDays, emptyState } from "../lib/grc.js";

const NOTE = "Fictional sample data. بيانات تجريبية وهمية.";

export function sampleState(today, lang = "en") {
  const w = (en, ar) => (lang === "ar" ? ar : en);
  const d = (n) => addDays(today, n);
  const ctl = (status, maturity, owner) => ({ status, maturity, owner, notes: "" });
  const risk = (id, title, l, i, rl, ri, treatment, owner, controls, acceptedUntil = "") =>
    ({ id, title, likelihood: l, impact: i, resLikelihood: rl, resImpact: ri, treatment, owner, controls, acceptedUntil, notes: NOTE });
  const ev = (id, title, controls, collected, expires, owner) => ({ id, title, controls, collected, expires, owner, location: "", notes: NOTE });
  return {
    ...emptyState(),
    controls: {
      "GOV-01": ctl("done", 3, w("CISO", "مدير أمن المعلومات")), "GOV-02": ctl("done", 3, w("CISO", "مدير أمن المعلومات")), "GOV-03": ctl("done", 3, w("CISO", "مدير أمن المعلومات")),
      "GOV-04": ctl("partial", 2, w("Risk manager", "مدير المخاطر")), "HR-01": ctl("done", 3, w("HR manager", "مدير الموارد البشرية")), "HR-02": ctl("partial", 2, w("HR manager", "مدير الموارد البشرية")),
      "AST-01": ctl("done", 3, w("IT manager", "مدير تقنية المعلومات")), "IAM-01": ctl("partial", 2, w("IT manager", "مدير تقنية المعلومات")), "END-01": ctl("done", 3, w("IT manager", "مدير تقنية المعلومات")),
      "NET-01": ctl("done", 3, w("Network lead", "مسؤول الشبكات")), "OPS-01": ctl("done", 3, w("IT manager", "مدير تقنية المعلومات")), "OPS-03": ctl("partial", 1, w("SOC lead", "مسؤول مركز العمليات الأمنية")),
      "INC-01": ctl("partial", 2, w("SOC lead", "مسؤول مركز العمليات الأمنية")), "BCM-01": ctl("none", 0, ""), "TPR-01": ctl("partial", 1, w("Procurement", "المشتريات")),
    },
    exclusions: { "iso:8.4": w("No in-house software development; all software is bought in.", "لا يوجد تطوير برمجيات داخلي؛ كل البرامج مشتراة.") },
    risks: [
      risk("RSK-001", w("Ransomware encrypts file servers", "برنامج فدية يشفّر خوادم الملفات"), 4, 5, 3, 4, "mitigate", w("IT manager", "مدير تقنية المعلومات"), ["OPS-01", "END-01"]),
      risk("RSK-002", w("Phishing leads to stolen staff passwords", "تصيّد يؤدي إلى سرقة كلمات مرور الموظفين"), 4, 4, 2, 4, "mitigate", w("IT manager", "مدير تقنية المعلومات"), ["IAM-01", "HR-02"]),
      risk("RSK-003", w("Main cloud provider outage", "انقطاع مزوّد السحابة الرئيسي"), 2, 4, 2, 4, "accept", w("CIO", "مدير تقنية المعلومات التنفيذي"), ["BCM-01"], d(20)),
      risk("RSK-004", w("Supplier leaks customer data", "مورّد يسرّب بيانات العملاء"), 3, 4, 3, 3, "transfer", w("Procurement", "المشتريات"), ["TPR-01"]),
    ],
    evidence: [
      ev("EVD-001", w("Firewall rule review report", "تقرير مراجعة قواعد الجدار الناري"), ["NET-01"], d(-380), d(-15), w("Network lead", "مسؤول الشبكات")),
      ev("EVD-002", w("Backup restore test", "اختبار استعادة النسخ الاحتياطي"), ["OPS-01"], d(-30), d(335), w("IT manager", "مدير تقنية المعلومات")),
      ev("EVD-003", w("Security policy approval minutes", "محضر اعتماد سياسة الأمن"), ["GOV-02"], d(-60), d(305), w("CISO", "مدير أمن المعلومات")),
    ],
    policies: [
      { id: "POL-001", title: w("Information security policy", "سياسة أمن المعلومات"), owner: w("CISO", "مدير أمن المعلومات"), status: "approved", approved: d(-400), nextReview: d(-35), notes: NOTE },
      { id: "POL-002", title: w("Acceptable use policy", "سياسة الاستخدام المقبول"), owner: w("HR", "الموارد البشرية"), status: "approved", approved: d(-200), nextReview: d(165), notes: NOTE },
      { id: "POL-003", title: w("Data retention policy", "سياسة الاحتفاظ بالبيانات"), owner: w("Legal", "الشؤون القانونية"), status: "draft", approved: "", nextReview: "", notes: NOTE },
    ],
    vendors: [
      { id: "VND-001", name: w("Example Cloud Hosting (fictional)", "شركة استضافة سحابية مثال (وهمية)"), service: w("Hosts the customer portal", "تستضيف بوابة العملاء"), owner: w("CIO", "مدير تقنية المعلومات التنفيذي"), access: "personal",
        answers: { certified: "yes", contract: "yes", mfa: "yes", encryption: "yes", breachNotice: "no", continuity: "" }, notes: NOTE },
      { id: "VND-002", name: w("Example Print Services (fictional)", "شركة طباعة مثال (وهمية)"), service: w("Printer servicing", "صيانة الطابعات"), owner: w("Procurement", "المشتريات"), access: "none",
        answers: { certified: "no", contract: "yes", mfa: "", encryption: "", breachNotice: "", continuity: "" }, notes: NOTE },
    ],
    findings: [
      { id: "FND-001", title: w("VPN accounts have no multi-factor login", "حسابات VPN بدون تحقق متعدد العوامل"), severity: "high", owner: w("IT manager", "مدير تقنية المعلومات"), due: d(-7), controls: ["IAM-01"], evidence: [], status: "open", closedOn: "", notes: NOTE },
      { id: "FND-002", title: w("No tested business continuity plan", "لا توجد خطة استمرارية أعمال مختبرة"), severity: "medium", owner: w("CIO", "مدير تقنية المعلومات التنفيذي"), due: d(45), controls: ["BCM-01"], evidence: [], status: "open", closedOn: "", notes: NOTE },
      { id: "FND-003", title: w("Backups were never test-restored", "لم تُختبر استعادة النسخ الاحتياطية أبدًا"), severity: "high", owner: w("IT manager", "مدير تقنية المعلومات"), due: d(-40), controls: ["OPS-01"], evidence: ["EVD-002"], status: "closed", closedOn: d(-30), notes: NOTE },
    ],
  };
}
