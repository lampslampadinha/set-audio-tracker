import SlotEditor from "../components/SlotEditor.jsx";
import { detailOf } from "../components/parts.jsx";

// Compact tiles. Tapping a tile opens its editor in a sheet (bottom sheet on phones, centered on larger screens).
export default function GridView({ slots, ctx, sel, setSel }) {
  const { c } = ctx;
  const cur = slots.find((s) => s.id === sel);
  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
        {slots.map((s) => (
          <button key={s.id} onClick={() => setSel(s.id)}
            className={"text-left rounded-lg border p-3 hover:bg-zinc-800 " + (s.inUse ? "border-red-500/50 bg-red-500/10" : "border-emerald-600/30 bg-emerald-500/5")}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sky-400">{c.prefix} {s.num}</span>
              <span className={"h-2.5 w-2.5 rounded-full " + (s.inUse ? "bg-red-500" : "bg-emerald-500")} />
            </div>
            <div className="mt-1 truncate text-sm">{s.name || <span className="text-zinc-600">Empty</span>}</div>
            <div className="truncate text-xs text-zinc-500">{detailOf(s, c) || "\u00a0"}</div>
          </button>
        ))}
      </div>
      {cur && (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/70 sm:p-4" onClick={() => setSel(null)}>
          <div className="w-full max-w-lg max-h-[90vh] overflow-auto rounded-t-2xl sm:rounded-xl border border-zinc-700 bg-zinc-950 p-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end mb-1"><button onClick={() => setSel(null)} className="text-sm text-zinc-400 hover:text-zinc-200 px-2 py-1">Close</button></div>
            <SlotEditor s={cur} ctx={ctx} />
          </div>
        </div>
      )}
    </>
  );
}
