export const borderOf = (s) => (s.inUse ? "border-red-500/40" : "border-zinc-800");
export const fieldText = (s, f) => (s[f.k] === "OTHER" ? s[f.k + "Other"] || "OTHER" : s[f.k] || "");
export const detailOf = (s, c) => c.fields.slice(1).map((f) => fieldText(s, f)).filter(Boolean).join(" · ");

export function StatusToggle({ s, ctx }) {
  return (
    <button onClick={(e) => { e.stopPropagation(); ctx.upd(s.id, { inUse: !s.inUse }); }} aria-pressed={s.inUse}
      className={"shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold text-white " + (s.inUse ? "bg-red-600 hover:bg-red-500" : "bg-emerald-600 hover:bg-emerald-500")}>
      {s.inUse ? "In Use" : "Available"}
    </button>
  );
}

export function SlotSummary({ s, c }) {
  const detail = detailOf(s, c);
  return (
    <div className="min-w-0">
      <div className="flex items-baseline gap-2">
        <span className="font-semibold text-sky-400 shrink-0">{c.prefix} {s.num}</span>
        <span className="truncate text-sm text-zinc-200">{s.name || <span className="text-zinc-600">Empty</span>}</span>
      </div>
      {detail && <div className="truncate text-xs text-zinc-500">{detail}</div>}
    </div>
  );
}
