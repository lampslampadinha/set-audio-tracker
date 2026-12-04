import { useEffect, useRef, useState } from "react";
import { ctl } from "../shared.js";

export default function EditText({ value, onSave, autoFocus, placeholder, list, inputMode }) {
  const r = useRef(null);
  if (!r.current) r.current = { v: value || "", saved: value || "", t: null, f: false };
  r.current.onSave = onSave;
  const [v, setV] = useState(value || "");
  useEffect(() => { if (!r.current.f) { r.current.v = value || ""; r.current.saved = value || ""; setV(value || ""); } }, [value]);
  const save = () => { clearTimeout(r.current.t); if (r.current.v !== r.current.saved) { r.current.saved = r.current.v; r.current.onSave(r.current.v); } };
  useEffect(() => {
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", save);
    return () => { window.removeEventListener("pagehide", save); document.removeEventListener("visibilitychange", save); };
  }, []);
  return (
    <input value={v} autoFocus={autoFocus} list={list} placeholder={placeholder} inputMode={inputMode} className={ctl}
      onChange={(e) => { r.current.v = e.target.value; setV(e.target.value); clearTimeout(r.current.t); r.current.t = setTimeout(save, 600); }}
      onFocus={() => { r.current.f = true; }} onBlur={() => { r.current.f = false; save(); }}
      onKeyDown={(e) => e.key === "Enter" && e.target.blur()} />
  );
}
