import { VIEWS } from "../views/index.jsx";

export default function ViewSwitcher({ view, onChange }) {
  return (
    <div role="group" aria-label="View mode" className="inline-flex rounded-lg border border-zinc-700 bg-zinc-900 p-0.5">
      {Object.entries(VIEWS).map(([id, { label, Icon }]) => (
        <button key={id} onClick={() => onChange(id)} aria-pressed={view === id} title={label} aria-label={label}
          className={"flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium " + (view === id ? "bg-sky-600 text-white" : "text-zinc-400 hover:text-zinc-200")}>
          <Icon /><span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}
