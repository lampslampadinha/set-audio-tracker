import { useEffect, useMemo, useRef, useState } from "react";
import { collection, doc, getDoc, onSnapshot, setDoc, updateDoc, deleteDoc, writeBatch } from "firebase/firestore";
import { db } from "./firebase";

import { CONF, TABS, blank, MSG, ctl, btn } from "./shared.js";
import useViewMode from "./hooks/useViewMode.js";
import ViewSwitcher from "./components/ViewSwitcher.jsx";
import { VIEWS } from "./views/index.jsx";

export default function App() {
  const [code, setCode] = useState(() => localStorage.getItem("sat-code") || "");
  const [me, setMe] = useState(() => localStorage.getItem("sat-name") || "");
  if (!code || !me) return <Gate onDone={(c, n) => { localStorage.setItem("sat-code", c); localStorage.setItem("sat-name", n); setCode(c); setMe(n); }} />;
  return <Tracker code={code} me={me} onLeave={() => { localStorage.removeItem("sat-code"); setCode(""); }} />;
}

function Gate({ onDone }) {
  const [c, setC] = useState(""), [n, setN] = useState(localStorage.getItem("sat-name") || "");
  const ok = c.trim().length >= 6 && n.trim();
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={(e) => { e.preventDefault(); if (ok) onDone(c.trim().toLowerCase(), n.trim()); }} className="w-full max-w-sm space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <h1 className="text-xl font-semibold">Set Audio Tracker</h1>
        <p className="text-sm text-zinc-400">Enter your team code and your name. Everyone with the same code sees the same board.</p>
        <input value={c} onChange={(e) => setC(e.target.value)} placeholder="Team code (6+ characters)" className={ctl} autoCapitalize="none" />
        <input value={n} onChange={(e) => setN(e.target.value)} placeholder="Your name" className={ctl} />
        <button disabled={!ok} className="w-full rounded-md bg-sky-600 py-2 text-sm font-medium text-white disabled:opacity-40">Open tracker</button>
      </form>
    </div>
  );
}

function Tracker({ code, me, onLeave }) {
  const [all, setAll] = useState(null);
  const [status, setStatus] = useState("loading");
  const [tab, setTab] = useState("ifb");
  const [q, setQ] = useState("");
  const [outOnly, setOutOnly] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [clr, setClr] = useState(null);
  const [, tick] = useState(0);
  const [view, setView] = useViewMode(Object.keys(VIEWS));
  const [sel, setSel] = useState(null);
  const [undo, setUndo] = useState(null);
  const undoT = useRef(null);
  const slotRef = (id) => doc(db, "teams", code, "slots", id);

  useEffect(() => {
    const t = setTimeout(() => setStatus((s) => (s === "loading" ? "slow" : s)), 10000);
    const off = onSnapshot(collection(db, "teams", code, "slots"),
      (snap) => { clearTimeout(t); setAll(snap.docs.map((d) => ({ ...d.data(), id: d.id }))); setStatus("ok"); },
      () => { clearTimeout(t); setStatus("slow"); });
    (async () => {
      try {
        const m = doc(db, "teams", code, "meta", "seeded");
        if (!(await getDoc(m)).exists()) {
          const b = writeBatch(db);
          b.set(m, { at: Date.now() });
          TABS.forEach((tb) => Array.from({ length: 30 }, (_, i) => b.set(slotRef(`${tb}-${i + 1}`), blank(tb, i + 1))));
          await b.commit();
        }
      } catch (e) { setStatus("slow"); }
    })();
    const iv = setInterval(() => tick((n) => n + 1), 30000);
    return () => { clearTimeout(t); off(); clearInterval(iv); };
  }, [code]);

  const c = CONF[tab];
  const slots = (all || []).filter((s) => s.tab === tab).sort((a, b) => a.num - b.num);
  const inUse = slots.filter((s) => s.inUse).length;
  const bad = () => setStatus("denied");
  const upd = (id, patch) => updateDoc(slotRef(id), { ...patch, by: me, at: Date.now() }).catch(bad);
  const del = (id) => {
    const sl = (all || []).find((x) => x.id === id);
    deleteDoc(slotRef(id)).then(() => { if (sl) { setUndo(sl); clearTimeout(undoT.current); undoT.current = setTimeout(() => setUndo(null), 8000); } }).catch(bad);
  };
  const restore = () => {
    const sl = undo;
    if (!sl) return;
    let n = sl;
    if ((all || []).some((x) => x.id === sl.id)) { const num = Math.max(0, ...(all || []).filter((x) => x.tab === sl.tab).map((x) => x.num)) + 1; n = { ...sl, id: `${sl.tab}-${num}`, num }; }
    setDoc(slotRef(n.id), { ...n, by: me, at: Date.now() }).catch(bad);
    clearTimeout(undoT.current); setUndo(null);
  };
  const add = () => { const n = Math.max(0, ...slots.map((s) => s.num)) + 1; setDoc(slotRef(`${tab}-${n}`), { ...blank(tab, n), by: me, at: Date.now() }).catch(bad); };
  const clearSlot = (id) => {
    if (clr !== id) { setClr(id); setTimeout(() => setClr((x) => (x === id ? null : x)), 3000); return; }
    setClr(null);
    upd(id, { inUse: false, name: "", model: "", dept: "", freq: "", modelOther: "", deptOther: "" });
  };
  const doReset = async () => {
    setConfirmReset(false);
    try {
      const b = writeBatch(db);
      slots.forEach((s) => b.delete(slotRef(s.id)));
      Array.from({ length: 30 }, (_, i) => b.set(slotRef(`${tab}-${i + 1}`), blank(tab, i + 1)));
      await b.commit();
    } catch (e) { bad(); }
  };

  const ctx = { c, tab, me, upd, del, clearSlot, clr };
  const View = VIEWS[view].Component;
  const names = useMemo(() => [...new Set(slots.map((s) => s.name).filter(Boolean))], [all, tab]);
  const shown = slots.filter((s) => {
    if (outOnly && !s.inUse) return false;
    const t = q.trim().toLowerCase();
    return !t || [`${c.prefix} ${s.num}`, s.inUse ? "in use" : "available", ...c.fields.map((f) => `${s[f.k] || ""} ${s[f.k + "Other"] || ""}`)].join(" ").toLowerCase().includes(t);
  });

  const exportCsv = () => {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const head = ["Slot", ...c.fields.map((f) => f.l), "Status"];
    const rows = slots.map((s) => [`${c.prefix} ${s.num}`, ...c.fields.map((f) => (s[f.k] === "OTHER" && s[f.k + "Other"] ? `OTHER: ${s[f.k + "Other"]}` : s[f.k])), s.inUse ? "In Use" : "Available"]);
    const blob = new Blob([[head, ...rows].map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${c.prefix.toLowerCase()}-tracker.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 pb-16" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <header className="pt-5 pb-3 flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">Set Audio Tracker</h1>
        <button onClick={onLeave} className="text-xs text-zinc-500 hover:text-zinc-300">{me} · switch team</button>
      </header>
      {status !== "ok" && <div className="mb-3 rounded-md border border-amber-600/50 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">{MSG[status]}</div>}
      <nav className="flex gap-1 border-b border-zinc-800 overflow-x-auto">
        {TABS.map((t) => (
          <button key={t} onClick={() => { setTab(t); setQ(""); setOutOnly(false); setSel(null); }}
            className={"px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px " + (t === tab ? "border-sky-500 text-sky-400" : "border-transparent text-zinc-400 hover:text-zinc-200")}>{CONF[t].label}</button>
        ))}
      </nav>
      <div className="flex flex-wrap items-center gap-3 py-4 text-lg font-semibold">
        <span><span className="text-emerald-400">{slots.length - inUse} Available</span><span className="text-zinc-600"> / </span><span className="text-red-400">{inUse} In Use</span></span>
        <span className="text-xs font-normal text-zinc-500">{slots.length} slots</span>
        <div className="ml-auto"><ViewSwitcher view={view} onChange={setView} /></div>
      </div>
      <div className="flex flex-wrap gap-2 pb-4">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search person, department, unit, model…" className={ctl + " flex-1 min-w-[200px]"} />
        <button onClick={() => setOutOnly(!outOnly)} className={"rounded-md border px-3 py-2 text-sm " + (outOnly ? "bg-red-500/20 border-red-500 text-red-300" : "border-zinc-700 bg-zinc-900 hover:bg-zinc-800")}>Filter by Out Only</button>
        <button onClick={exportCsv} className={btn}>Export to CSV</button>
        <button onClick={() => setConfirmReset(true)} className={btn + " text-red-300"}>Reset All</button>
      </div>

      <View slots={shown} ctx={ctx} sel={sel} setSel={setSel} />
      {shown.length === 0 && <div className="text-center text-zinc-500 py-10 text-sm">No slots match.</div>}
      <datalist id={"names-" + tab}>{names.map((n) => <option key={n} value={n} />)}</datalist>
      <button onClick={add} className="mt-4 w-full rounded-lg border border-dashed border-zinc-700 py-3 text-sm text-zinc-300 hover:bg-zinc-900">+ Add {c.prefix} slot</button>

      {undo && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-5 rounded-2xl border border-zinc-600 bg-zinc-800 px-6 py-5 text-lg shadow-2xl">
            <span>{CONF[undo.tab].prefix} {undo.num} deleted</span>
            <button onClick={restore} className="rounded-lg bg-sky-600 px-5 py-2 text-base font-semibold text-white hover:bg-sky-500">Undo</button>
            <button onClick={() => setUndo(null)} aria-label="Dismiss" className="px-1 text-xl text-zinc-500 hover:text-zinc-300">✕</button>
          </div>
        </div>
      )}
      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-xl border border-zinc-700 bg-zinc-900 p-5">
            <h2 className="font-semibold mb-1">Reset {c.label}?</h2>
            <p className="text-sm text-zinc-400 mb-4">This clears every slot on this tab for the whole team and restores 30 empty slots. It can’t be undone.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmReset(false)} className={btn}>Cancel</button>
              <button onClick={doReset} className="rounded-md bg-red-600 hover:bg-red-500 px-3 py-2 text-sm font-medium text-white">Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
