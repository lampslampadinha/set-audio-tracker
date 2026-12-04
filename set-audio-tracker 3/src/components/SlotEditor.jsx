import EditText from "./EditText.jsx";
import { StatusToggle, borderOf } from "./parts.jsx";
import { ago, ctl } from "../shared.js";

// The one place a slot is edited. Every view reuses it, so behavior never differs between layouts.
export default function SlotEditor({ s, ctx, framed = true, hideStatus = false }) {
  const { c, tab, me, upd, del, clearSlot, clr } = ctx;
  return (
    <div className={framed ? "rounded-lg border p-3 bg-zinc-900/60 " + borderOf(s) : ""}>
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="min-w-0">
          <div className="font-semibold text-sky-400">{c.prefix} {s.num}</div>
          {s.at && <div className="text-[11px] text-zinc-500 truncate">Last changed by {s.by === me ? "you" : s.by || "someone"} · {ago(s.at)}</div>}
        </div>
        <div className="flex items-center gap-1.5">
          {!hideStatus && <StatusToggle s={s} ctx={ctx} />}
          <button onClick={() => clearSlot(s.id)} className={"rounded-md px-2 py-1 text-xs " + (clr === s.id ? "bg-amber-500/20 text-amber-300" : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800")}>{clr === s.id ? "Tap to confirm" : "Clear"}</button>
          <button onClick={() => del(s.id)} title="Delete slot" aria-label="Delete slot" className="rounded-md px-2 py-1 text-zinc-500 hover:text-red-400 hover:bg-zinc-800">✕</button>
        </div>
      </div>
      <div className={"grid gap-2 grid-cols-1 " + (c.fields.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
        {c.fields.map((f) => (
          <div key={f.k}>
            <span className="block text-[11px] uppercase tracking-wide text-zinc-500 mb-1">{f.l}</span>
            {f.opts ? (
              s[f.k] === "OTHER" ? (
                <div className="flex gap-1">
                  <EditText autoFocus={!s[f.k + "Other"]} value={s[f.k + "Other"] || ""} onSave={(v) => upd(s.id, { [f.k + "Other"]: v })} placeholder={"Type custom " + f.l.toLowerCase()} />
                  <button onClick={() => upd(s.id, { [f.k]: "", [f.k + "Other"]: "" })} title="Back to list" aria-label="Back to list" className="shrink-0 rounded-md border border-zinc-700 px-2.5 text-zinc-400 hover:bg-zinc-800">↩</button>
                </div>
              ) : (
                <div className="flex gap-1">
                  <select value={s[f.k] || ""} onChange={(e) => upd(s.id, { [f.k]: e.target.value })} className={ctl + " min-w-0"}>
                    <option value="">—</option>
                    {f.opts.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                  {s[f.k] && <button onClick={() => upd(s.id, { [f.k + "Other"]: s[f.k], [f.k]: "OTHER" })} title="Edit as text" aria-label="Edit as text" className="shrink-0 rounded-md border border-zinc-700 px-2.5 text-zinc-400 hover:bg-zinc-800">✎</button>}
                </div>
              )
            ) : (
              <EditText value={s[f.k] || ""} onSave={(v) => upd(s.id, { [f.k]: v })} list={f.name ? "names-" + tab : undefined} placeholder={f.text || "Type a name"} inputMode={f.text ? "decimal" : undefined} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
