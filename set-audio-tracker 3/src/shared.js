export const TX = ["ADX1","ADX1M","AD1","AD2","ADX2","ADX2FD","AD3","ADX3","ULXD1","ULXD2","ULXD6","ULXD8","QLXD1","QLXD2","SLXD1","SLXD1+","SLXD2","SLXD2+","SLXD3","SLXD3+","GLXD1+","GLXD2+","BLX1","BLX2","MV-ONE","MV-TWO","MV-88+","HHa","HMa","LMb","LT","SMV","SMQV","SMWB","SMDWB","SMB","SMDB","SSM","WM","OTHER"];
export const MIC = ["COS-11D","CS-1","CS-M1","CS3-e","B3","DPA6060","SM58","SM57","sE7","sE8","V7","MKH 416","MKH 50","OTHER"];
export const CONF = {
  ifb: { label: "IFB", prefix: "IFB", fields: [
    { k: "name", l: "Person Name", name: 1 },
    { k: "model", l: "IFB Model", opts: ["DIFB","PR216","PSM1000","R1","VRX","URX","EW-IEM","M2R","VOCOPRO","OTHER"] },
    { k: "dept", l: "Department", opts: ["PRODUCER","DIRECTOR","DP","WRITER","SCRIP SUP","1ST AD","2ND AD","2ND 2ND AD","CAMERA","PARENT","TEACHER","GUEST","PA","OTHER"] }] },
  tx: { label: "Transmitters", prefix: "TX", fields: [
    { k: "name", l: "Talent Name", name: 1 },
    { k: "model", l: "Model", opts: TX },
    { k: "freq", l: "Frequency (MHz)", text: "470.00" }] },
  mic: { label: "Microphones", prefix: "MIC", fields: [
    { k: "name", l: "Assigned To", name: 1 },
    { k: "model", l: "Microphone", opts: MIC }] },
};
export const TABS = ["ifb", "tx", "mic"];
export const blank = (tab, num) => ({ id: `${tab}-${num}`, tab, num, inUse: false, name: "", model: "", dept: "", freq: "", modelOther: "", deptOther: "" });
export const ago = (t) => { const m = Math.floor((Date.now() - t) / 60000); if (m < 1) return "just now"; if (m < 60) return `${m} min ago`; const h = Math.floor(m / 60); return h < 24 ? `${h} h ago` : new Date(t).toLocaleDateString(); };
export const MSG = { loading: "Loading shared data…", slow: "Can’t reach shared data yet. What you see may be out of date.", denied: "Couldn’t save that change. Check your connection and team code." };
export const ctl = "w-full rounded-md bg-zinc-900 border border-zinc-700 px-2.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-sky-500";
export const btn = "rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm hover:bg-zinc-800 transition";
