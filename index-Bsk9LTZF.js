// ═══════════════════════════════════════════════════════════════
//  FieldOps — Field Project Management PWA
//  React · OpenStreetMap (Leaflet) · Client-side image compression
//  Works on iPhone/iPad via Safari · Backend-ready (Supabase/Firebase)
// ═══════════════════════════════════════════════════════════════

import { useState, useEffect, useRef, useCallback } from "react";

// ─── THEME ───────────────────────────────────────────────────────────────────
const T = {
  navy:    "#0d1f35",
  navyMid: "#1e3a5f",
  navyLight:"#2d5282",
  accent:  "#f97316",   // orange – site-appropriate for field work
  accentL: "#fff7ed",
  slate:   "#64748b",
  slateL:  "#94a3b8",
  border:  "#e2e8f0",
  bg:      "#f8fafc",
  bgCard:  "#ffffff",
  txt:     "#0f172a",
  txtSub:  "#475569",
  red:     "#dc2626",  redL: "#fee2e2",  redT: "#991b1b",
  amber:   "#d97706",  amberL:"#fffbeb", amberT:"#92400e",
  green:   "#16a34a",  greenL:"#f0fdf4", greenT:"#15803d",
  purple:  "#7c3aed",  purpleL:"#fdf4ff",purpleT:"#6b21a8",
  blue:    "#2563eb",  blueL: "#eff6ff", blueT: "#1d4ed8",
};

// ─── MOCK DATABASE ────────────────────────────────────────────────────────────
// Replace every function in `db` with your Supabase/Firebase calls.
// The shape of each object stays the same.
const SEED_PROJECTS = [
  {
    id:"p1", name:"HVAC Unit Replacement – Bldg A",
    location:{ address:"1204 Industrial Pkwy, Orange, VA 22960", lat:38.2452, lng:-78.1090 },
    description:"Replace aging 5-ton HVAC unit on roof. Unit is leaking refrigerant and compressor is failing. Customer reports intermittent cooling since last Tuesday.",
    priority:"HIGH", status:"IN_PROGRESS",
    assignedTo:"u3", createdBy:"u1",
    vin:"1HGCM82633A004352", sku:"SKU-HVAC-5T-COM",
    dueDate:"2026-05-15", startDate:"2026-05-14T08:30:00", finishDate:null,
    parts:[
      { id:"pt1", name:"5-Ton Compressor Unit", qty:1, cost:2400, addedBy:"u3", addedAt:"2026-05-14T10:00:00" },
      { id:"pt2", name:"Refrigerant R-410A 25lb", qty:2, cost:180, addedBy:"u3", addedAt:"2026-05-14T11:30:00" },
    ],
    messages:[
      { id:"m1", from:"u1", text:"Unit is east corner of roof, roof hatch in stairwell 3. Bring 3/8 manifold gauges.", ts:"2026-05-13T16:00:00" },
      { id:"m2", from:"u3", text:"Got it. New unit is 340 lbs — need a crane. I'll coordinate.", ts:"2026-05-13T16:45:00" },
      { id:"m3", from:"u1", text:"Approved. Crane rental pre-authorized — just submit the receipt.", ts:"2026-05-13T17:02:00" },
      { id:"m4", from:"u3", text:"Old unit removed, new unit staged. Running startup checks now.", ts:"2026-05-14T14:20:00" },
    ],
    images:[], submittedComplete:false, adminVerified:false, pendingApproval:false,
    createdAt:"2026-05-13T15:00:00",
  },
  {
    id:"p2", name:"Electrical Panel Upgrade – Suite 204",
    location:{ address:"880 Commerce Dr, Ste 204, Orange, VA 22960", lat:38.2410, lng:-78.1120 },
    description:"Upgrade 100A panel to 200A service. Client adding 3 EV charging stations. Utility has been notified and inspection is set.",
    priority:"HIGH", status:"PENDING",
    assignedTo:"u4", createdBy:"u2",
    vin:null, sku:"SKU-PANEL-200A",
    dueDate:"2026-05-18", startDate:null, finishDate:null,
    parts:[],
    messages:[
      { id:"m5", from:"u2", text:"Utility inspection is May 18 at 2 pm. You MUST be finished by noon.", ts:"2026-05-13T09:00:00" },
      { id:"m6", from:"u4", text:"Understood. Can you forward the panel specs from the supplier?", ts:"2026-05-13T09:30:00" },
    ],
    images:[], submittedComplete:false, adminVerified:false, pendingApproval:false,
    createdAt:"2026-05-13T08:00:00",
  },
  {
    id:"p3", name:"Plumbing Leak Repair – Men's Restroom",
    location:{ address:"445 River Rd, Orange, VA 22960", lat:38.2480, lng:-78.1150 },
    description:"Active leak under sink. Water damage on floor. Building manager shut off water to that bathroom already.",
    priority:"MEDIUM", status:"COMPLETED",
    assignedTo:"u3", createdBy:"u1",
    vin:null, sku:null,
    dueDate:"2026-05-10", startDate:"2026-05-10T09:00:00", finishDate:"2026-05-10T13:30:00",
    parts:[
      { id:"pt3", name:"P-Trap Assembly 1.5\"", qty:1, cost:24, addedBy:"u3", addedAt:"2026-05-10T10:00:00" },
      { id:"pt4", name:"Braided Supply Line 12\"", qty:2, cost:9,  addedBy:"u3", addedAt:"2026-05-10T10:05:00" },
    ],
    messages:[
      { id:"m7", from:"u1", text:"Quick job — replace the trap and supply lines. Check for mold under cabinet.", ts:"2026-05-10T07:30:00" },
      { id:"m8", from:"u3", text:"Trap was cracked. Replaced both lines too. No mold found. All good.", ts:"2026-05-10T13:15:00" },
      { id:"m9", from:"u1", text:"Verified. Great work — building manager is happy.", ts:"2026-05-10T14:00:00" },
    ],
    images:[], submittedComplete:true, adminVerified:true, pendingApproval:false,
    createdAt:"2026-05-09T16:00:00",
  },
  {
    id:"p4", name:"Generator Annual Service – Oak Hill",
    location:{ address:"220 Oak Hill Blvd, Orange, VA 22960", lat:38.2520, lng:-78.1050 },
    description:"Annual PM on 75 kW standby generator. Change oil, filters, coolant. Full load test required per service contract.",
    priority:"LOW", status:"PENDING",
    assignedTo:"u5", createdBy:"u1",
    vin:"2G1WF52E049175832", sku:"SKU-GEN-75KW-SVC",
    dueDate:"2026-05-25", startDate:null, finishDate:null,
    parts:[], messages:[], images:[],
    submittedComplete:false, adminVerified:false, pendingApproval:false,
    createdAt:"2026-05-12T11:00:00",
  },
  {
    id:"p5", name:"EMERGENCY: Walk-in Cooler Compressor Down",
    location:{ address:"712 Market St, Orange, VA 22960", lat:38.2435, lng:-78.1080 },
    description:"Walk-in cooler compressor failed at Marino's Deli. Product at risk — food safety issue. Drop everything.",
    priority:"HIGH", status:"AWAITING_APPROVAL",
    assignedTo:"u3", createdBy:"u2",
    vin:null, sku:"SKU-COMP-2T-COM",
    dueDate:"2026-05-13", startDate:"2026-05-13T07:15:00", finishDate:null,
    parts:[ { id:"pt5", name:"2-Ton Scroll Compressor", qty:1, cost:1850, addedBy:"u3", addedAt:"2026-05-13T09:00:00" } ],
    messages:[
      { id:"m10", from:"u2", text:"DROP EVERYTHING. Get to Marino's NOW. $8k of product at risk. Call 540-555-0199 when 10 min out.", ts:"2026-05-13T06:45:00" },
      { id:"m11", from:"u3", text:"On site. Compressor seized. Ordering replacement now — should arrive by 11am.", ts:"2026-05-13T07:20:00" },
      { id:"m12", from:"u3", text:"Compressor swapped and tested. System holding temp. Submitting for review.", ts:"2026-05-13T11:55:00" },
    ],
    images:[], submittedComplete:true, adminVerified:false, pendingApproval:false,
    createdAt:"2026-05-13T06:43:00",
  },
];

const SEED_USERS = [
  { id:"u1", name:"Marcus Webb",   email:"admin@fieldops.co",  role:"ADMIN",    avatar:"MW", pass:"demo" },
  { id:"u2", name:"Jordan Lee",    email:"admin2@fieldops.co", role:"ADMIN",    avatar:"JL", pass:"demo" },
  { id:"u3", name:"Sam Rivera",    email:"sam@fieldops.co",    role:"EMPLOYEE", avatar:"SR", pass:"demo" },
  { id:"u4", name:"Priya Nair",    email:"priya@fieldops.co",  role:"EMPLOYEE", avatar:"PN", pass:"demo" },
  { id:"u5", name:"Devon Cole",    email:"devon@fieldops.co",  role:"EMPLOYEE", avatar:"DC", pass:"demo" },
];

// ─── UTILITIES ────────────────────────────────────────────────────────────────
const fmtDate  = d => d ? new Date(d).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}) : "—";
const fmtShort = d => d ? new Date(d).toLocaleDateString("en-US",{month:"short",day:"numeric"}) : "—";
const fmtTime  = d => d ? new Date(d).toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit"}) : "";
const fmtDT    = d => d ? `${fmtDate(d)} · ${fmtTime(d)}` : "—";
const fmtAgo   = d => {
  if (!d) return "";
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60)   return "just now";
  if (s < 3600) return `${Math.floor(s/60)}m ago`;
  if (s < 86400)return `${Math.floor(s/3600)}h ago`;
  return fmtShort(d);
};
const uid = () => `id_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;

// ─── IMAGE COMPRESSION ────────────────────────────────────────────────────────
async function compressImage(file, maxPx=1400, quality=0.78) {
  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width  = Math.round(img.width  * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(blob => {
          resolve({
            dataUrl: URL.createObjectURL(blob),
            originalKB: Math.round(file.size / 1024),
            compressedKB: Math.round(blob.size / 1024),
            pct: Math.round((1 - blob.size/file.size)*100),
            name: file.name,
          });
        }, "image/jpeg", quality);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// ─── PRIORITY & STATUS META ───────────────────────────────────────────────────
const PRI = {
  HIGH:   { bg:"#fee2e2", text:"#991b1b", dot:"#dc2626", label:"HIGH"   },
  MEDIUM: { bg:"#fef3c7", text:"#92400e", dot:"#f59e0b", label:"MEDIUM" },
  LOW:    { bg:"#dcfce7", text:"#166534", dot:"#22c55e", label:"LOW"    },
};
const STA = {
  PENDING:           { bg:"#f1f5f9", text:"#475569", label:"Pending"            },
  IN_PROGRESS:       { bg:T.blueL,   text:T.blueT,   label:"In Progress"        },
  AWAITING_APPROVAL: { bg:T.purpleL, text:T.purpleT, label:"Awaiting Approval"  },
  COMPLETED:         { bg:T.greenL,  text:T.greenT,  label:"Completed"          },
};

// ═══════════════════════════════════════════════════════════════
//  BASE COMPONENTS
// ═══════════════════════════════════════════════════════════════

const Avatar = ({ user, size=36 }) => (
  <div style={{ width:size, height:size, borderRadius:"50%", background:T.navyMid,
    display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0,
    color:"#e8f0fe", fontSize:size*.34, fontWeight:700, letterSpacing:".5px" }}>
    {user?.avatar || "?"}
  </div>
);

const PriBadge = ({ p }) => {
  const m = PRI[p]||PRI.LOW;
  return <span style={{ background:m.bg, color:m.text, padding:"2px 8px", borderRadius:4, fontSize:11, fontWeight:800, letterSpacing:".8px" }}>
    <span style={{ display:"inline-block", width:6, height:6, borderRadius:"50%", background:m.dot, marginRight:4, verticalAlign:"middle" }} />{m.label}
  </span>;
};

const StaBadge = ({ s }) => {
  const m = STA[s]||STA.PENDING;
  return <span style={{ background:m.bg, color:m.text, padding:"2px 9px", borderRadius:4, fontSize:11, fontWeight:700 }}>{m.label}</span>;
};

const Btn = ({ children, onClick, variant="primary", disabled, sm, full, style={} }) => {
  const base = { display:"inline-flex", alignItems:"center", gap:6, borderRadius:9,
    fontSize:sm?13:14, fontWeight:700, cursor:disabled?"not-allowed":"pointer",
    opacity:disabled?.5:1, border:"none", padding:sm?"7px 14px":"11px 20px",
    width:full?"100%":"auto", justifyContent:"center", transition:"opacity .15s", ...style };
  const variants = {
    primary:  { background:T.navyMid, color:"#fff" },
    accent:   { background:T.accent,  color:"#fff" },
    success:  { background:T.green,   color:"#fff" },
    danger:   { background:T.red,     color:"#fff" },
    ghost:    { background:"transparent", color:T.navyMid, border:`1px solid ${T.border}` },
    muted:    { background:T.bg, color:T.slate, border:`1px solid ${T.border}` },
  };
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant] }}>{children}</button>;
};

const Inp = ({ label, value, onChange, placeholder, type="text", req, mono }) => (
  <div style={{ marginBottom:14 }}>
    {label && <label style={{ display:"block", fontSize:12, fontWeight:700, color:T.slate, marginBottom:5, textTransform:"uppercase", letterSpacing:".6px" }}>
      {label}{req && <span style={{color:T.red}}> *</span>}
    </label>}
    <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
      style={{ width:"100%", padding:"10px 12px", border:`1px solid ${T.border}`, borderRadius:8,
        fontSize:14, background:T.bg, boxSizing:"border-box", outline:"none",
        fontFamily: mono ? "monospace" : "inherit" }} />
  </div>
);

const Txta = ({ label, value, onChange, placeholder, rows=3 }) => (
  <div style={{ marginBottom:14 }}>
    {label && <label style={{ display:"block", fontSize:12, fontWeight:700, color:T.slate, marginBottom:5, textTransform:"uppercase", letterSpacing:".6px" }}>{label}</label>}
    <textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={rows}
      style={{ width:"100%", padding:"10px 12px", border:`1px solid ${T.border}`, borderRadius:8,
        fontSize:14, background:T.bg, boxSizing:"border-box", outline:"none", resize:"vertical", lineHeight:1.55 }} />
  </div>
);

const Sel = ({ label, value, onChange, options, req }) => (
  <div style={{ marginBottom:14 }}>
    {label && <label style={{ display:"block", fontSize:12, fontWeight:700, color:T.slate, marginBottom:5, textTransform:"uppercase", letterSpacing:".6px" }}>
      {label}{req && <span style={{color:T.red}}> *</span>}
    </label>}
    <select value={value} onChange={e=>onChange(e.target.value)}
      style={{ width:"100%", padding:"10px 12px", border:`1px solid ${T.border}`, borderRadius:8,
        fontSize:14, background:T.bg, boxSizing:"border-box", outline:"none" }}>
      {options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

const Card = ({ children, onClick, style={} }) => (
  <div onClick={onClick} style={{ background:T.bgCard, border:`1px solid ${T.border}`, borderRadius:12,
    padding:"14px 16px", cursor:onClick?"pointer":"default", marginBottom:10, ...style }}>
    {children}
  </div>
);

const Divider = ({ my=12 }) => <div style={{ height:1, background:T.border, margin:`${my}px 0` }} />;

const SecHead = ({ title, action }) => (
  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", margin:"18px 0 8px" }}>
    <span style={{ fontSize:11, fontWeight:800, color:T.slateL, textTransform:"uppercase", letterSpacing:"1px" }}>{title}</span>
    {action}
  </div>
);

const AlertBanner = ({ color, bg, border, icon, title, children }) => (
  <div style={{ background:bg, border:`1px solid ${border}`, borderRadius:10, padding:"10px 14px", marginBottom:12 }}>
    <div style={{ fontWeight:800, color, fontSize:13, marginBottom:children?6:0 }}>{icon} {title}</div>
    {children}
  </div>
);

// ═══════════════════════════════════════════════════════════════
//  MAP PICKER  (OpenStreetMap via Leaflet CDN)
// ═══════════════════════════════════════════════════════════════

// Leaflet is loaded lazily; we track global load state
let leafletReady = false;
let leafletCallbacks = [];
function ensureLeaflet(cb) {
  if (leafletReady) { cb(); return; }
  leafletCallbacks.push(cb);
  if (document.getElementById("leaflet-css")) return; // already loading
  const css = document.createElement("link");
  css.id = "leaflet-css"; css.rel = "stylesheet";
  css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
  document.head.appendChild(css);
  const js = document.createElement("script");
  js.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
  js.onload = () => { leafletReady = true; leafletCallbacks.forEach(f=>f()); leafletCallbacks=[]; };
  document.head.appendChild(js);
}

function MapPicker({ lat, lng, onPick }) {
  const containerRef = useRef();
  const mapRef = useRef();
  const markerRef = useRef();

  useEffect(() => {
    ensureLeaflet(() => {
      if (mapRef.current) return;
      const L = window.L;
      const initLat = lat || 38.245, initLng = lng || -78.109;
      const map = L.map(containerRef.current).setView([initLat, initLng], 15);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:"© OpenStreetMap", maxZoom:19
      }).addTo(map);
      const marker = L.marker([initLat, initLng], { draggable:true }).addTo(map);
      markerRef.current = marker;
      mapRef.current = map;

      const handle = async (latlng) => {
        marker.setLatLng(latlng);
        // Reverse geocode with Nominatim
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latlng.lat}&lon=${latlng.lng}`);
          const data = await res.json();
          const addr = data.display_name || `${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}`;
          onPick({ lat:latlng.lat, lng:latlng.lng, address:addr });
        } catch {
          onPick({ lat:latlng.lat, lng:latlng.lng, address:`${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}` });
        }
      };

      marker.on("dragend", e => handle(e.target.getLatLng()));
      map.on("click", e => handle(e.latlng));

      setTimeout(() => map.invalidateSize(), 100);
    });
    return () => { if (mapRef.current) { mapRef.current.remove(); mapRef.current=null; } };
  }, []);

  return <div ref={containerRef} style={{ width:"100%", height:220, borderRadius:10, overflow:"hidden", border:`1px solid ${T.border}`, zIndex:1 }} />;
}

function AddressSearch({ onSelect }) {
  const [q, setQ] = useState(""), [results, setResults] = useState([]), [loading, setLoading] = useState(false);
  const timer = useRef();

  const search = (val) => {
    setQ(val);
    clearTimeout(timer.current);
    if (val.length < 3) { setResults([]); return; }
    timer.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(val)}&limit=5`);
        const data = await res.json();
        setResults(data);
      } catch { setResults([]); }
      setLoading(false);
    }, 500);
  };

  return (
    <div style={{ marginBottom:14 }}>
      <label style={{ display:"block", fontSize:12, fontWeight:700, color:T.slate, marginBottom:5, textTransform:"uppercase", letterSpacing:".6px" }}>
        Search Address
      </label>
      <input value={q} onChange={e=>search(e.target.value)} placeholder="Type an address to search…"
        style={{ width:"100%", padding:"10px 12px", border:`1px solid ${T.border}`, borderRadius:8, fontSize:14, background:T.bg, boxSizing:"border-box", outline:"none" }} />
      {loading && <div style={{ fontSize:12, color:T.slate, padding:"6px 4px" }}>Searching…</div>}
      {results.length > 0 && (
        <div style={{ border:`1px solid ${T.border}`, borderRadius:8, marginTop:4, overflow:"hidden", boxShadow:"0 4px 16px rgba(0,0,0,.08)" }}>
          {results.map((r,i) => (
            <div key={r.place_id} onClick={() => { onSelect({ lat:parseFloat(r.lat), lng:parseFloat(r.lon), address:r.display_name }); setResults([]); setQ(""); }}
              style={{ padding:"10px 12px", fontSize:13, color:T.txt, cursor:"pointer", borderTop: i>0?`1px solid ${T.border}`:"none",
                background:T.bgCard, lineHeight:1.4 }}>
              {r.display_name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  PROJECT CARD
// ═══════════════════════════════════════════════════════════════
const ProjectCard = ({ project:p, users, onClick, compact }) => {
  const assignee = users.find(u=>u.id===p.assignedTo);
  const overdue = p.dueDate && new Date(p.dueDate)<new Date() && p.status!=="COMPLETED";
  return (
    <Card onClick={onClick} style={{ borderLeft:`3px solid ${PRI[p.priority]?.dot||T.slateL}` }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:8 }}>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:15, fontWeight:800, color:T.txt, marginBottom:3, lineHeight:1.3 }}>{p.name}</div>
          <div style={{ fontSize:12, color:T.slate }}>📍 {p.location.address.split(",")[0]}</div>
        </div>
        <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:4 }}>
          <PriBadge p={p.priority} />
          <StaBadge s={p.status} />
        </div>
      </div>
      {!compact && <div style={{ fontSize:13, color:T.txtSub, marginTop:8, display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden", lineHeight:1.5 }}>{p.description}</div>}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:10 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <Avatar user={assignee} size={22} />
          <span style={{ fontSize:12, color:T.slate }}>{assignee?.name?.split(" ")[0]}</span>
          {p.messages.length>0 && <span style={{ fontSize:12, color:T.slateL }}>💬 {p.messages.length}</span>}
          {p.images.length>0  && <span style={{ fontSize:12, color:T.slateL }}>📷 {p.images.length}</span>}
          {p.parts.length>0   && <span style={{ fontSize:12, color:T.slateL }}>🔩 {p.parts.length}</span>}
        </div>
        <span style={{ fontSize:11, color:overdue?T.red:T.slateL, fontWeight:overdue?800:400 }}>
          {overdue?"⚠ OVERDUE · ":""}{fmtShort(p.dueDate)}
        </span>
      </div>
    </Card>
  );
};

// ═══════════════════════════════════════════════════════════════
//  CALENDAR
// ═══════════════════════════════════════════════════════════════
function CalendarView({ projects, currentUser, onSelectDate, selectedDate }) {
  const [view, setView] = useState(new Date());
  const yr = view.getFullYear(), mo = view.getMonth();
  const daysInMo = new Date(yr, mo+1, 0).getDate();
  const startDay = new Date(yr, mo, 1).getDay();
  const relevant = projects.filter(p => currentUser.role==="ADMIN" || p.assignedTo===currentUser.id);
  const today = new Date();
  const MNAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const DNAMES = ["Su","Mo","Tu","We","Th","Fr","Sa"];

  const getDayPrj = day => {
    const d = new Date(yr,mo,day).toDateString();
    return relevant.filter(p => p.dueDate && new Date(p.dueDate).toDateString()===d);
  };

  const cells = [];
  for(let i=0;i<startDay;i++) cells.push(null);
  for(let i=1;i<=daysInMo;i++) cells.push(i);

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
        <button onClick={()=>setView(new Date(yr,mo-1,1))} style={{ background:"none", border:"none", fontSize:22, cursor:"pointer", color:T.navyMid, padding:"4px 8px" }}>‹</button>
        <span style={{ fontWeight:800, fontSize:15, color:T.txt }}>{MNAMES[mo]} {yr}</span>
        <button onClick={()=>setView(new Date(yr,mo+1,1))} style={{ background:"none", border:"none", fontSize:22, cursor:"pointer", color:T.navyMid, padding:"4px 8px" }}>›</button>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:2, marginBottom:3 }}>
        {DNAMES.map(d=><div key={d} style={{ textAlign:"center", fontSize:11, fontWeight:700, color:T.slateL, padding:"3px 0" }}>{d}</div>)}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:2 }}>
        {cells.map((day,i) => {
          if(!day) return <div key={`e${i}`} />;
          const prj = getDayPrj(day);
          const isToday = today.getFullYear()===yr && today.getMonth()===mo && today.getDate()===day;
          const selD = selectedDate ? new Date(selectedDate) : null;
          const isSel = selD && selD.getFullYear()===yr && selD.getMonth()===mo && selD.getDate()===day;
          return (
            <div key={day} onClick={()=>prj.length&&onSelectDate(new Date(yr,mo,day).toISOString())}
              style={{ minHeight:38, padding:"3px 2px", borderRadius:6, cursor:prj.length?"pointer":"default",
                background:isSel?T.navyMid:isToday?"#eff6ff":"transparent",
                border:isToday&&!isSel?`1px solid #bfdbfe`:"1px solid transparent",
                display:"flex", flexDirection:"column", alignItems:"center" }}>
              <span style={{ fontSize:12, fontWeight:isToday?800:400, color:isSel?"#fff":isToday?T.blueT:T.txt }}>{day}</span>
              {prj.length>0 && (
                <div style={{ display:"flex", gap:2, marginTop:2 }}>
                  {prj.slice(0,3).map((p,k)=>(
                    <div key={k} style={{ width:5, height:5, borderRadius:"50%", background:isSel?"#93c5fd":PRI[p.priority]?.dot||T.slateL }} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  MESSAGE THREAD
// ═══════════════════════════════════════════════════════════════
function MessageThread({ messages, users, currentUser, onSend }) {
  const [text, setText] = useState("");
  const bottomRef = useRef();
  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:"smooth"}); }, [messages.length]);

  const send = () => {
    if (!text.trim()) return;
    onSend(text.trim()); setText("");
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      <div style={{ flex:1, overflowY:"auto", paddingBottom:8 }}>
        {messages.length===0 && <div style={{ textAlign:"center", color:T.slateL, fontSize:13, padding:"28px 0" }}>No messages yet.</div>}
        {messages.map(msg => {
          const sender = users.find(u=>u.id===msg.from);
          const isMe = msg.from===currentUser.id;
          return (
            <div key={msg.id} style={{ display:"flex", flexDirection:isMe?"row-reverse":"row", gap:8, marginBottom:14, alignItems:"flex-end" }}>
              {!isMe && <Avatar user={sender} size={26} />}
              <div style={{ maxWidth:"76%" }}>
                {!isMe && <div style={{ fontSize:11, color:T.slate, marginBottom:2, marginLeft:3 }}>{sender?.name}</div>}
                <div style={{ background:isMe?T.navyMid:"#f1f5f9", color:isMe?"#fff":T.txt,
                  borderRadius:isMe?"12px 12px 2px 12px":"12px 12px 12px 2px",
                  padding:"9px 13px", fontSize:14, lineHeight:1.5 }}>
                  {msg.text}
                </div>
                <div style={{ fontSize:10, color:T.slateL, marginTop:3, textAlign:isMe?"right":"left" }}>
                  {fmtDT(msg.ts)}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <div style={{ display:"flex", gap:8, paddingTop:12, borderTop:`1px solid ${T.border}` }}>
        <input value={text} onChange={e=>setText(e.target.value)}
          onKeyDown={e=>{ if(e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); send(); }}}
          placeholder="Type a message…"
          style={{ flex:1, padding:"10px 14px", border:`1px solid ${T.border}`, borderRadius:22, fontSize:14, background:T.bg, outline:"none" }} />
        <button onClick={send} disabled={!text.trim()}
          style={{ width:42, height:42, borderRadius:"50%", border:"none", cursor:text.trim()?"pointer":"default",
            background:text.trim()?T.navyMid:"#e2e8f0", color:text.trim()?"#fff":T.slateL, fontSize:17, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          ➤
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  PARTS LOG
// ═══════════════════════════════════════════════════════════════
function PartsLog({ parts, users, currentUser, onAdd, readonly }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState(""), [qty, setQty] = useState("1"), [cost, setCost] = useState("");
  const total = parts.reduce((s,p)=>s+(p.qty*p.cost),0);

  const doAdd = () => {
    if (!name||!qty||!cost) return;
    onAdd({ name, qty:parseFloat(qty), cost:parseFloat(cost) });
    setName(""); setQty("1"); setCost(""); setAdding(false);
  };

  return (
    <div>
      {parts.length===0 && !adding && <div style={{ textAlign:"center", color:T.slateL, fontSize:13, padding:"20px 0" }}>No parts logged yet.</div>}
      {parts.map(p => {
        const who = users.find(u=>u.id===p.addedBy);
        return (
          <div key={p.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", padding:"9px 0", borderBottom:`1px solid ${T.bg}` }}>
            <div>
              <div style={{ fontSize:14, fontWeight:700, color:T.txt }}>{p.name}</div>
              <div style={{ fontSize:12, color:T.slateL }}>Qty {p.qty} · {who?.name?.split(" ")[0]} · {fmtShort(p.addedAt)}</div>
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:14, fontWeight:800, color:T.txt }}>${(p.qty*p.cost).toFixed(2)}</div>
              <div style={{ fontSize:11, color:T.slateL }}>${p.cost.toFixed(2)} ea</div>
            </div>
          </div>
        );
      })}
      {parts.length>0 && (
        <div style={{ display:"flex", justifyContent:"space-between", padding:"9px 0", borderTop:`2px solid ${T.txt}`, marginTop:2 }}>
          <span style={{ fontWeight:800, color:T.txt }}>Total Materials</span>
          <span style={{ fontWeight:800, color:T.txt, fontSize:16 }}>${total.toFixed(2)}</span>
        </div>
      )}
      {!readonly && (
        adding ? (
          <div style={{ background:T.bg, borderRadius:10, padding:14, marginTop:10, border:`1px solid ${T.border}` }}>
            <Inp label="Part / Material Name" value={name} onChange={setName} placeholder='e.g. P-Trap Assembly 1.5"' />
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <Inp label="Qty" value={qty} onChange={setQty} type="number" />
              <Inp label="Unit Cost ($)" value={cost} onChange={setCost} type="number" placeholder="0.00" />
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <Btn onClick={doAdd} disabled={!name||!qty||!cost} sm>Add</Btn>
              <Btn onClick={()=>setAdding(false)} variant="ghost" sm>Cancel</Btn>
            </div>
          </div>
        ) : (
          <button onClick={()=>setAdding(true)}
            style={{ marginTop:10, background:"none", border:`1.5px dashed ${T.border}`, borderRadius:9, padding:"9px 14px", fontSize:13, color:T.slate, cursor:"pointer", width:"100%", fontWeight:600 }}>
            + Add Part or Material
          </button>
        )
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  IMAGE UPLOADER
// ═══════════════════════════════════════════════════════════════
function ImageUploader({ images, onUpload, readonly }) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();
  const [lightbox, setLightbox] = useState(null);

  const handleFile = async e => {
    const files = Array.from(e.target.files);
    setUploading(true);
    for (const file of files) {
      const result = await compressImage(file);
      onUpload({ id:uid(), ...result });
    }
    setUploading(false);
    e.target.value = "";
  };

  return (
    <>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8 }}>
        {images.map(img => (
          <div key={img.id} onClick={()=>setLightbox(img)}
            style={{ position:"relative", aspectRatio:"1", borderRadius:9, overflow:"hidden", background:T.bg, border:`1px solid ${T.border}`, cursor:"pointer" }}>
            {img.dataUrl
              ? <img src={img.dataUrl} alt={img.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
              : <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"100%", fontSize:11, color:T.slateL, textAlign:"center", padding:4 }}>📷</div>
            }
            {img.pct > 0 && (
              <div style={{ position:"absolute", bottom:3, right:3, background:"rgba(0,0,0,.65)", color:"#fff", fontSize:9, padding:"2px 5px", borderRadius:4, fontWeight:700 }}>
                -{img.pct}%
              </div>
            )}
          </div>
        ))}
        {!readonly && (
          <div onClick={()=>!uploading&&fileRef.current?.click()}
            style={{ aspectRatio:"1", borderRadius:9, border:`2px dashed ${T.border}`, display:"flex", flexDirection:"column",
              alignItems:"center", justifyContent:"center", cursor:"pointer", color:T.slateL }}>
            {uploading ? <div style={{ fontSize:11 }}>Compressing…</div> : <><span style={{ fontSize:28 }}>+</span><span style={{ fontSize:11, marginTop:2 }}>Photo</span></>}
          </div>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleFile} style={{ display:"none" }} />

      {/* Lightbox */}
      {lightbox && (
        <div onClick={()=>setLightbox(null)} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.88)", zIndex:999, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:16 }}>
          <img src={lightbox.dataUrl} alt={lightbox.name} style={{ maxWidth:"100%", maxHeight:"80vh", borderRadius:10, objectFit:"contain" }} />
          {lightbox.pct > 0 && (
            <div style={{ marginTop:12, color:"#94a3b8", fontSize:12, textAlign:"center" }}>
              {lightbox.name} · {lightbox.originalKB} KB → {lightbox.compressedKB} KB ({lightbox.pct}% smaller)
            </div>
          )}
          <div style={{ marginTop:8, color:"#64748b", fontSize:12 }}>Tap anywhere to close</div>
        </div>
      )}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
//  PROJECT DETAIL
// ═══════════════════════════════════════════════════════════════
function ProjectDetail({ project:init, users, currentUser, onBack, onUpdate }) {
  const [p, setP] = useState(init);
  const [tab, setTab] = useState("details");
  const isAdmin    = currentUser.role==="ADMIN";
  const isAssigned = p.assignedTo===currentUser.id;
  const assignee   = users.find(u=>u.id===p.assignedTo);
  const creator    = users.find(u=>u.id===p.createdBy);

  const upd = fields => { const n={...p,...fields}; setP(n); onUpdate(n); };

  const sendMsg = text => {
    const msg = { id:uid(), from:currentUser.id, text, ts:new Date().toISOString() };
    upd({ messages:[...p.messages, msg] });
  };
  const addPart = part => {
    const pt = { ...part, id:uid(), addedBy:currentUser.id, addedAt:new Date().toISOString() };
    upd({ parts:[...p.parts, pt] });
  };
  const addImg = img => upd({ images:[...p.images, img] });

  const startProject = () => {
    upd({ startDate:new Date().toISOString(), status:"IN_PROGRESS" });
    const msg = { id:uid(), from:currentUser.id, text:"▶ Project started.", ts:new Date().toISOString() };
    upd({ startDate:new Date().toISOString(), status:"IN_PROGRESS", messages:[...p.messages, msg] });
  };

  const submitComplete = () => {
    const msg = { id:uid(), from:currentUser.id, text:"🏁 Job submitted for completion review.", ts:new Date().toISOString() };
    upd({ submittedComplete:true, status:"AWAITING_APPROVAL", messages:[...p.messages, msg] });
  };

  const adminVerify = () => {
    const msg = { id:uid(), from:currentUser.id, text:"✅ Project verified complete by admin.", ts:new Date().toISOString() };
    upd({ adminVerified:true, status:"COMPLETED", finishDate:new Date().toISOString(), messages:[...p.messages, msg] });
  };

  const approveRequest = () => {
    const msg = { id:uid(), from:currentUser.id, text:"✅ Job request approved. Get to work!", ts:new Date().toISOString() };
    upd({ pendingApproval:false, messages:[...p.messages, msg] });
  };

  const [editPri, setEditPri] = useState(false);

  const TABS = [
    { id:"details",  label:"Details" },
    { id:"messages", label:`Messages${p.messages.length?" ("+p.messages.length+")":""}` },
    { id:"parts",    label:`Parts${p.parts.length?" ("+p.parts.length+")":""}` },
    { id:"photos",   label:`Photos${p.images.length?" ("+p.images.length+")":""}` },
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%", background:"#fff" }}>
      {/* Header */}
      <div style={{ background:T.navy, padding:"14px 16px 12px", flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
          <button onClick={onBack} style={{ background:"rgba(255,255,255,.12)", border:"none", color:"#fff", borderRadius:8, padding:"6px 12px", cursor:"pointer", fontSize:13, fontWeight:600 }}>← Back</button>
          <div style={{ flex:1 }} />
          {isAdmin ? (
            <div style={{ position:"relative" }}>
              <div onClick={()=>setEditPri(v=>!v)} style={{ cursor:"pointer" }}><PriBadge p={p.priority} /></div>
              {editPri && (
                <div style={{ position:"absolute", right:0, top:28, background:"#fff", border:`1px solid ${T.border}`, borderRadius:8, zIndex:50, overflow:"hidden", boxShadow:"0 8px 24px rgba(0,0,0,.15)" }}>
                  {["HIGH","MEDIUM","LOW"].map(pr=>(
                    <div key={pr} onClick={()=>{ upd({priority:pr}); setEditPri(false); }}
                      style={{ padding:"10px 16px", cursor:"pointer", fontSize:13, fontWeight:700, color:PRI[pr].text, background:PRI[pr].bg, borderBottom:`1px solid ${T.border}` }}>
                      {pr}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : <PriBadge p={p.priority} />}
        </div>
        <div style={{ fontSize:17, fontWeight:800, color:"#e8f0fe", lineHeight:1.3, marginBottom:6 }}>{p.name}</div>
        <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
          <StaBadge s={p.status} />
          {p.dueDate && <span style={{ fontSize:12, color:"#94a3b8" }}>Due {fmtShort(p.dueDate)}</span>}
          {p.pendingApproval && <span style={{ background:"#fef9c3", color:"#854d0e", fontSize:11, fontWeight:700, padding:"2px 8px", borderRadius:4 }}>⏳ AWAITING APPROVAL</span>}
        </div>
      </div>

      {/* Tab Bar */}
      <div style={{ display:"flex", borderBottom:`1px solid ${T.border}`, background:"#fff", flexShrink:0 }}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)}
            style={{ flex:1, padding:"10px 4px", border:"none", background:"transparent", cursor:"pointer",
              fontSize:11, fontWeight:tab===t.id?800:400,
              color:tab===t.id?T.navyMid:T.slate,
              borderBottom:tab===t.id?`2.5px solid ${T.navyMid}`:"2.5px solid transparent" }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex:1, overflowY:"auto", padding:16 }}>

        {/* ── DETAILS TAB ── */}
        {tab==="details" && (
          <div>
            {/* Admin approve request */}
            {isAdmin && p.pendingApproval && (
              <AlertBanner color={T.amberT} bg={T.amberL} border="#fcd34d" icon="📋" title="Employee job request — pending your approval">
                <Btn onClick={approveRequest} variant="accent" sm>Approve & Assign</Btn>
              </AlertBanner>
            )}
            {/* Admin verify complete */}
            {isAdmin && p.submittedComplete && !p.adminVerified && (
              <AlertBanner color={T.purpleT} bg={T.purpleL} border="#d8b4fe" icon="⏳" title="Employee submitted this job as complete — please verify.">
                <div style={{ marginTop:8 }}><Btn onClick={adminVerify} variant="success" full>✅ Verify & Mark Complete</Btn></div>
              </AlertBanner>
            )}
            {/* Completed banner */}
            {p.status==="COMPLETED" && (
              <div style={{ background:T.greenL, border:`1px solid #86efac`, borderRadius:10, padding:12, marginBottom:12, textAlign:"center" }}>
                <div style={{ fontWeight:800, color:T.greenT, fontSize:15 }}>✅ Project Complete</div>
                <div style={{ fontSize:12, color:T.green, marginTop:2 }}>Verified {fmtDT(p.finishDate)}</div>
              </div>
            )}

            {/* Assigned / Created */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
              {[
                { label:"Assigned To", user:assignee },
                { label:"Created By",  user:creator  },
              ].map(row=>(
                <div key={row.label} style={{ background:T.bg, borderRadius:10, padding:12 }}>
                  <div style={{ fontSize:11, color:T.slateL, fontWeight:700, marginBottom:6, textTransform:"uppercase", letterSpacing:".6px" }}>{row.label}</div>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <Avatar user={row.user} size={28} />
                    <span style={{ fontSize:13, fontWeight:700, color:T.txt }}>{row.user?.name}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Location */}
            <div style={{ marginBottom:14 }}>
              <div style={{ fontSize:11, color:T.slateL, fontWeight:700, marginBottom:6, textTransform:"uppercase", letterSpacing:".6px" }}>Location</div>
              <div style={{ background:T.bg, borderRadius:10, overflow:"hidden", border:`1px solid ${T.border}` }}>
                <div style={{ padding:12 }}>
                  <div style={{ fontSize:13, color:T.txt, marginBottom:8, lineHeight:1.4 }}>📍 {p.location.address}</div>
                  <div style={{ display:"flex", gap:8 }}>
                    <a href={`https://www.openstreetmap.org/?mlat=${p.location.lat}&mlon=${p.location.lng}&zoom=16`} target="_blank" rel="noreferrer"
                      style={{ background:T.navyMid, color:"#fff", padding:"6px 14px", borderRadius:6, fontSize:12, fontWeight:700, textDecoration:"none" }}>
                      OpenStreetMap →
                    </a>
                    <a href={`https://maps.apple.com/?q=${encodeURIComponent(p.location.address)}`} target="_blank" rel="noreferrer"
                      style={{ background:T.bg, color:T.navyMid, padding:"6px 14px", borderRadius:6, fontSize:12, fontWeight:700, textDecoration:"none", border:`1px solid ${T.border}` }}>
                      Apple Maps →
                    </a>
                  </div>
                </div>
                {/* Embedded static OSM iframe */}
                <div style={{ height:140, overflow:"hidden" }}>
                  <iframe
                    title="map"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${p.location.lng-.008},${p.location.lat-.005},${p.location.lng+.008},${p.location.lat+.005}&layer=mapnik&marker=${p.location.lat},${p.location.lng}`}
                    style={{ width:"100%", height:140, border:"none", pointerEvents:"none" }}
                  />
                </div>
              </div>
            </div>

            {/* Description */}
            <div style={{ marginBottom:14 }}>
              <div style={{ fontSize:11, color:T.slateL, fontWeight:700, marginBottom:6, textTransform:"uppercase", letterSpacing:".6px" }}>Description</div>
              <div style={{ background:T.bg, borderRadius:10, padding:12, fontSize:14, color:T.txt, lineHeight:1.65 }}>{p.description}</div>
            </div>

            {/* VIN / SKU */}
            {(p.vin||p.sku) && (
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
                {p.vin && <div style={{ background:T.bg, borderRadius:10, padding:12 }}>
                  <div style={{ fontSize:11, color:T.slateL, fontWeight:700, marginBottom:4, textTransform:"uppercase", letterSpacing:".6px" }}>VIN</div>
                  <div style={{ fontSize:12, fontFamily:"monospace", color:T.txt, wordBreak:"break-all" }}>{p.vin}</div>
                </div>}
                {p.sku && <div style={{ background:T.bg, borderRadius:10, padding:12 }}>
                  <div style={{ fontSize:11, color:T.slateL, fontWeight:700, marginBottom:4, textTransform:"uppercase", letterSpacing:".6px" }}>SKU</div>
                  <div style={{ fontSize:12, fontFamily:"monospace", color:T.txt }}>{p.sku}</div>
                </div>}
              </div>
            )}

            {/* Timeline */}
            <div style={{ background:T.bg, borderRadius:10, padding:12, marginBottom:14 }}>
              <div style={{ fontSize:11, color:T.slateL, fontWeight:700, marginBottom:10, textTransform:"uppercase", letterSpacing:".6px" }}>Timeline</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                {[["Created",fmtDT(p.createdAt)],["Due",p.dueDate?fmtDate(p.dueDate):"—"],["Started",fmtDT(p.startDate)],["Completed",fmtDT(p.finishDate)]].map(([l,v])=>(
                  <div key={l}>
                    <div style={{ fontSize:11, color:T.slateL }}>{l}</div>
                    <div style={{ fontSize:12, fontWeight:700, color:T.txt, marginTop:1 }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Employee Actions */}
            {isAssigned && !p.startDate && p.status==="PENDING" && !p.pendingApproval && (
              <Btn onClick={startProject} full variant="primary">▶ Start Project</Btn>
            )}
            {isAssigned && p.status==="IN_PROGRESS" && !p.submittedComplete && (
              <Btn onClick={submitComplete} full variant="success">🏁 Submit for Completion Review</Btn>
            )}
            {isAssigned && p.submittedComplete && !p.adminVerified && (
              <div style={{ background:T.purpleL, border:`1px solid #d8b4fe`, borderRadius:10, padding:12, textAlign:"center" }}>
                <div style={{ fontWeight:700, color:T.purpleT, fontSize:13 }}>⏳ Submitted — awaiting admin verification</div>
              </div>
            )}
          </div>
        )}

        {/* ── MESSAGES TAB ── */}
        {tab==="messages" && (
          <div style={{ height:"calc(100vh - 300px)", display:"flex", flexDirection:"column" }}>
            <MessageThread messages={p.messages} users={users} currentUser={currentUser} onSend={sendMsg} />
          </div>
        )}

        {/* ── PARTS TAB ── */}
        {tab==="parts" && (
          <PartsLog parts={p.parts} users={users} currentUser={currentUser} onAdd={addPart}
            readonly={!isAssigned && !isAdmin} />
        )}

        {/* ── PHOTOS TAB ── */}
        {tab==="photos" && (
          <>
            <div style={{ fontSize:12, color:T.slateL, marginBottom:10 }}>
              Images are compressed client-side before storage. Tap any photo to enlarge.
            </div>
            <ImageUploader images={p.images} onUpload={addImg} readonly={!isAssigned && !isAdmin} />
          </>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  CREATE / REQUEST PROJECT MODAL
// ═══════════════════════════════════════════════════════════════
function CreateModal({ users, currentUser, onSave, onClose }) {
  const isAdmin = currentUser.role==="ADMIN";
  const employees = users.filter(u=>u.role==="EMPLOYEE");
  const [step, setStep] = useState(1); // 1=basic, 2=location, 3=details
  const [form, setForm] = useState({
    name:"", description:"", priority:"MEDIUM",
    assignedTo: isAdmin ? (employees[0]?.id||"") : currentUser.id,
    vin:"", sku:"", dueDate:"",
    location:{ address:"", lat:38.245, lng:-78.109 },
  });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const canNext1 = form.name && form.description;
  const canNext2 = form.location.address;
  const canSave  = canNext1 && canNext2;

  const doSave = () => {
    const project = {
      id:uid(), name:form.name, description:form.description,
      location:form.location,
      priority: isAdmin ? form.priority : "MEDIUM",
      status:"PENDING",
      assignedTo: isAdmin ? form.assignedTo : currentUser.id,
      createdBy:currentUser.id,
      vin:form.vin||null, sku:form.sku||null,
      dueDate:form.dueDate||null,
      startDate:null, finishDate:null,
      parts:[], messages:[], images:[],
      submittedComplete:false, adminVerified:false,
      pendingApproval:!isAdmin,
      createdAt:new Date().toISOString(),
    };
    if (!isAdmin) {
      project.messages = [{ id:uid(), from:currentUser.id, text:"📋 New job request submitted for admin approval.", ts:new Date().toISOString() }];
    }
    onSave(project);
  };

  const STEPS = ["Basic Info","Location","Details"];

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.55)", zIndex:200, display:"flex", flexDirection:"column", justifyContent:"flex-end" }}>
      <div style={{ background:"#fff", borderRadius:"18px 18px 0 0", maxHeight:"92vh", display:"flex", flexDirection:"column" }}>
        {/* Header */}
        <div style={{ padding:"16px 16px 12px", borderBottom:`1px solid ${T.border}`, flexShrink:0 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
            <div>
              <div style={{ fontSize:16, fontWeight:800, color:T.txt }}>{isAdmin ? "Create Project" : "Request a Job"}</div>
              {!isAdmin && <div style={{ fontSize:12, color:T.slate }}>Will be sent to admin for approval</div>}
            </div>
            <button onClick={onClose} style={{ background:T.bg, border:"none", borderRadius:"50%", width:32, height:32, cursor:"pointer", fontSize:17, color:T.slate }}>✕</button>
          </div>
          {/* Step indicator */}
          <div style={{ display:"flex", gap:6, alignItems:"center" }}>
            {STEPS.map((s,i)=>(
              <div key={s} style={{ display:"flex", alignItems:"center", gap:6 }}>
                <div style={{ width:22, height:22, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700,
                  background: step>i+1?T.green:step===i+1?T.navyMid:"#e2e8f0",
                  color: step>=i+1?"#fff":T.slateL }}>
                  {step>i+1 ? "✓" : i+1}
                </div>
                <span style={{ fontSize:11, color:step===i+1?T.navyMid:T.slateL, fontWeight:step===i+1?700:400 }}>{s}</span>
                {i<STEPS.length-1 && <div style={{ width:20, height:1, background:T.border }} />}
              </div>
            ))}
          </div>
        </div>

        {/* Body */}
        <div style={{ flex:1, overflowY:"auto", padding:16 }}>
          {step===1 && (
            <>
              <Inp label="Project Name" value={form.name} onChange={v=>set("name",v)} placeholder="e.g. HVAC Repair – Bldg B" req />
              <Txta label="Project Description" value={form.description} onChange={v=>set("description",v)} placeholder="Describe the work needed in detail…" rows={4} />
              {isAdmin && (
                <>
                  <Sel label="Priority" value={form.priority} onChange={v=>set("priority",v)} options={[
                    {value:"HIGH",label:"🔴 HIGH – Urgent"},
                    {value:"MEDIUM",label:"🟡 MEDIUM – Standard"},
                    {value:"LOW",label:"🟢 LOW – When possible"},
                  ]} />
                  <Sel label="Assign To" value={form.assignedTo} onChange={v=>set("assignedTo",v)}
                    options={employees.map(u=>({value:u.id,label:u.name}))} req />
                </>
              )}
              <Inp label="Due Date" value={form.dueDate} onChange={v=>set("dueDate",v)} type="date" />
            </>
          )}

          {step===2 && (
            <>
              <div style={{ fontSize:13, color:T.txtSub, marginBottom:14, background:T.bg, borderRadius:8, padding:10, lineHeight:1.5 }}>
                Search for an address below, <strong>or</strong> drop a pin directly on the map by tapping.
              </div>
              <AddressSearch onSelect={loc=>set("location",loc)} />
              {form.location.address && (
                <div style={{ fontSize:12, color:T.green, fontWeight:700, marginBottom:10 }}>
                  ✓ {form.location.address.slice(0,70)}{form.location.address.length>70?"…":""}
                </div>
              )}
              <MapPicker lat={form.location.lat} lng={form.location.lng}
                onPick={loc=>set("location",loc)} />
              <div style={{ fontSize:11, color:T.slateL, marginTop:8 }}>
                📍 {form.location.lat?.toFixed(5)}, {form.location.lng?.toFixed(5)}
              </div>
            </>
          )}

          {step===3 && (
            <>
              <div style={{ background:T.bg, borderRadius:10, padding:12, marginBottom:14 }}>
                <div style={{ fontSize:12, color:T.slateL, fontWeight:700, marginBottom:6 }}>SUMMARY</div>
                <div style={{ fontSize:14, fontWeight:800, color:T.txt, marginBottom:2 }}>{form.name}</div>
                <div style={{ fontSize:13, color:T.slate }}>📍 {form.location.address?.split(",")[0]}</div>
                {isAdmin && <div style={{ marginTop:4 }}><PriBadge p={form.priority} /></div>}
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                <Inp label="VIN (optional)" value={form.vin} onChange={v=>set("vin",v)} placeholder="Vehicle VIN" mono />
                <Inp label="SKU (optional)" value={form.sku} onChange={v=>set("sku",v)} placeholder="Part SKU" mono />
              </div>
              <div style={{ background:T.amberL, border:`1px solid #fcd34d`, borderRadius:10, padding:12, fontSize:13, color:T.amberT, lineHeight:1.5 }}>
                💡 You can upload photos and log parts after the project is created.
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding:16, borderTop:`1px solid ${T.border}`, flexShrink:0, display:"flex", gap:10 }}>
          {step>1 && <Btn onClick={()=>setStep(s=>s-1)} variant="ghost" style={{ flex:1 }}>← Back</Btn>}
          {step<3
            ? <Btn onClick={()=>setStep(s=>s+1)} disabled={step===1?!canNext1:!canNext2} style={{ flex:2 }}>Next →</Btn>
            : <Btn onClick={doSave} disabled={!canSave} variant={isAdmin?"primary":"accent"} style={{ flex:2 }}>
                {isAdmin ? "Create Project" : "Submit Request"}
              </Btn>
          }
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  DASHBOARD
// ═══════════════════════════════════════════════════════════════
function Dashboard({ projects, users, currentUser, onSelect }) {
  const [range, setRange] = useState("week");
  const [calDate, setCalDate] = useState(null);
  const [showCal, setShowCal] = useState(false);
  const isAdmin = currentUser.role==="ADMIN";

  const mine = projects.filter(p => isAdmin || p.assignedTo===currentUser.id);
  const active = mine.filter(p => p.status!=="COMPLETED");
  const now = new Date();

  const displayed = active.filter(p => {
    if (calDate) {
      if (!p.dueDate) return false;
      return new Date(p.dueDate).toDateString()===new Date(calDate).toDateString();
    }
    if (!p.dueDate) return range==="month";
    const diff = (new Date(p.dueDate)-now)/86400000;
    if (range==="day")   return diff>=-1 && diff<1;
    if (range==="week")  return diff>=-1 && diff<7;
    return diff>=-1 && diff<31;
  }).sort((a,b)=>{ const pm={HIGH:0,MEDIUM:1,LOW:2}; return pm[a.priority]-pm[b.priority]; });

  const awaitVerify   = projects.filter(p=>p.submittedComplete&&!p.adminVerified&&p.status!=="COMPLETED");
  const pendingApproval = projects.filter(p=>p.pendingApproval);

  const stats = isAdmin ? [
    { l:"Active",     v:projects.filter(p=>p.status==="IN_PROGRESS").length,       c:T.navyMid },
    { l:"Pending",    v:projects.filter(p=>p.status==="PENDING").length,            c:T.amber   },
    { l:"Review",     v:awaitVerify.length,                                         c:T.purple  },
    { l:"Done",       v:projects.filter(p=>p.status==="COMPLETED").length,          c:T.green   },
  ] : [
    { l:"Active",     v:mine.filter(p=>p.status==="IN_PROGRESS").length,            c:T.navyMid },
    { l:"Pending",    v:mine.filter(p=>p.status==="PENDING").length,                c:T.amber   },
    { l:"Done",       v:mine.filter(p=>p.status==="COMPLETED").length,              c:T.green   },
  ];

  return (
    <div style={{ padding:16, paddingBottom:120 }}>
      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:`repeat(${stats.length},1fr)`, gap:8, marginBottom:16 }}>
        {stats.map(s=>(
          <div key={s.l} style={{ background:T.bgCard, border:`1px solid ${T.border}`, borderRadius:10, padding:"10px 8px", textAlign:"center" }}>
            <div style={{ fontSize:26, fontWeight:900, color:s.c, lineHeight:1 }}>{s.v}</div>
            <div style={{ fontSize:11, color:T.slateL, marginTop:3, fontWeight:600, textTransform:"uppercase", letterSpacing:".5px" }}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* Alert: jobs needing admin verification */}
      {isAdmin && awaitVerify.length>0 && (
        <AlertBanner color={T.purpleT} bg={T.purpleL} border="#d8b4fe" icon="⏳" title={`${awaitVerify.length} job${awaitVerify.length>1?"s":""} awaiting your verification`}>
          {awaitVerify.map(p=>(
            <div key={p.id} onClick={()=>onSelect(p)} style={{ fontSize:13, color:T.purple, cursor:"pointer", padding:"3px 0", fontWeight:600 }}>→ {p.name}</div>
          ))}
        </AlertBanner>
      )}
      {/* Alert: employee job requests */}
      {isAdmin && pendingApproval.length>0 && (
        <AlertBanner color={T.amberT} bg={T.amberL} border="#fcd34d" icon="📋" title={`${pendingApproval.length} employee job request${pendingApproval.length>1?"s":""} need approval`}>
          {pendingApproval.map(p=>(
            <div key={p.id} onClick={()=>onSelect(p)} style={{ fontSize:13, color:T.amber, cursor:"pointer", padding:"3px 0", fontWeight:600 }}>→ {p.name}</div>
          ))}
        </AlertBanner>
      )}

      {/* Calendar */}
      <Card style={{ marginBottom:12 }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:showCal?12:0 }}>
          <span style={{ fontWeight:800, color:T.txt, fontSize:14 }}>📅 Calendar</span>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            {calDate && <button onClick={()=>setCalDate(null)} style={{ fontSize:11, color:T.slate, background:T.bg, border:`1px solid ${T.border}`, borderRadius:5, padding:"2px 8px", cursor:"pointer" }}>Clear</button>}
            <button onClick={()=>setShowCal(v=>!v)} style={{ fontSize:12, color:T.navyMid, background:"none", border:"none", cursor:"pointer", fontWeight:700 }}>
              {showCal?"Hide ▲":"Show ▼"}
            </button>
          </div>
        </div>
        {showCal && (
          <CalendarView projects={projects} currentUser={currentUser}
            onSelectDate={d=>{ setCalDate(d); setShowCal(false); }} selectedDate={calDate} />
        )}
        {calDate && !showCal && (
          <div style={{ fontSize:12, color:T.navyMid, fontWeight:700, marginTop:4 }}>Showing: {fmtShort(calDate)}</div>
        )}
      </Card>

      {/* Project list */}
      <SecHead title={calDate ? `Jobs on ${fmtShort(calDate)}` : "My Jobs"}
        action={!calDate && (
          <div style={{ display:"flex", gap:4 }}>
            {["day","week","month"].map(r=>(
              <button key={r} onClick={()=>setRange(r)}
                style={{ padding:"4px 10px", borderRadius:6, border:"none", fontSize:12, fontWeight:700, cursor:"pointer",
                  background:range===r?T.navyMid:T.bg, color:range===r?"#fff":T.slate }}>
                {r.charAt(0).toUpperCase()+r.slice(1)}
              </button>
            ))}
          </div>
        )}
      />
      {displayed.length===0 ? (
        <div style={{ textAlign:"center", padding:"36px 16px", color:T.slateL }}>
          <div style={{ fontSize:36, marginBottom:8 }}>🎉</div>
          <div style={{ fontSize:14, fontWeight:700 }}>No jobs scheduled for this {calDate?"date":range}</div>
          <div style={{ fontSize:12, marginTop:4 }}>You're all clear!</div>
        </div>
      ) : (
        displayed.map(p=><ProjectCard key={p.id} project={p} users={users} onClick={()=>onSelect(p)} />)
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  ARCHIVE / ALL PROJECTS
// ═══════════════════════════════════════════════════════════════
function ArchiveView({ projects, users, currentUser, onSelect }) {
  const [search, setSearch] = useState("");
  const [sf, setSf] = useState("ALL");
  const isAdmin = currentUser.role==="ADMIN";

  const visible = projects.filter(p => {
    if (!isAdmin && p.assignedTo!==currentUser.id) return false;
    if (sf!=="ALL" && p.status!==sf) return false;
    const q = search.toLowerCase();
    if (!q) return true;
    return p.name.toLowerCase().includes(q) ||
           p.location.address.toLowerCase().includes(q) ||
           p.description.toLowerCase().includes(q) ||
           (p.vin||"").toLowerCase().includes(q) ||
           (p.sku||"").toLowerCase().includes(q);
  }).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));

  const filters = ["ALL","PENDING","IN_PROGRESS","AWAITING_APPROVAL","COMPLETED"];

  return (
    <div style={{ padding:16, paddingBottom:120 }}>
      <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search by name, address, VIN, SKU…"
        style={{ width:"100%", padding:"10px 14px", border:`1px solid ${T.border}`, borderRadius:9, fontSize:14, background:T.bg, boxSizing:"border-box", outline:"none", marginBottom:10 }} />
      <div style={{ display:"flex", gap:6, marginBottom:14, overflowX:"auto", paddingBottom:4 }}>
        {filters.map(f=>(
          <button key={f} onClick={()=>setSf(f)}
            style={{ padding:"5px 12px", borderRadius:20, border:"none", fontSize:11, fontWeight:800, cursor:"pointer", whiteSpace:"nowrap",
              background:sf===f?T.navy:"#f1f5f9", color:sf===f?"#fff":T.slate }}>
            {f==="ALL"?"All":STA[f]?.label||f}
          </button>
        ))}
      </div>
      <div style={{ fontSize:12, color:T.slateL, marginBottom:10 }}>{visible.length} project{visible.length!==1?"s":""}</div>
      {visible.map(p=><ProjectCard key={p.id} project={p} users={users} onClick={()=>onSelect(p)} compact />)}
      {visible.length===0 && <div style={{ textAlign:"center", padding:"40px 0", color:T.slateL, fontSize:14 }}>No projects match this filter.</div>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  TEAM VIEW (ADMIN)
// ═══════════════════════════════════════════════════════════════
function TeamView({ projects, users, currentUser, onSelect }) {
  const employees = users.filter(u=>u.role==="EMPLOYEE");
  return (
    <div style={{ padding:16, paddingBottom:120 }}>
      {employees.map(emp => {
        const emp_projects = projects.filter(p=>p.assignedTo===emp.id);
        const active = emp_projects.filter(p=>p.status!=="COMPLETED");
        const done   = emp_projects.filter(p=>p.status==="COMPLETED").length;
        return (
          <div key={emp.id} style={{ marginBottom:24 }}>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
              <Avatar user={emp} size={40} />
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:800, color:T.txt, fontSize:15 }}>{emp.name}</div>
                <div style={{ fontSize:12, color:T.slate }}>{emp.email}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:18, fontWeight:900, color:T.navyMid }}>{active.length}</div>
                <div style={{ fontSize:10, color:T.slateL, fontWeight:700 }}>ACTIVE</div>
              </div>
            </div>
            {active.length===0
              ? <div style={{ background:T.bg, borderRadius:8, padding:12, fontSize:13, color:T.slateL, textAlign:"center" }}>No active assignments</div>
              : active.sort((a,b)=>{const pm={HIGH:0,MEDIUM:1,LOW:2};return pm[a.priority]-pm[b.priority];})
                      .map(p=><ProjectCard key={p.id} project={p} users={users} onClick={()=>onSelect(p)} compact />)
            }
            {done>0 && <div style={{ fontSize:12, color:T.slateL, textAlign:"right", marginTop:-4 }}>{done} completed job{done!==1?"s":""}</div>}
            <Divider my={8} />
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  PROFILE
// ═══════════════════════════════════════════════════════════════
function ProfileView({ projects, currentUser, onLogout }) {
  const isAdmin = currentUser.role==="ADMIN";
  const myProjects = projects.filter(p => isAdmin ? p.createdBy===currentUser.id : p.assignedTo===currentUser.id);
  return (
    <div style={{ padding:16, paddingBottom:120 }}>
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", padding:"28px 0 20px" }}>
        <Avatar user={currentUser} size={72} />
        <div style={{ fontSize:22, fontWeight:800, color:T.txt, marginTop:14 }}>{currentUser.name}</div>
        <div style={{ fontSize:14, color:T.slate, marginTop:2 }}>{currentUser.email}</div>
        <div style={{ marginTop:10, background:isAdmin?T.navyMid:T.accentL, color:isAdmin?"#fff":T.accent,
          padding:"4px 14px", borderRadius:20, fontSize:13, fontWeight:800 }}>
          {isAdmin ? "🔑 Administrator" : "👷 Field Employee"}
        </div>
      </div>
      <Divider />
      <div style={{ background:T.bg, borderRadius:12, padding:14, marginBottom:16 }}>
        <div style={{ fontSize:11, color:T.slateL, fontWeight:700, marginBottom:12, textTransform:"uppercase", letterSpacing:".6px" }}>Activity</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, textAlign:"center" }}>
          {[
            { l:"Active", v:myProjects.filter(p=>p.status==="IN_PROGRESS").length },
            { l:"Done",   v:myProjects.filter(p=>p.status==="COMPLETED").length   },
            { l:"Total",  v:myProjects.length },
          ].map(s=>(
            <div key={s.l}>
              <div style={{ fontSize:28, fontWeight:900, color:T.navyMid }}>{s.v}</div>
              <div style={{ fontSize:11, color:T.slateL, fontWeight:600, textTransform:"uppercase", letterSpacing:".5px" }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ background:T.bg, borderRadius:12, padding:14, marginBottom:20 }}>
        <div style={{ fontSize:11, color:T.slateL, fontWeight:700, marginBottom:10, textTransform:"uppercase", letterSpacing:".6px" }}>About FieldOps</div>
        <div style={{ fontSize:13, color:T.txtSub, lineHeight:1.6 }}>
          This app runs as a Progressive Web App (PWA) in Safari on iPhone and iPad. To install: tap the Share button in Safari, then "Add to Home Screen". The app will work like a native app — full screen, offline-capable with service worker caching.
        </div>
      </div>
      <button onClick={onLogout}
        style={{ width:"100%", padding:13, background:T.redL, color:T.redT, border:`1px solid #fca5a5`, borderRadius:10, fontSize:14, fontWeight:800, cursor:"pointer" }}>
        Sign Out
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  LOGIN
// ═══════════════════════════════════════════════════════════════
function Login({ users, onLogin }) {
  const [email, setEmail] = useState(""), [pass, setPass] = useState(""), [err, setErr] = useState("");

  const doLogin = () => {
    const user = users.find(u=>u.email.toLowerCase()===email.toLowerCase().trim());
    if (!user) { setErr("No account found with that email."); return; }
    if (!pass) { setErr("Please enter your password."); return; }
    // In production: verify against hashed password in Supabase/Firebase Auth
    onLogin(user);
  };

  const DEMOS = [
    { email:"admin@fieldops.co",  label:"Marcus Webb (Admin)" },
    { email:"admin2@fieldops.co", label:"Jordan Lee (Admin)"  },
    { email:"sam@fieldops.co",    label:"Sam Rivera (Employee)" },
    { email:"priya@fieldops.co",  label:"Priya Nair (Employee)" },
  ];

  return (
    <div style={{ minHeight:"100vh", background:T.navy, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24, fontFamily:"-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <div style={{ width:"100%", maxWidth:380 }}>
        <div style={{ textAlign:"center", marginBottom:36 }}>
          <div style={{ fontSize:48, marginBottom:8 }}>🔧</div>
          <div style={{ fontSize:28, fontWeight:900, color:"#e8f0fe", letterSpacing:"-1px" }}>FieldOps</div>
          <div style={{ fontSize:14, color:"#64748b", marginTop:4, fontWeight:500 }}>Private Project Management Portal</div>
        </div>
        <div style={{ background:"#1e293b", borderRadius:16, padding:24 }}>
          <Inp label="Email" value={email} onChange={setEmail} placeholder="you@yourcompany.com" type="email" />
          <div style={{ marginBottom:16 }}>
            <label style={{ display:"block", fontSize:12, fontWeight:700, color:"#94a3b8", marginBottom:5, textTransform:"uppercase", letterSpacing:".6px" }}>Password</label>
            <input type="password" value={pass} onChange={e=>setPass(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doLogin()}
              placeholder="••••••••" style={{ width:"100%", padding:"12px 14px", borderRadius:10, border:"1px solid #334155",
                background:T.navy, color:"#e8f0fe", fontSize:15, boxSizing:"border-box", outline:"none" }} />
          </div>
          {err && <div style={{ color:"#f87171", fontSize:13, marginBottom:12, background:"rgba(239,68,68,.1)", padding:"8px 12px", borderRadius:8 }}>{err}</div>}
          <button onClick={doLogin}
            style={{ width:"100%", padding:14, background:T.accent, color:"#fff", border:"none", borderRadius:10, fontSize:15, fontWeight:800, cursor:"pointer", letterSpacing:".3px" }}>
            Sign In
          </button>

          {/* Demo shortcuts */}
          <div style={{ marginTop:18, background:T.navy, borderRadius:10, padding:12 }}>
            <div style={{ fontSize:11, color:"#64748b", marginBottom:8, fontWeight:700, textTransform:"uppercase", letterSpacing:".6px" }}>Demo — any password works</div>
            {DEMOS.map(d=>(
              <div key={d.email} onClick={()=>{ setEmail(d.email); setPass("demo"); }}
                style={{ fontSize:13, color:"#60a5fa", cursor:"pointer", padding:"4px 0", fontWeight:600 }}>
                → {d.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  ROOT APP
// ═══════════════════════════════════════════════════════════════
export default function App() {
  const [user, setUser]           = useState(null);
  const [projects, setProjects]   = useState(SEED_PROJECTS);
  const [users]                   = useState(SEED_USERS);
  const [tab, setTab]             = useState("dashboard");
  const [selected, setSelected]   = useState(null);
  const [showCreate, setShowCreate] = useState(false);

  const updateProject = useCallback(updated => {
    setProjects(ps => ps.map(p => p.id===updated.id ? updated : p));
    setSelected(updated);
  }, []);

  const saveProject = useCallback(project => {
    setProjects(ps => [project, ...ps]);
    setShowCreate(false);
    setSelected(project);
    setTab("archive");
  }, []);

  if (!user) return <Login users={users} onLogin={setUser} />;

  const isAdmin = user.role==="ADMIN";

  // Project detail full-screen
  if (selected) return (
    <div style={{ maxWidth:500, margin:"0 auto", height:"100vh", overflow:"hidden", fontFamily:"-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <ProjectDetail project={selected} users={users} currentUser={user}
        onBack={()=>setSelected(null)} onUpdate={updateProject} />
    </div>
  );

  const NAV = [
    { id:"dashboard", label:"Dashboard", icon:"🏠" },
    ...(isAdmin ? [{ id:"team", label:"Team", icon:"👥" }] : []),
    { id:"archive",   label:"All Jobs",   icon:"📁" },
    { id:"profile",   label:"Profile",    icon:"👤" },
  ];

  // Notification dots
  const awaitVerify = projects.filter(p=>p.submittedComplete&&!p.adminVerified&&p.status!=="COMPLETED");
  const pendingApproval = projects.filter(p=>p.pendingApproval);
  const totalAlerts = awaitVerify.length + pendingApproval.length;

  return (
    <div style={{ maxWidth:500, margin:"0 auto", height:"100vh", display:"flex", flexDirection:"column",
      background:T.bg, fontFamily:"-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>

      {/* Top bar */}
      <div style={{ background:T.navy, padding:"11px 16px", display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 }}>
        <div>
          <div style={{ fontSize:14, fontWeight:900, color:"#e8f0fe", letterSpacing:"1.5px" }}>FIELDOPS</div>
          <div style={{ fontSize:10, color:"#475569", fontWeight:600 }}>{isAdmin?"Administrator":"Employee"} Portal</div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <button onClick={()=>setShowCreate(true)}
            style={{ background:T.accent, color:"#fff", border:"none", borderRadius:8, padding:"7px 14px", fontSize:13, fontWeight:800, cursor:"pointer" }}>
            {isAdmin ? "+ New Job" : "+ Request"}
          </button>
          <Avatar user={user} size={32} />
        </div>
      </div>

      {/* Page label */}
      <div style={{ background:"#fff", borderBottom:`1px solid ${T.border}`, padding:"7px 16px", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <span style={{ fontSize:11, fontWeight:700, color:T.slateL, textTransform:"uppercase", letterSpacing:".8px" }}>
          {NAV.find(n=>n.id===tab)?.label}
        </span>
        {isAdmin && totalAlerts>0 && (
          <span style={{ background:T.red, color:"#fff", fontSize:11, fontWeight:800, padding:"2px 8px", borderRadius:20 }}>
            {totalAlerts} alert{totalAlerts>1?"s":""}
          </span>
        )}
      </div>

      {/* Main content */}
      <div style={{ flex:1, overflowY:"auto" }}>
        {tab==="dashboard" && <Dashboard projects={projects} users={users} currentUser={user} onSelect={setSelected} />}
        {tab==="team"      && isAdmin && <TeamView projects={projects} users={users} currentUser={user} onSelect={setSelected} />}
        {tab==="archive"   && <ArchiveView projects={projects} users={users} currentUser={user} onSelect={setSelected} />}
        {tab==="profile"   && <ProfileView projects={projects} currentUser={user} onLogout={()=>setUser(null)} />}
      </div>

      {/* Bottom nav */}
      <div style={{ background:"#fff", borderTop:`1px solid ${T.border}`, display:"flex", flexShrink:0,
        paddingBottom:"env(safe-area-inset-bottom,0px)" }}>
        {NAV.map(n => (
          <button key={n.id} onClick={()=>setTab(n.id)}
            style={{ flex:1, padding:"9px 4px", border:"none", background:"transparent", cursor:"pointer",
              display:"flex", flexDirection:"column", alignItems:"center", gap:2, position:"relative",
              borderTop: tab===n.id?`2.5px solid ${T.navyMid}`:`2.5px solid transparent` }}>
            <span style={{ fontSize:20 }}>{n.icon}</span>
            <span style={{ fontSize:10, fontWeight:tab===n.id?800:500, color:tab===n.id?T.navyMid:T.slateL }}>
              {n.label}
            </span>
            {n.id==="dashboard" && isAdmin && totalAlerts>0 && (
              <div style={{ position:"absolute", top:7, right:"25%", width:8, height:8, borderRadius:"50%", background:T.red }} />
            )}
          </button>
        ))}
      </div>

      {showCreate && <CreateModal users={users} currentUser={user} onSave={saveProject} onClose={()=>setShowCreate(false)} />}
    </div>
  );
}
