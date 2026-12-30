# GRC Command Center · مركز قيادة GRC

A bilingual (Arabic and English) gap assessment tool for the Saudi market. Set the status of a control once and see the result across five frameworks.

أداة ثنائية اللغة لتقييم الفجوات. حدّد حالة الضابط مرة واحدة وشاهد أثرها على خمسة أطر.

![Gap assessment](docs/frameworks-en.png)

## What works today

- **Five frameworks**: NCA ECC-2:2024, SAMA CSF 1.0, ISO/IEC 27001:2022 Annex A, NIST CSF 2.0 and the Saudi Personal Data Protection Law (PDPL).
- **One control library**: 35 internal controls mapped to 200 requirements.
- **Strict scoring**: a requirement is met only when every control behind it is implemented. For SAMA it also needs maturity level 3.
- **Exclusions with a reason**, kept out of the score.
- **Risk register**: 5x5 likelihood and impact, inherent and residual score, treatment, owner, linked controls. An accepted risk needs an end date and is flagged once it expires.
- **Heat map and risk appetite**: inherent or residual 5x5 heat map; tap a cell to list its risks. Risks whose residual score is above the appetite you set are flagged.
- **Evidence register**: evidence linked to controls, with collection and expiry dates. When all evidence for an implemented control has expired, that control counts as in progress in every framework score until it is renewed.
- **Overview** (the start page): framework scores at a glance, and five lists of what needs attention today: risks above appetite, accepted risks to review, overdue findings, policies to review and expired evidence. Each item opens its record.
- **Printable gap report** (Frameworks → Printable report): a summary table per framework, every requirement not yet met with the controls behind it, and the exclusions with their reasons. Print it, or choose Save as PDF in the print window. Arabic or English, following the app language.
- **ISO 27001 Statement of Applicability** (Printable report → ISO Statement of Applicability): every Annex A control, whether it applies, the justification for each exclusion, and how far it is implemented. Printable like the gap report.
- **Sample company** (My data → Load sample company): a made-up company with controls, risks, evidence and findings, in Arabic or English, to see every page with data. Every record says it is fictional. If you already have data, it asks before replacing it.
- **CSV export** (My data): requirements, controls and risks as spreadsheets that open in Excel with Arabic intact. Cells that start with = + - @ are prefixed with ' so a spreadsheet never runs them as formulas.
- **Findings and remediation**: severity, owner, fix due date, affected controls. A finding can only be closed once evidence of the fix that has not expired is linked; overdue open findings are flagged. Risks, evidence, findings, vendors and policies sit together under **Registers**.
- **Vendors (third-party risk)**: for each supplier, what it can reach (nothing, internal systems, or personal data) and six yes/no safeguards (certificate, contract clauses, multi-factor login, encryption, 72-hour breach notice, tested continuity). The score is the share in place; an unanswered question counts as missing, and the more a vendor can reach, the fewer gaps it takes to reach high or critical. Riskiest vendors are listed first.

  ![Vendor register](docs/vendors-en.png)
- **Quick fix (الحل السريع)**: under each risk and finding, the first two or three plain steps for every linked control that is not in place yet, not started first, then in progress, and ties go to the control behind the highest-scoring risk. The steps are fixed text written for this app (every control has them in Arabic and English), so they work offline and never change by themselves.
- **Policies**: owner, draft or approved, approval date and next review date. Approving sets today and a review one year out; a review date that has passed, or an approved policy with no review date, is flagged and listed on the Overview.
- **Change history** (My data): every risk, piece of evidence, finding, vendor, policy, control, exclusion and the risk appetite logs who added, changed or deleted it, and when, with the fields that changed. Type your name once per device. Quick edits to the same record within 10 minutes merge into one entry; the newest 5,000 entries are kept in the backup.
- **Control picker**: on risks, findings and evidence, chosen controls sit at the top and a search box filters by ID or name in either language.
- **Backup and restore** as a JSON file.
- **Works offline and installs like an app**: after the first visit the whole app is saved on the device, so it opens with no internet. On iPhone: open the site in Safari, tap Share, then Add to Home Screen. On Android or desktop Chrome: open the menu and choose Install app. Each new version is picked up the next time you open it online.
- Arabic right-to-left and English, on phone and desktop.

There is no server, account or API key. Data stays in your browser, for one user on one device.

![Overview](docs/overview-en.png)

![Printed gap report in Arabic](docs/report-print-ar.png)

![Statement of Applicability in Arabic](docs/soa-ar.png)

![Risk register](docs/risk-register-en.png)

![A control whose evidence has expired](docs/evidence-control-en.png)

| | |
|---|---|
| ![ECC control by control, Arabic on a phone](docs/ecc-ar.png) | ![Quick fix under a risk](docs/quickfix-en.png) |
| ![Policies](docs/policies-en.png) | ![Change history](docs/history-en.png) |

## Limits to know

- ECC is assessed control by control (108 controls, numbered as in the NCA document, with our own short labels). SAMA is assessed by subdomain and NIST by category.
- Requirement labels are short summaries written for this project. The official texts are not included, so check them before a formal submission.
- The mappings between controls and frameworks are this project's own judgement, not an official crosswalk.

## Run it

```bash
npm install
npm run dev     # local development
npm test        # scoring, mapping and backup tests
npm run build   # static site in dist/
```

## Roadmap

See [ROADMAP.md](ROADMAP.md).

## Licence

[MIT](LICENSE). Framework names belong to their publishers. This project is not affiliated with them.
