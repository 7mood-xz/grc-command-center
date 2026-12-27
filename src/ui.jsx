export const cx = (...a) => a.filter(Boolean).join(" ");

export const field = "min-h-11 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100";

export function Btn({ icon: Icon, primary, children, ...props }) {
  return (
    <button {...props} className={cx("inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-medium disabled:opacity-40",
      primary ? "bg-indigo-600 text-white hover:bg-indigo-500" : "border border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700")}>
      {Icon && <Icon size={16} aria-hidden />}{children}
    </button>
  );
}

export const Card = ({ className, ...p }) => <div {...p} className={cx("rounded-xl border border-slate-800 bg-slate-900", className)} />;

export const PageHead = ({ title, sub }) => (
  <header className="mb-5">
    <h1 className="text-xl font-semibold">{title}</h1>
    <p className="mt-1 text-sm text-slate-400">{sub}</p>
  </header>
);

export const Ref = ({ children }) => <span dir="ltr" className="shrink-0 font-mono text-xs text-indigo-300">{children}</span>;

const TONES = {
  met: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  partial: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  gap: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  na: "border-slate-700 bg-slate-800 text-slate-300",
  critical: "border-rose-400 bg-rose-500/25 text-rose-100",
};
export const Tag = ({ tone, children }) => <span className={cx("shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium", TONES[tone])}>{children}</span>;

export function StackBar({ s, label }) {
  return (
    <div role="img" aria-label={label} className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-slate-800">
      {[["met", "bg-emerald-500"], ["partial", "bg-amber-500"], ["gap", "bg-rose-500"]].map(([k, bg]) =>
        s[k] > 0 && <div key={k} className={bg} style={{ flex: s[k] }} />)}
    </div>
  );
}
