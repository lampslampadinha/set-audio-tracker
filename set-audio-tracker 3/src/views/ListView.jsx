import SlotEditor from "../components/SlotEditor.jsx";
import { SlotSummary, StatusToggle, borderOf } from "../components/parts.jsx";

// Compact rows for fast scanning. Tapping a row expands its editor inline.
export default function ListView({ slots, ctx, sel, setSel }) {
  return (
    <div className="space-y-1.5">
      {slots.map((s) => {
        const open = sel === s.id;
        return (
          <div key={s.id} className={"rounded-lg border bg-zinc-900/60 " + (open ? "border-sky-500/60" : borderOf(s))}>
            <div className="flex items-center gap-2 p-2.5">
              <button onClick={() => setSel(open ? null : s.id)} aria-expanded={open} className="flex-1 min-w-0 text-left"><SlotSummary s={s} c={ctx.c} /></button>
              <StatusToggle s={s} ctx={ctx} />
              <span className="text-zinc-500 text-xs w-3 text-center">{open ? "▴" : "▾"}</span>
            </div>
            {open && <div className="border-t border-zinc-800 p-3"><SlotEditor s={s} ctx={ctx} framed={false} hideStatus /></div>}
          </div>
        );
      })}
    </div>
  );
}
