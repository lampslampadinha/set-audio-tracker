import { useCallback, useState } from "react";

// Remembers the chosen view across sessions (localStorage, per browser).
export default function useViewMode(ids, key = "sat-view") {
  const [mode, setMode] = useState(() => {
    try { const v = localStorage.getItem(key); if (ids.includes(v)) return v; } catch (e) {}
    return ids[0];
  });
  const update = useCallback((v) => { setMode(v); try { localStorage.setItem(key, v); } catch (e) {} }, [key]);
  return [mode, update];
}
