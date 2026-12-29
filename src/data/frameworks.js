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
# 1-1 Strategy | 1-1 الاستراتيجية
1-1-1 | A written security strategy, approved by top management | استراتيجية أمن مكتوبة ومعتمدة من الإدارة العليا
1-1-2 | An action plan that carries out the strategy | خطة عمل لتنفيذ الاستراتيجية
1-1-3 | Strategy reviewed on a schedule | مراجعة الاستراتيجية بشكل دوري
# 1-2 Security department | 1-2 إدارة الأمن السيبراني
1-2-1 | A security department separate from IT | إدارة أمن سيبراني مستقلة عن تقنية المعلومات
1-2-2 | Run by qualified, full-time Saudi staff | يديرها موظفون سعوديون مؤهلون بدوام كامل
1-2-3 | A supervisory committee that follows up on security | لجنة إشرافية تتابع الأمن السيبراني
# 1-3 Policies and procedures | 1-3 السياسات والإجراءات
1-3-1 | Policies written, approved and shared with staff | سياسات مكتوبة ومعتمدة ومنشورة للموظفين
1-3-2 | Policies actually applied | تطبيق السياسات فعلياً
1-3-3 | Technical standards behind the policies (firewalls, databases...) | معايير تقنية تدعم السياسات (جدار ناري، قواعد بيانات...)
1-3-4 | Policies reviewed on a schedule | مراجعة السياسات بشكل دوري
# 1-4 Roles and responsibilities | 1-4 الأدوار والمسؤوليات
1-4-1 | Security roles defined and given to named people | أدوار أمنية محددة ومسندة لأشخاص بالاسم
1-4-2 | Roles reviewed on a schedule | مراجعة الأدوار بشكل دوري
# 1-5 Risk management | 1-5 إدارة المخاطر
1-5-1 | An approved way of assessing security risks | طريقة معتمدة لتقييم المخاطر
1-5-2 | Risk assessments actually done | تنفيذ تقييم المخاطر فعلياً
1-5-3 | Assess risk at set moments: new projects, big changes, new suppliers, new services | تقييم المخاطر في أوقات محددة: مشاريع جديدة، تغييرات كبيرة، موردين جدد، خدمات جديدة
1-5-4 | Risk method reviewed on a schedule | مراجعة طريقة إدارة المخاطر بشكل دوري
# 1-6 Security in IT projects | 1-6 الأمن في مشاريع التقنية
1-6-1 | Security built into project and change management | الأمن جزء من إدارة المشاريع والتغييرات
1-6-2 | Projects: check weaknesses and settings before going live | المشاريع: فحص الثغرات والإعدادات قبل التشغيل
1-6-3 | Software: secure coding, licensed libraries, testing, safe integration | البرمجيات: برمجة آمنة، مكتبات مرخّصة، اختبار، تكامل آمن
1-6-4 | Project security rules reviewed on a schedule | مراجعة متطلبات أمن المشاريع بشكل دوري
# 1-7 Compliance | 1-7 الالتزام
1-7-1 | Know and follow the security laws and commitments that apply | معرفة الأنظمة والالتزامات الأمنية المنطبقة والالتزام بها
# 1-8 Review and audit | 1-8 المراجعة والتدقيق
1-8-1 | The security team reviews controls on a schedule | فريق الأمن يراجع الضوابط بشكل دوري
1-8-2 | Someone independent audits the controls | جهة مستقلة تدقق الضوابط
1-8-3 | Audit results written down and shown to management | نتائج التدقيق موثقة ومعروضة على الإدارة
# 1-9 People (HR) security | 1-9 أمن الموارد البشرية
1-9-1 | Security rules for staff written and approved | متطلبات أمن الموظفين مكتوبة ومعتمدة
1-9-2 | Staff security rules applied | تطبيق متطلبات أمن الموظفين
1-9-3 | Before hiring: confidentiality clause, screening for key jobs | قبل التوظيف: بند سرية، وفحص لشاغلي الوظائف الحساسة
1-9-4 | While employed: awareness and following the policies | أثناء العمل: توعية والتزام بالسياسات
1-9-5 | When someone leaves: their access is removed | عند ترك العمل: سحب الصلاحيات
1-9-6 | Staff security rules reviewed on a schedule | مراجعة متطلبات أمن الموظفين بشكل دوري
# 1-10 Awareness and training | 1-10 التوعية والتدريب
1-10-1 | An approved awareness programme | برنامج توعية معتمد
1-10-2 | The programme actually runs | تنفيذ برنامج التوعية فعلياً
1-10-3 | Topics: email and phishing, phones and USB, browsing, social media | المواضيع: البريد والتصيّد، الجوالات والوسائط، التصفح، وسائل التواصل
1-10-4 | Extra training for security staff, developers and managers | تدريب متخصص لفريق الأمن والمطورين والقياديين
1-10-5 | Programme reviewed on a schedule | مراجعة برنامج التوعية بشكل دوري
# 2-1 Asset management | 2-1 إدارة الأصول
2-1-1 | Rules for managing IT assets written and approved | متطلبات إدارة الأصول مكتوبة ومعتمدة
2-1-2 | Asset rules applied | تطبيق متطلبات إدارة الأصول
2-1-3 | An acceptable use policy written and shared | سياسة الاستخدام المقبول مكتوبة ومنشورة
2-1-4 | Acceptable use policy applied | تطبيق سياسة الاستخدام المقبول
2-1-5 | Assets classified and labelled | تصنيف الأصول وترميزها
2-1-6 | Asset rules reviewed on a schedule | مراجعة متطلبات إدارة الأصول بشكل دوري
# 2-2 Identity and access | 2-2 إدارة الهويات والصلاحيات
2-2-1 | Access rules written and approved | متطلبات الهويات والصلاحيات مكتوبة ومعتمدة
2-2-2 | Access rules applied | تطبيق متطلبات الهويات والصلاحيات
2-2-3 | Must include: passwords, multi-factor login, least privilege, admin accounts, access reviews | يجب أن تشمل: كلمات المرور، التحقق المتعدد، أقل صلاحية، حسابات المدراء، مراجعة الصلاحيات
2-2-4 | Access rules reviewed on a schedule | مراجعة متطلبات الهويات والصلاحيات بشكل دوري
# 2-3 Systems and devices | 2-3 حماية الأنظمة وأجهزة المعالجة
2-3-1 | Rules for protecting systems written and approved | متطلبات حماية الأنظمة مكتوبة ومعتمدة
2-3-2 | System protection rules applied | تطبيق متطلبات حماية الأنظمة
2-3-3 | Must include: anti-malware, USB limits, patching, one time source | يجب أن تشمل: مكافحة البرمجيات الضارة، تقييد الوسائط، التحديثات، توحيد الوقت
2-3-4 | System protection rules reviewed on a schedule | مراجعة متطلبات حماية الأنظمة بشكل دوري
# 2-4 Email | 2-4 حماية البريد الإلكتروني
2-4-1 | Email security rules written and approved | متطلبات أمن البريد مكتوبة ومعتمدة
2-4-2 | Email security rules applied | تطبيق متطلبات أمن البريد
2-4-3 | Must include: phishing and spam filter, multi-factor for webmail, archiving, advanced threats, SPF/DKIM/DMARC | يجب أن تشمل: فلترة التصيّد والمزعج، تحقق متعدد للبريد عن بعد، الأرشفة، التهديدات المتقدمة، SPF/DKIM/DMARC
2-4-4 | Email rules reviewed on a schedule | مراجعة متطلبات أمن البريد بشكل دوري
# 2-5 Network | 2-5 أمن الشبكات
2-5-1 | Network security rules written and approved | متطلبات أمن الشبكات مكتوبة ومعتمدة
2-5-2 | Network security rules applied | تطبيق متطلبات أمن الشبكات
2-5-3 | Must include: segmentation and firewalls, test kept apart from live, safe internet, Wi-Fi, ports, IPS, DNS, DDoS | يجب أن تشمل: تقسيم الشبكة والجدار الناري، فصل الاختبار عن التشغيل، إنترنت آمن، الواي فاي، المنافذ، منع التسلل، DNS، هجمات الحرمان
2-5-4 | Network rules reviewed on a schedule | مراجعة متطلبات أمن الشبكات بشكل دوري
# 2-6 Mobile devices | 2-6 أمن الأجهزة المحمولة
2-6-1 | Rules for work and personal (BYOD) devices written and approved | متطلبات الأجهزة المحمولة والشخصية مكتوبة ومعتمدة
2-6-2 | Mobile device rules applied | تطبيق متطلبات الأجهزة المحمولة
2-6-3 | Must include: keep work data separate and encrypted, limited use, wipe when lost or on leaving, awareness | يجب أن تشمل: فصل بيانات العمل وتشفيرها، استخدام محدود، المسح عند الفقد أو ترك العمل، التوعية
2-6-4 | Mobile rules reviewed on a schedule | مراجعة متطلبات الأجهزة المحمولة بشكل دوري
# 2-7 Data protection | 2-7 حماية البيانات والمعلومات
2-7-1 | Data protection rules written and approved, in line with the law | متطلبات حماية البيانات مكتوبة ومعتمدة حسب الأنظمة
2-7-2 | Data protected according to its classification | حماية البيانات حسب تصنيفها
2-7-3 | Data protection reviewed on a schedule | مراجعة حماية البيانات بشكل دوري
# 2-8 Cryptography | 2-8 التشفير
2-8-1 | Encryption rules written and approved | متطلبات التشفير مكتوبة ومعتمدة
2-8-2 | Encryption rules applied | تطبيق متطلبات التشفير
2-8-3 | Must follow the national standard: approved algorithms, key management, data encrypted when sent and stored | يجب أن تتبع المعيار الوطني: خوارزميات معتمدة، إدارة المفاتيح، تشفير البيانات أثناء النقل والتخزين
2-8-4 | Encryption rules reviewed on a schedule | مراجعة متطلبات التشفير بشكل دوري
# 2-9 Backup and recovery | 2-9 النسخ الاحتياطي والاستعادة
2-9-1 | Backup rules written and approved | متطلبات النسخ الاحتياطي مكتوبة ومعتمدة
2-9-2 | Backup rules applied | تطبيق متطلبات النسخ الاحتياطي
2-9-3 | Must include: back up critical systems, recover fast, test restores regularly | يجب أن تشمل: نسخ الأنظمة المهمة، استعادة سريعة، اختبار الاستعادة دورياً
2-9-4 | Backup rules reviewed on a schedule | مراجعة متطلبات النسخ الاحتياطي بشكل دوري
# 2-10 Vulnerabilities | 2-10 إدارة الثغرات
2-10-1 | Rules for handling weaknesses written and approved | متطلبات إدارة الثغرات مكتوبة ومعتمدة
2-10-2 | Vulnerability rules applied | تطبيق متطلبات إدارة الثغرات
2-10-3 | Must include: regular scans, rank by severity, fix by risk, test patches first, trusted alert sources | يجب أن تشمل: فحص دوري، تصنيف الخطورة، المعالجة حسب الخطر، اختبار التحديثات أولاً، مصادر تنبيه موثوقة
2-10-4 | Vulnerability rules reviewed on a schedule | مراجعة متطلبات إدارة الثغرات بشكل دوري
# 2-11 Penetration testing | 2-11 اختبار الاختراق
2-11-1 | Penetration testing rules written and approved | متطلبات اختبار الاختراق مكتوبة ومعتمدة
2-11-2 | Penetration tests done | تنفيذ اختبار الاختراق
2-11-3 | Must include: every internet-facing service, tested regularly | يجب أن يشمل: كل الخدمات المتاحة على الإنترنت، وبشكل دوري
2-11-4 | Testing rules reviewed on a schedule | مراجعة متطلبات اختبار الاختراق بشكل دوري
# 2-12 Logs and monitoring | 2-12 السجلات والمراقبة
2-12-1 | Logging and monitoring rules written and approved | متطلبات السجلات والمراقبة مكتوبة ومعتمدة
2-12-2 | Logging and monitoring applied | تطبيق متطلبات السجلات والمراقبة
2-12-3 | Must include: logs on critical systems and admin or remote access, SIEM, watching all the time, keep logs 12 months or more | يجب أن تشمل: سجلات للأنظمة المهمة ولدخول المدراء وعن بعد، نظام SIEM، مراقبة مستمرة، الاحتفاظ 12 شهراً على الأقل
2-12-4 | Logging rules reviewed on a schedule | مراجعة متطلبات السجلات بشكل دوري
# 2-13 Incidents and threats | 2-13 الحوادث والتهديدات
2-13-1 | Incident rules written and approved | متطلبات إدارة الحوادث مكتوبة ومعتمدة
2-13-2 | Incident rules applied | تطبيق متطلبات إدارة الحوادث
2-13-3 | Must include: response plan, sorting by severity, reporting and sharing with NCA, threat intelligence | يجب أن تشمل: خطة استجابة، تصنيف الحوادث، الإبلاغ والمشاركة مع الهيئة، معلومات التهديدات
2-13-4 | Incident rules reviewed on a schedule | مراجعة متطلبات إدارة الحوادث بشكل دوري
# 2-14 Physical security | 2-14 الأمن المادي
2-14-1 | Physical security rules written and approved | متطلبات الأمن المادي مكتوبة ومعتمدة
2-14-2 | Physical security rules applied | تطبيق متطلبات الأمن المادي
2-14-3 | Must include: only approved people in key rooms, entry logs and CCTV, protect those logs, safe disposal, devices on and off site | يجب أن تشمل: دخول المصرح لهم فقط للأماكن الحساسة، سجلات الدخول والكاميرات وحمايتها، إتلاف آمن، حماية الأجهزة داخل وخارج المقر
2-14-4 | Physical rules reviewed on a schedule | مراجعة متطلبات الأمن المادي بشكل دوري
# 2-15 Web applications | 2-15 حماية تطبيقات الويب
2-15-1 | Rules for public web apps written and approved | متطلبات حماية تطبيقات الويب مكتوبة ومعتمدة
2-15-2 | Web app rules applied | تطبيق متطلبات حماية تطبيقات الويب
2-15-3 | Must include: web firewall (WAF), layered design, HTTPS, user rules, login strength by impact | يجب أن تشمل: جدار حماية التطبيقات، بنية متعددة الطبقات، HTTPS، سياسة للمستخدمين، قوة الدخول حسب الأثر
2-15-4 | Web app rules reviewed on a schedule | مراجعة متطلبات تطبيقات الويب بشكل دوري
# 3-1 Business continuity | 3-1 استمرارية الأعمال
3-1-1 | Security rules for business continuity written and approved | متطلبات الأمن في استمرارية الأعمال مكتوبة ومعتمدة
3-1-2 | Continuity rules applied | تطبيق متطلبات استمرارية الأعمال
3-1-3 | Must include: security keeps running, plans for incidents that stop the business, disaster recovery | يجب أن تشمل: استمرار أنظمة الأمن، خطط للحوادث المؤثرة على الأعمال، التعافي من الكوارث
3-1-4 | Continuity rules reviewed on a schedule | مراجعة متطلبات استمرارية الأعمال بشكل دوري
# 4-1 Third parties | 4-1 الأطراف الخارجية
4-1-1 | Security rules for suppliers written and approved | متطلبات أمن الأطراف الخارجية مكتوبة ومعتمدة
4-1-2 | Contracts: confidentiality and safe deletion at the end, incident contact, follow our rules | العقود: السرية والحذف الآمن عند الانتهاء، التواصل عند الحوادث، الالتزام بمتطلباتنا
4-1-3 | Outsourced IT or security: assess risk first; remote monitoring centres inside Saudi Arabia | الإسناد الخارجي: تقييم المخاطر أولاً، ومراكز المراقبة عن بعد داخل المملكة
4-1-4 | Supplier rules reviewed on a schedule | مراجعة متطلبات الأطراف الخارجية بشكل دوري
# 4-2 Cloud and hosting | 4-2 الحوسبة السحابية والاستضافة
4-2-1 | Cloud and hosting rules written and approved | متطلبات الحوسبة السحابية مكتوبة ومعتمدة
4-2-2 | Cloud and hosting rules applied | تطبيق متطلبات الحوسبة السحابية
4-2-3 | Must include: provider protects data by its classification and hands it back usable; our setup kept apart from others | يجب أن تشمل: المزود يحمي البيانات حسب تصنيفها ويعيدها بصيغة قابلة للاستخدام، وفصل بيئتنا عن غيرنا
4-2-4 | Cloud rules reviewed on a schedule | مراجعة متطلبات الحوسبة السحابية بشكل دوري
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
  { id: "ecc", name: "NCA ECC-2:2024", level: { en: "controls", ar: "ضوابط" }, reqs: ECC },
  { id: "sama", name: "SAMA CSF 1.0", level: { en: "subdomains", ar: "مكوّنات فرعية" }, targetMaturity: 3, reqs: SAMA },
  { id: "iso", name: "ISO/IEC 27001:2022 Annex A", level: { en: "controls", ar: "ضوابط" }, reqs: ISO },
  { id: "nist", name: "NIST CSF 2.0", level: { en: "categories", ar: "فئات" }, reqs: NIST },
  { id: "pdpl", name: "Saudi PDPL", level: { en: "articles", ar: "مواد" }, reqs: PDPL },
];
