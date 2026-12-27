// Requirement lists: official reference numbers with short labels written for this project.
// The official texts are copyrighted by their publishers and are NOT reproduced here.
// Each line: ref | English label | Arabic label. Lines starting with # open a group.
const parse = (raw) => {
  let group = null;
  return raw.trim().split("\n").map((l) => l.trim()).filter(Boolean).flatMap((line) => {
    if (line.startsWith("#")) {
      const [en, ar] = line.slice(1).split("|").map((s) => s.trim());
      group = { en, ar };
      return [];
    }
    const [ref, en, ar] = line.split("|").map((s) => s.trim());
    return [{ ref, en, ar, group }];
  });
};

const ECC = parse(`
# Governance | الحوكمة
1-1 | Security strategy | استراتيجية الأمن السيبراني
1-2 | Security function and its independence | إدارة الأمن السيبراني واستقلاليتها
1-3 | Policies and procedures | السياسات والإجراءات
1-4 | Roles and responsibilities | الأدوار والمسؤوليات
1-5 | Risk management | إدارة المخاطر
1-6 | Security in projects and change | الأمن في المشاريع والتغييرات
1-7 | Laws, regulations and standards | الالتزام بالأنظمة والمعايير
1-8 | Periodic review and audit | المراجعة والتدقيق الدوري
1-9 | Personnel security | أمن الموارد البشرية
1-10 | Awareness and training | التوعية والتدريب
# Defence | التعزيز
2-1 | Asset management | إدارة الأصول
2-2 | Identity and access | إدارة الهويات والصلاحيات
2-3 | Protection of systems and facilities | حماية الأنظمة وأجهزة المعالجة
2-4 | Email protection | حماية البريد الإلكتروني
2-5 | Network security | أمن الشبكات
2-6 | Mobile devices | أمن الأجهزة المحمولة
2-7 | Data protection | حماية البيانات والمعلومات
2-8 | Cryptography | التشفير
2-9 | Backup and recovery | النسخ الاحتياطي والاستعادة
2-10 | Vulnerability management | إدارة الثغرات
2-11 | Penetration testing | اختبار الاختراق
2-12 | Logging and monitoring | السجلات والمراقبة
2-13 | Incidents and threats | الحوادث والتهديدات
2-14 | Physical security | الأمن المادي
2-15 | Web application security | حماية تطبيقات الويب
# Resilience | الصمود
3-1 | Resilience within business continuity | صمود الأمن السيبراني ضمن استمرارية الأعمال
# Third parties and cloud | الأطراف الخارجية والحوسبة السحابية
4-1 | Third-party security | أمن الأطراف الخارجية
4-2 | Cloud and hosting security | أمن الحوسبة السحابية والاستضافة
`);

const SAMA = parse(`
# Leadership and governance | القيادة والحوكمة
3.1.1 | Governance structure | هيكل الحوكمة
3.1.2 | Strategy | الاستراتيجية
3.1.3 | Policy | السياسة
3.1.4 | Roles and responsibilities | الأدوار والمسؤوليات
3.1.5 | Security in project management | الأمن في إدارة المشاريع
3.1.6 | Awareness | التوعية
3.1.7 | Training | التدريب
# Risk management and compliance | إدارة المخاطر والالتزام
3.2.1 | Risk management process | عملية إدارة المخاطر
3.2.2 | Regulatory compliance | الالتزام التنظيمي
3.2.3 | Compliance with industry standards | الالتزام بالمعايير الدولية والمحلية
3.2.4 | Security reviews | المراجعات الأمنية
3.2.5 | Security audits | التدقيق الأمني
# Operations and technology | العمليات والتقنية
3.3.1 | Human resources | الموارد البشرية
3.3.2 | Physical security | الأمن المادي
3.3.3 | Asset management | إدارة الأصول
3.3.4 | Security architecture | البنية الأمنية
3.3.5 | Identity and access | إدارة الهويات والصلاحيات
3.3.6 | Application security | أمن التطبيقات
3.3.7 | Change management | إدارة التغيير
3.3.8 | Infrastructure security | أمن البنية التحتية
3.3.9 | Cryptography | التشفير
3.3.10 | Personal devices at work | استخدام الأجهزة الشخصية
3.3.11 | Secure disposal | الإتلاف الآمن
3.3.12 | Payment systems | أنظمة المدفوعات
3.3.13 | Electronic banking | الخدمات المصرفية الإلكترونية
3.3.14 | Event management | إدارة الأحداث الأمنية
3.3.15 | Incident management | إدارة الحوادث
3.3.16 | Threat management | إدارة التهديدات
3.3.17 | Vulnerability management | إدارة الثغرات
# Third parties | الأطراف الخارجية
3.4.1 | Contracts and vendors | العقود والموردون
3.4.2 | Outsourcing | الإسناد الخارجي
3.4.3 | Cloud computing | الحوسبة السحابية
`);

const ISO = parse(`
# Organisational | تنظيمية
5.1 | Security policies | سياسات أمن المعلومات
5.2 | Security roles | أدوار أمن المعلومات
5.3 | Separating conflicting duties | الفصل بين المهام المتعارضة
5.4 | Management duties | مسؤوليات الإدارة
5.5 | Contacts with authorities | التواصل مع الجهات الرسمية
5.6 | Contacts with specialist groups | التواصل مع المجموعات المتخصصة
5.7 | Threat intelligence | استخبارات التهديدات
5.8 | Security in projects | الأمن في إدارة المشاريع
5.9 | Asset inventory | جرد الأصول
5.10 | Acceptable use | الاستخدام المقبول
5.11 | Returning assets | إعادة الأصول
5.12 | Classifying information | تصنيف المعلومات
5.13 | Labelling information | وسم المعلومات
5.14 | Transferring information | نقل المعلومات
5.15 | Access control rules | قواعد التحكم بالوصول
5.16 | Identity lifecycle | دورة حياة الهويات
5.17 | Authentication secrets | معلومات المصادقة
5.18 | Granting and reviewing access | منح الصلاحيات ومراجعتها
5.19 | Supplier security | أمن الموردين
5.20 | Security in supplier contracts | الأمن في عقود الموردين
5.21 | ICT supply chain | سلسلة توريد التقنية
5.22 | Monitoring supplier services | متابعة خدمات الموردين
5.23 | Using cloud services | استخدام الخدمات السحابية
5.24 | Preparing for incidents | التحضير للحوادث
5.25 | Triage of security events | تقييم الأحداث الأمنية
5.26 | Responding to incidents | الاستجابة للحوادث
5.27 | Learning from incidents | التعلم من الحوادث
5.28 | Collecting evidence | جمع الأدلة
5.29 | Security during disruption | الأمن أثناء الاضطرابات
5.30 | ICT continuity readiness | جاهزية التقنية للاستمرارية
5.31 | Legal and contractual duties | المتطلبات النظامية والتعاقدية
5.32 | Intellectual property | الملكية الفكرية
5.33 | Protecting records | حماية السجلات
5.34 | Privacy and personal data | الخصوصية والبيانات الشخصية
5.35 | Independent security review | المراجعة المستقلة
5.36 | Checking policy compliance | التحقق من الالتزام بالسياسات
5.37 | Written operating procedures | إجراءات التشغيل الموثقة
# People | بشرية
6.1 | Background checks | التحقق من الخلفية
6.2 | Employment terms | شروط التوظيف
6.3 | Awareness and training | التوعية والتدريب
6.4 | Disciplinary process | الإجراءات التأديبية
6.5 | Leaving or changing role | إنهاء الخدمة أو تغيير الدور
6.6 | Confidentiality agreements | اتفاقيات السرية
6.7 | Remote work | العمل عن بعد
6.8 | Reporting events | الإبلاغ عن الأحداث
# Physical | مادية
7.1 | Physical perimeters | الحدود المادية
7.2 | Entry control | التحكم بالدخول
7.3 | Securing offices and rooms | تأمين المكاتب والغرف
7.4 | Physical monitoring | المراقبة المادية
7.5 | Environmental threats | التهديدات البيئية
7.6 | Work in secure areas | العمل في المناطق الآمنة
7.7 | Clear desk and screen | المكتب والشاشة النظيفة
7.8 | Placing equipment safely | وضع المعدات بأمان
7.9 | Assets off site | الأصول خارج الموقع
7.10 | Storage media | وسائط التخزين
7.11 | Power and utilities | المرافق المساندة
7.12 | Cabling | أمن الكابلات
7.13 | Equipment maintenance | صيانة المعدات
7.14 | Disposal or reuse of equipment | التخلص من المعدات أو إعادة استخدامها
# Technological | تقنية
8.1 | User devices | أجهزة المستخدمين
8.2 | Privileged access | الصلاحيات المميزة
8.3 | Limiting access to information | تقييد الوصول للمعلومات
8.4 | Source code access | الوصول إلى الكود المصدري
8.5 | Secure sign-in | المصادقة الآمنة
8.6 | Capacity | إدارة السعة
8.7 | Malware protection | الحماية من البرمجيات الخبيثة
8.8 | Technical vulnerabilities | الثغرات التقنية
8.9 | Configuration | إدارة الإعدادات
8.10 | Deleting information | حذف المعلومات
8.11 | Data masking | إخفاء البيانات
8.12 | Preventing data leakage | منع تسرب البيانات
8.13 | Backups | النسخ الاحتياطي
8.14 | Redundancy | التكرار والبدائل
8.15 | Logs | السجلات
8.16 | Monitoring | المراقبة
8.17 | Clock synchronisation | مزامنة الوقت
8.18 | Privileged utilities | الأدوات ذات الصلاحيات العالية
8.19 | Installing software | تثبيت البرمجيات
8.20 | Network security | أمن الشبكات
8.21 | Network services | خدمات الشبكة
8.22 | Network segregation | عزل الشبكات
8.23 | Web filtering | ترشيح الويب
8.24 | Cryptography | التشفير
8.25 | Secure development lifecycle | دورة التطوير الآمن
8.26 | Application security requirements | متطلبات أمن التطبيقات
8.27 | Secure architecture | البنية الآمنة
8.28 | Secure coding | البرمجة الآمنة
8.29 | Security testing | الاختبارات الأمنية
8.30 | Outsourced development | التطوير الخارجي
8.31 | Separate environments | فصل البيئات
8.32 | Change management | إدارة التغيير
8.33 | Test data | بيانات الاختبار
8.34 | Protecting systems during audits | حماية الأنظمة أثناء التدقيق
`);

const NIST = parse(`
# Govern | الحوكمة
GV.OC | Organisational context | سياق المنشأة
GV.RM | Risk management strategy | استراتيجية إدارة المخاطر
GV.RR | Roles and authorities | الأدوار والصلاحيات
GV.PO | Policy | السياسة
GV.OV | Oversight | الإشراف
GV.SC | Supply chain risk | مخاطر سلسلة التوريد
# Identify | التحديد
ID.AM | Asset management | إدارة الأصول
ID.RA | Risk assessment | تقييم المخاطر
ID.IM | Improvement | التحسين
# Protect | الحماية
PR.AA | Identity and access | الهوية والوصول
PR.AT | Awareness and training | التوعية والتدريب
PR.DS | Data security | أمن البيانات
PR.PS | Platform security | أمن المنصات
PR.IR | Infrastructure resilience | صمود البنية التحتية
# Detect | الاكتشاف
DE.CM | Continuous monitoring | المراقبة المستمرة
DE.AE | Analysing adverse events | تحليل الأحداث الضارة
# Respond | الاستجابة
RS.MA | Managing incidents | إدارة الحوادث
RS.AN | Analysing incidents | تحليل الحوادث
RS.CO | Reporting and communication | الإبلاغ والتواصل
RS.MI | Mitigation | الاحتواء والمعالجة
# Recover | التعافي
RC.RP | Executing recovery | تنفيذ التعافي
RC.CO | Recovery communication | التواصل أثناء التعافي
`);

const PDPL = parse(`
# Rights and legal basis | الحقوق والأساس النظامي
Art. 4 | Data subject rights | حقوق صاحب البيانات
Art. 5 | Consent | الموافقة
Art. 6 | Processing without consent | المعالجة دون موافقة
Art. 21 | Answering data subject requests | الرد على طلبات أصحاب البيانات
# Collection and processing | الجمع والمعالجة
Art. 10 | Source and purpose of collection | مصدر الجمع وغرضه
Art. 11 | Purpose limits and minimisation | تقييد الغرض وتقليل البيانات
Art. 12 | Privacy policy | سياسة الخصوصية
Art. 13 | Notice at collection | الإشعار عند الجمع
Art. 14 | Accuracy | دقة البيانات
Art. 17 | Passing on corrections | إبلاغ الأطراف بالتصحيح
Art. 18 | Destruction | الإتلاف
# Sharing and protection | المشاركة والحماية
Art. 8 | Choosing and overseeing processors | اختيار جهات المعالجة ومتابعتها
Art. 15 | Disclosure | الإفصاح
Art. 19 | Security safeguards | الضمانات الأمنية
Art. 20 | Breach notification | الإشعار بالتسرب
Art. 22 | Impact assessment | تقييم الأثر
Art. 29 | Transfer outside the Kingdom | النقل خارج المملكة
Art. 30 | Data protection officer and cooperation | مسؤول حماية البيانات والتعاون مع الجهة المختصة
Art. 41 | Confidentiality | السرية
# Special cases | حالات خاصة
Art. 23 | Health data | البيانات الصحية
Art. 24 | Credit data | البيانات الائتمانية
Art. 25 | Direct marketing | التسويق المباشر
Art. 26 | Processing for marketing | المعالجة لأغراض التسويق
Art. 27 | Research and statistics | الأبحاث والإحصاء
Art. 28 | Copies of official IDs | نسخ الوثائق الرسمية
`);

export const FRAMEWORKS = [
  { id: "ecc", name: "NCA ECC-2:2024", level: { en: "subdomains", ar: "مكوّنات فرعية" }, reqs: ECC },
  { id: "sama", name: "SAMA CSF 1.0", level: { en: "subdomains", ar: "مكوّنات فرعية" }, targetMaturity: 3, reqs: SAMA },
  { id: "iso", name: "ISO/IEC 27001:2022 Annex A", level: { en: "controls", ar: "ضوابط" }, reqs: ISO },
  { id: "nist", name: "NIST CSF 2.0", level: { en: "categories", ar: "فئات" }, reqs: NIST },
  { id: "pdpl", name: "Saudi PDPL", level: { en: "articles", ar: "مواد" }, reqs: PDPL },
];
