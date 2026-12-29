import { useEffect, useRef, useState } from "react";
import { BellRing, ClipboardList, Database, Library, ListChecks, ShieldCheck } from "lucide-react";
import { emptyState, parseBackup, recordChanges } from "./lib/grc.js";
import { cx } from "./ui.jsx";
import Frameworks from "./pages/Frameworks.jsx";
import Controls from "./pages/Controls.jsx";
import Data from "./pages/Data.jsx";
import Risks from "./pages/Risks.jsx";
import Evidence from "./pages/Evidence.jsx";
import Findings from "./pages/Findings.jsx";
import Vendors from "./pages/Vendors.jsx";
import Policies from "./pages/Policies.jsx";
import Overview from "./pages/Overview.jsx";
import Report from "./pages/Report.jsx";

const KEY = "grc-command-center";
const LANG = "grc-command-center:lang";
const NAME = "grc-command-center:name"; // who is using this browser, for the change history

function load() {
  let saved = null;
  try {
    saved = localStorage.getItem(KEY);
    return { state: saved ? parseBackup(saved) : emptyState(), problem: null };
  } catch {
    // Unreadable data is kept: saving stays off until the user restores or resets.
    return { state: emptyState(), problem: saved ? "unreadable" : "blocked" };
  }
}
const savedLang = () => { try { return localStorage.getItem(LANG) === "en" ? "en" : "ar"; } catch { return "ar"; } };

export default function App() {
  const [initial] = useState(load);
  const [state, setState] = useState(initial.state);
  const [problem, setProblem] = useState(initial.problem);
  const [lang, setLang] = useState(savedLang);
  const [page, setPage] = useState("overview");
  const [focus, setFocus] = useState(null);
  const [name, setNameState] = useState(() => { try { return (localStorage.getItem(NAME) || "").slice(0, 120); } catch { return ""; } });
  const setName = (v) => { setNameState(v); try { localStorage.setItem(NAME, v); } catch { /* preference only */ } };
  const latest = useRef(state);

  const t = (en, ar) => (lang === "ar" ? ar : en);
  const L = (o) => o[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    try { localStorage.setItem(LANG, lang); } catch { /* preference only */ }
  }, [lang]);

  // Another tab saved: take its version rather than overwrite it later.
  useEffect(() => {
    const h = (e) => {
      if (e.key !== KEY || !e.newValue) return;
      try { latest.current = parseBackup(e.newValue); setState(latest.current); setProblem(null); } catch { /* keep ours */ }
    };
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);

  const update = (fn, { force } = {}) => {
    // Whole replacements (restore, sample, clear) bring their own history; edits are logged.
    latest.current = force ? fn(latest.current) : recordChanges(latest.current, fn(latest.current), name.trim(), new Date().toISOString());
    setState(latest.current);
    if (problem === "unreadable" && !force) return;
    try { localStorage.setItem(KEY, JSON.stringify(latest.current)); setProblem(null); } catch { setProblem("blocked"); }
  };

  const go = (p, f = null) => { setPage(p); setFocus(f); window.scrollTo(0, 0); };
  const nav = [
    ["overview", BellRing, t("Overview", "نظرة عامة")],
    ["frameworks", Library, t("Frameworks", "الأطر")],
    ["controls", ListChecks, t("Controls", "الضوابط")],
    ["risks", ClipboardList, t("Registers", "السجلات")],
    ["data", Database, t("My data", "بياناتي")],
  ];
  const props = { state, update, t, L, go, focus, name, setName };
  // Risks, evidence and findings share one tab so the phone bar keeps five entries.
  const REGISTERS = [["risks", t("Risks", "المخاطر")], ["evidence", t("Evidence", "الأدلة")], ["findings", t("Findings", "الملاحظات")], ["vendors", t("Vendors", "الموردون")], ["policies", t("Policies", "السياسات")]];
  const inRegisters = REGISTERS.some(([k]) => k === page);
  const navActive = (k) => page === k || (k === "risks" && inRegisters) || (k === "frameworks" && page === "report");

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <div className="border-b border-slate-800 bg-slate-900 print:hidden sm:sticky sm:top-0 sm:z-20 sm:bg-slate-900/90 sm:backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3">
          <div className="flex items-center gap-2.5 font-semibold"><ShieldCheck size={22} className="text-indigo-400" aria-hidden />{t("GRC Command Center", "مركز قيادة GRC")}</div>
          <nav aria-label={t("Main", "الرئيسية")} className="fixed inset-x-0 bottom-0 z-10 flex border-t border-slate-800 bg-slate-900 pb-[env(safe-area-inset-bottom)] sm:static sm:gap-1 sm:border-0 sm:pb-0">
            {nav.map(([k, Icon, label]) => (
              <button key={k} onClick={() => go(k)} aria-current={navActive(k) ? "page" : undefined}
                className={cx("relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 whitespace-nowrap px-3 text-xs font-medium sm:min-h-11 sm:flex-row sm:gap-2 sm:rounded-lg sm:text-sm", navActive(k) ? "text-white sm:bg-slate-800" : "text-slate-400 hover:text-slate-200")}>
                {navActive(k) && <span aria-hidden className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-indigo-400 sm:hidden" />}
                <Icon size={18} aria-hidden className={navActive(k) ? "text-indigo-300" : undefined} />{label}
              </button>
            ))}
          </nav>
          <button onClick={() => setLang(lang === "ar" ? "en" : "ar")} lang={lang === "ar" ? "en" : "ar"} className="ms-auto min-h-11 rounded-lg px-3 text-sm text-slate-300 hover:bg-slate-800">{t("العربية", "English")}</button>
        </div>
      </div>

      {problem && (
        <p role="alert" className="print:hidden border-b border-amber-500/30 bg-amber-500/10 px-4 py-3 text-center text-sm text-amber-200">
          {problem === "unreadable"
            ? t("Your saved data could not be read, so changes are not being saved. Restore a backup or clear the data under My data.", "تعذّرت قراءة بياناتك المحفوظة، لذلك لا يتم حفظ التغييرات. استعد نسخة احتياطية أو امسح البيانات من صفحة بياناتي.")
            : t("This browser is not letting the app save. Download a backup before you close the page.", "المتصفح لا يسمح بالحفظ. نزّل نسخة احتياطية قبل إغلاق الصفحة.")}
        </p>
      )}

      <main className="mx-auto max-w-5xl px-4 py-6">
        {inRegisters && (
          <nav aria-label={t("Registers", "السجلات")} className="mb-5 flex rounded-xl border border-slate-800 bg-slate-900 p-1">
            {REGISTERS.map(([k, label]) => (
              <button key={k} onClick={() => go(k)} aria-current={page === k ? "page" : undefined}
                className={cx("min-h-11 flex-1 rounded-lg px-1 text-sm font-medium sm:px-3", page === k ? "bg-slate-700 text-white" : "text-slate-400 hover:text-slate-200")}>{label}</button>
            ))}
          </nav>
        )}
        {page === "frameworks" && <Frameworks {...props} />}
        {page === "controls" && <Controls key={focus} {...props} />}
        {page === "overview" && <Overview {...props} />}
        {page === "report" && <Report {...props} />}
        {page === "risks" && <Risks key={focus} {...props} />}
        {page === "evidence" && <Evidence key={focus} {...props} />}
        {page === "findings" && <Findings key={focus} {...props} />}
        {page === "vendors" && <Vendors key={focus} {...props} />}
        {page === "policies" && <Policies key={focus} {...props} />}
        {page === "data" && <Data {...props} />}
      </main>
    </div>
  );
}
