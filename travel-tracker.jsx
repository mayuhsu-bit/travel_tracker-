tsx// @ts-nocheck

import { useState, useEffect, useCallback } from "react";

// ─── ICONS ───────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 18, stroke = "currentColor", fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Icons = {
  plane: "M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z",
  map: "M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7",
  wallet: "M21 12V7H5a2 2 0 010-4h14v4M21 12v5H8a2 2 0 000 4h13v-4M21 12H8",
  users: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75M9 11a4 4 0 100-8 4 4 0 000 8z",
  plus: "M12 5v14M5 12h14",
  trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
  edit: "M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z",
  x: "M18 6L6 18M6 6l12 12",
  check: "M20 6L9 17l-5-5",
  currency: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93V18h-2v1.93C7.06 19.44 4.56 16.94 4.07 14H6v-2H4.07C4.56 9.06 7.06 6.56 10 6.07V8h2V6.07c2.94.49 5.44 2.99 5.93 5.93H16v2h1.93c-.49 2.94-2.99 5.44-5.93 5.93z",
  split: "M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5",
  pin: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0zM12 10a1 1 0 100-2 1 1 0 000 2z",
  note: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8",
  sun: "M12 3v1M12 20v1M4.22 4.22l.71.71M19.07 19.07l.71.71M3 12h1M20 12h1M4.22 19.78l.71-.71M19.07 4.93l.71-.71M12 8a4 4 0 100 8 4 4 0 000-8z",
  moon: "M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z",
  refresh: "M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15",
};

// ─── CURRENCY UTILS ──────────────────────────────────────────────────────────
const DEFAULT_RATE = 4.55; // 1 JPY ≈ 0.22 TWD → 1 TWD ≈ 4.55 JPY

function jpyToTwd(jpy, rate) { return jpy / rate; }
function twdToJpy(twd, rate) { return twd * rate; }

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function uid() { return Math.random().toString(36).slice(2, 9); }
function today() { return new Date().toISOString().slice(0, 10); }

const CATEGORIES = ["🍜 餐飲", "🏨 住宿", "🚌 交通", "🎡 門票", "🛍️ 購物", "💊 醫療", "📱 通訊", "🎁 禮物", "💰 其他"];

// ─── INITIAL STATE ────────────────────────────────────────────────────────────
const STORAGE_KEY = "travel_tracker_v1";

const DEMO = {
  tripName: "日本京都之旅 🌸",
  startDate: "2025-04-01",
  endDate: "2025-04-07",
  members: [
    { id: "m1", name: "小明", color: "#FF6B6B" },
    { id: "m2", name: "小華", color: "#4ECDC4" },
    { id: "m3", name: "小美", color: "#FFD93D" },
  ],
  expenses: [
    { id: "e1", desc: "新幹線票", amount: 14000, currency: "TWD", paidBy: "m1", splitWith: ["m1","m2","m3"], category: "🚌 交通", date: "2025-04-01", note: "" },
    { id: "e2", desc: "京都飯店 3晚", amount: 28000, currency: "TWD", paidBy: "m2", splitWith: ["m1","m2","m3"], category: "🏨 住宿", date: "2025-04-01", note: "" },
    { id: "e3", desc: "嵐山竹林拉麵", amount: 4500, currency: "JPY", paidBy: "m3", splitWith: ["m1","m2","m3"], category: "🍜 餐飲", date: "2025-04-02", note: "超好吃！" },
  ],
  itinerary: [
    { id: "i1", date: "2025-04-01", time: "09:00", title: "抵達關西機場", location: "關西國際機場", mapQuery: "關西國際機場", note: "搭乘 HARUKA 前往京都", category: "✈️ 抵達" },
    { id: "i2", date: "2025-04-02", time: "10:00", title: "嵐山竹林散步", location: "嵐山竹林", mapQuery: "嵐山竹林 京都", note: "早上人少，記得拍照！", category: "🏯 景點" },
    { id: "i3", date: "2025-04-02", time: "14:00", title: "金閣寺參觀", location: "金閣寺", mapQuery: "金閣寺 京都", note: "門票 500円", category: "🏯 景點" },
  ],
  exchangeRate: DEFAULT_RATE,
};

const EMPTY = {
  tripName: "我的旅行",
  startDate: today(),
  endDate: today(),
  members: [],
  expenses: [],
  itinerary: [],
  exchangeRate: DEFAULT_RATE,
};

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch(e) {}
  return null;
}

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(15,10,30,0.7)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:"1rem" }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background:"#0b1a20",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"1.5rem",padding:"2rem",width:"100%",maxWidth:"520px",maxHeight:"90vh",overflowY:"auto",boxShadow:"0 25px 60px rgba(0,0,0,0.5)" }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.5rem" }}>
          <h3 style={{ margin:0,color:"#e0f7fa",fontSize:"1.1rem",fontWeight:700 }}>{title}</h3>
          <button onClick={onClose} style={{ background:"rgba(255,255,255,0.08)",border:"none",borderRadius:"50%",width:32,height:32,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"#aaa" }}>
            <Icon d={Icons.x} size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Pill({ color, label }) {
  return <span style={{ background:color+"22",color,border:`1px solid ${color}44`,borderRadius:"99px",padding:"2px 10px",fontSize:"0.72rem",fontWeight:600,whiteSpace:"nowrap" }}>{label}</span>;
}

function Input({ label, ...props }) {
  return (
    <div style={{ marginBottom:"1rem" }}>
      {label && <label style={{ display:"block",fontSize:"0.8rem",color:"#80cbc4",marginBottom:"0.4rem",fontWeight:600 }}>{label}</label>}
      <input {...props} style={{ width:"100%",background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.12)",borderRadius:"0.75rem",padding:"0.65rem 0.9rem",color:"#e0f7fa",fontSize:"0.9rem",outline:"none",boxSizing:"border-box",...props.style }} />
    </div>
  );
}

function Select({ label, children, ...props }) {
  return (
    <div style={{ marginBottom:"1rem" }}>
      {label && <label style={{ display:"block",fontSize:"0.8rem",color:"#80cbc4",marginBottom:"0.4rem",fontWeight:600 }}>{label}</label>}
      <select {...props} style={{ width:"100%",background:"#0b1a20",border:"1px solid rgba(255,255,255,0.12)",borderRadius:"0.75rem",padding:"0.65rem 0.9rem",color:"#e0f7fa",fontSize:"0.9rem",outline:"none",boxSizing:"border-box",...props.style }}>
        {children}
      </select>
    </div>
  );
}

function Textarea({ label, ...props }) {
  return (
    <div style={{ marginBottom:"1rem" }}>
      {label && <label style={{ display:"block",fontSize:"0.8rem",color:"#80cbc4",marginBottom:"0.4rem",fontWeight:600 }}>{label}</label>}
      <textarea {...props} style={{ width:"100%",background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.12)",borderRadius:"0.75rem",padding:"0.65rem 0.9rem",color:"#e0f7fa",fontSize:"0.9rem",outline:"none",resize:"vertical",boxSizing:"border-box",minHeight:80,...props.style }} />
    </div>
  );
}

function Btn({ children, variant="primary", onClick, style={}, small }) {
  const base = { border:"none",borderRadius:"0.75rem",cursor:"pointer",fontWeight:700,display:"flex",alignItems:"center",gap:"0.4rem",transition:"all 0.15s", padding: small ? "0.4rem 0.8rem":"0.7rem 1.2rem", fontSize: small ? "0.78rem":"0.88rem" };
  const variants = {
    primary: { background:"linear-gradient(135deg,#007a8a,#005f6b)",color:"#fff",boxShadow:"0 4px 12px rgba(0,188,212,0.2)" },
    ghost: { background:"rgba(255,255,255,0.06)",color:"#ccc" },
    danger: { background:"rgba(255,80,80,0.15)",color:"#ff6b6b",border:"1px solid rgba(255,80,80,0.25)" },
    success: { background:"rgba(78,205,196,0.15)",color:"#4ecdc4",border:"1px solid rgba(78,205,196,0.25)" },
  };
  return <button onClick={onClick} style={{...base,...variants[variant],...style}}>{children}</button>;
}

// ─── EXPENSE FORM ─────────────────────────────────────────────────────────────
function ExpenseForm({ members, onSave, onClose, initial, rate }) {
  const [form, setForm] = useState(initial || {
    desc:"", amount:"", currency:"TWD", paidBy: members[0]?.id||"", splitWith: members.map(m=>m.id), category: CATEGORIES[0], date: today(), note:""
  });
  const set = k => v => setForm(f => ({...f,[k]:typeof v==="function"?v(f[k]):v}));

  const toggleSplit = id => setForm(f => ({...f, splitWith: f.splitWith.includes(id) ? f.splitWith.filter(x=>x!==id) : [...f.splitWith,id]}));

  const amtTwd = form.currency==="JPY" ? jpyToTwd(parseFloat(form.amount)||0, rate) : parseFloat(form.amount)||0;

  return (
    <div>
      <Input label="說明" value={form.desc} onChange={e=>set("desc")(e.target.value)} placeholder="例：嵐山午餐" />
      <div style={{ display:"grid",gridTemplateColumns:"1fr auto",gap:"0.5rem",alignItems:"end",marginBottom:"1rem" }}>
        <Input label="金額" type="number" value={form.amount} onChange={e=>set("amount")(e.target.value)} placeholder="0" style={{marginBottom:0}} />
        <div style={{ display:"flex",gap:"0.4rem",paddingBottom:"0.05rem" }}>
          {["TWD","JPY"].map(c=>(
            <button key={c} onClick={()=>set("currency")(c)} style={{ padding:"0.65rem 0.8rem",borderRadius:"0.75rem",border:"1px solid",borderColor:form.currency===c?"#00BCD4":"rgba(255,255,255,0.12)",background:form.currency===c?"rgba(0,188,212,0.1)":"transparent",color:form.currency===c?"#4dd0e1":"#888",fontWeight:700,cursor:"pointer",fontSize:"0.82rem" }}>{c}</button>
          ))}
        </div>
      </div>
      {form.currency==="JPY" && form.amount && (
        <div style={{ background:"rgba(78,205,196,0.08)",border:"1px solid rgba(78,205,196,0.2)",borderRadius:"0.6rem",padding:"0.5rem 0.8rem",marginBottom:"1rem",fontSize:"0.82rem",color:"#4ecdc4" }}>
          ≈ NT$ {amtTwd.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g,",")}（匯率 {rate} JPY/TWD）
        </div>
      )}
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.5rem" }}>
        <Select label="付款人" value={form.paidBy} onChange={e=>set("paidBy")(e.target.value)} style={{marginBottom:0}}>
          {members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
        </Select>
        <Input label="日期" type="date" value={form.date} onChange={e=>set("date")(e.target.value)} style={{marginBottom:0}} />
      </div>
      <div style={{marginBottom:"1rem",marginTop:"1rem"}}>
        <label style={{ display:"block",fontSize:"0.8rem",color:"#80cbc4",marginBottom:"0.4rem",fontWeight:600 }}>分攤成員</label>
        <div style={{ display:"flex",flexWrap:"wrap",gap:"0.5rem" }}>
          {members.map(m=>(
            <button key={m.id} onClick={()=>toggleSplit(m.id)} style={{ padding:"0.4rem 0.9rem",borderRadius:"99px",border:`2px solid ${form.splitWith.includes(m.id)?m.color:"rgba(255,255,255,0.1)"}`,background:form.splitWith.includes(m.id)?m.color+"22":"transparent",color:form.splitWith.includes(m.id)?m.color:"#777",fontWeight:600,cursor:"pointer",fontSize:"0.82rem",transition:"all 0.15s" }}>{m.name}</button>
          ))}
        </div>
      </div>
      <Select label="分類" value={form.category} onChange={e=>set("category")(e.target.value)}>
        {CATEGORIES.map(c=><option key={c}>{c}</option>)}
      </Select>
      <Textarea label="備註" value={form.note} onChange={e=>set("note")(e.target.value)} placeholder="額外說明..." style={{minHeight:60}} />
      <div style={{ display:"flex",gap:"0.75rem",justifyContent:"flex-end",marginTop:"0.5rem" }}>
        <Btn variant="ghost" onClick={onClose}>取消</Btn>
        <Btn onClick={()=>{if(form.desc&&form.amount&&form.paidBy&&form.splitWith.length){onSave({...form,id:initial?.id||uid(),amount:parseFloat(form.amount)});onClose();}}}>儲存支出</Btn>
      </div>
    </div>
  );
}

// ─── ITINERARY FORM ───────────────────────────────────────────────────────────
const ITIN_CATS = ["✈️ 抵達", "🏯 景點", "🍜 餐飲", "🏨 住宿", "🚌 交通", "🛍️ 購物", "🌙 離境", "📌 其他"];
function ItinForm({ onSave, onClose, initial }) {
  const [form, setForm] = useState(initial || { date: today(), time:"09:00", title:"", location:"", mapQuery:"", note:"", category: ITIN_CATS[0] });
  const set = k => e => setForm(f=>({...f,[k]:e.target.value}));

  return (
    <div>
      <div style={{ display:"grid",gridTemplateColumns:"2fr 1fr",gap:"0.5rem" }}>
        <Input label="日期" type="date" value={form.date} onChange={set("date")} style={{marginBottom:0}} />
        <Input label="時間" type="time" value={form.time} onChange={set("time")} style={{marginBottom:0}} />
      </div>
      <div style={{marginTop:"1rem"}}>
        <Input label="行程標題" value={form.title} onChange={set("title")} placeholder="例：嵐山竹林散步" />
      </div>
      <Select label="分類" value={form.category} onChange={set("category")}>
        {ITIN_CATS.map(c=><option key={c}>{c}</option>)}
      </Select>
      <Input label="地點名稱" value={form.location} onChange={set("location")} placeholder="例：嵐山竹林" />
      <Input label="Google Maps 搜尋關鍵字" value={form.mapQuery} onChange={set("mapQuery")} placeholder="例：嵐山竹林 京都（留空則同地點名稱）" />
      <Textarea label="備註" value={form.note} onChange={set("note")} placeholder="備忘、提示..." style={{minHeight:60}} />
      <div style={{ display:"flex",gap:"0.75rem",justifyContent:"flex-end",marginTop:"0.5rem" }}>
        <Btn variant="ghost" onClick={onClose}>取消</Btn>
        <Btn onClick={()=>{if(form.title){onSave({...form,id:initial?.id||uid()});onClose();}}}>儲存行程</Btn>
      </div>
    </div>
  );
}

// ─── SETTLEMENT ───────────────────────────────────────────────────────────────
function Settlement({ members, expenses, rate }) {
  const totals = {};
  members.forEach(m => { totals[m.id] = { paid:0, share:0 }; });

  expenses.forEach(exp => {
    const amtTwd = exp.currency === "JPY" ? jpyToTwd(exp.amount, rate) : exp.amount;
    if (totals[exp.paidBy]) totals[exp.paidBy].paid += amtTwd;
    const per = amtTwd / (exp.splitWith.length || 1);
    exp.splitWith.forEach(id => { if(totals[id]) totals[id].share += per; });
  });

  const balances = members.map(m => ({ ...m, balance: totals[m.id].paid - totals[m.id].share, paid: totals[m.id].paid, share: totals[m.id].share }));

  // Simplified debt settlement
  const debtors = balances.filter(b=>b.balance<-0.5).map(b=>({...b,bal:-b.balance}));
  const creditors = balances.filter(b=>b.balance>0.5).map(b=>({...b,bal:b.balance}));
  const transactions = [];
  let di=0,ci=0;
  const dc = debtors.map(d=>({...d}));
  const cc = creditors.map(c=>({...c}));
  while(di<dc.length && ci<cc.length){
    const amt = Math.min(dc[di].bal, cc[ci].bal);
    transactions.push({ from:dc[di].name, fromColor:dc[di].color, to:cc[ci].name, toColor:cc[ci].color, amount:amt });
    dc[di].bal -= amt; cc[ci].bal -= amt;
    if(dc[di].bal<0.5) di++;
    if(cc[ci].bal<0.5) ci++;
  }

  return (
    <div>
      <div style={{ display:"grid",gap:"0.75rem",marginBottom:"1.5rem" }}>
        {balances.map(b=>(
          <div key={b.id} style={{ background:"rgba(255,255,255,0.04)",borderRadius:"1rem",padding:"1rem 1.2rem",border:"1px solid rgba(255,255,255,0.07)",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
            <div style={{ display:"flex",alignItems:"center",gap:"0.75rem" }}>
              <div style={{ width:36,height:36,borderRadius:"50%",background:b.color,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:800,fontSize:"0.85rem" }}>{b.name[0]}</div>
              <div>
                <div style={{ color:"#e0f7fa",fontWeight:700 }}>{b.name}</div>
                <div style={{ fontSize:"0.75rem",color:"#888" }}>付了 NT${b.paid.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g,",")} · 應分 NT${b.share.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g,",")}</div>
              </div>
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:"1.05rem",fontWeight:800,color:b.balance>=0?"#4ecdc4":"#ff6b6b" }}>
                {b.balance>=0?"+":""}{b.balance.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g,",")}
              </div>
              <div style={{ fontSize:"0.7rem",color:"#888" }}>NT$</div>
            </div>
          </div>
        ))}
      </div>
      {transactions.length > 0 && (
        <>
          <div style={{ color:"#80cbc4",fontSize:"0.82rem",fontWeight:700,marginBottom:"0.75rem",letterSpacing:"0.05em" }}>💸 分帳明細</div>
          <div style={{ display:"grid",gap:"0.6rem" }}>
            {transactions.map((t,i)=>(
              <div key={i} style={{ background:"rgba(255,107,107,0.06)",border:"1px solid rgba(255,107,107,0.15)",borderRadius:"0.85rem",padding:"0.85rem 1.1rem",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
                <div style={{ display:"flex",alignItems:"center",gap:"0.5rem" }}>
                  <span style={{ color:t.fromColor,fontWeight:700 }}>{t.from}</span>
                  <span style={{ color:"#888",fontSize:"0.8rem" }}>→ 付給</span>
                  <span style={{ color:t.toColor,fontWeight:700 }}>{t.to}</span>
                </div>
                <div style={{ fontWeight:800,color:"#FFD93D",fontSize:"1rem" }}>NT${t.amount.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g,",")}</div>
              </div>
            ))}
          </div>
        </>
      )}
      {transactions.length === 0 && (
        <div style={{ textAlign:"center",padding:"2rem",color:"#4ecdc4",fontSize:"0.9rem" }}>✅ 帳目均衡，無需分帳！</div>
      )}
    </div>
  );
}

// ─── CURRENCY PANEL ───────────────────────────────────────────────────────────
function CurrencyPanel({ rate, setRate }) {
  const [twd, setTwd] = useState("");
  const [jpy, setJpy] = useState("");
  const [customRate, setCustomRate] = useState(rate.toString());

  const onTwd = v => { setTwd(v); setJpy(v ? twdToJpy(parseFloat(v)||0, rate).toFixed(0) : ""); };
  const onJpy = v => { setJpy(v); setTwd(v ? jpyToTwd(parseFloat(v)||0, rate).toFixed(2) : ""); };

  return (
    <div>
      <div style={{ background:"rgba(255,217,61,0.06)",border:"1px solid rgba(255,217,61,0.2)",borderRadius:"1rem",padding:"1.25rem",marginBottom:"1.5rem" }}>
        <div style={{ fontSize:"0.82rem",color:"#FFD93D",fontWeight:700,marginBottom:"1rem" }}>⚙️ 匯率設定</div>
        <div style={{ display:"flex",alignItems:"center",gap:"0.75rem" }}>
          <Input label="1 TWD = ? JPY" type="number" value={customRate} onChange={e=>setCustomRate(e.target.value)} style={{marginBottom:0,flex:1}} />
          <Btn onClick={()=>{ const r=parseFloat(customRate); if(r>0) setRate(r); }} style={{marginTop:"1.2rem",whiteSpace:"nowrap"}} small>
            <Icon d={Icons.check} size={14} />更新
          </Btn>
        </div>
        <div style={{ fontSize:"0.76rem",color:"#888",marginTop:"0.5rem" }}>當前：1 TWD ≈ {rate} JPY（1 JPY ≈ NT${(1/rate).toFixed(4)}）</div>
      </div>
      <div style={{ display:"grid",gap:"1rem" }}>
        <div>
          <Input label="台幣 TWD (NT$)" type="number" value={twd} onChange={e=>onTwd(e.target.value)} placeholder="輸入台幣金額" />
          {jpy && <div style={{ textAlign:"center",marginTop:"-0.5rem",marginBottom:"1rem",color:"#4ecdc4",fontWeight:700,fontSize:"1.1rem" }}>= ¥{parseFloat(jpy).toLocaleString()} 日圓</div>}
        </div>
        <div>
          <Input label="日圓 JPY (¥)" type="number" value={jpy} onChange={e=>onJpy(e.target.value)} placeholder="輸入日圓金額" />
          {twd && <div style={{ textAlign:"center",marginTop:"-0.5rem",color:"#FFD93D",fontWeight:700,fontSize:"1.1rem" }}>= NT${parseFloat(twd).toLocaleString()} 台幣</div>}
        </div>
      </div>
      <div style={{ marginTop:"1.5rem",background:"rgba(0,188,212,0.05)",borderRadius:"1rem",padding:"1rem",border:"1px solid rgba(0,188,212,0.08)" }}>
        <div style={{ fontSize:"0.82rem",color:"#80cbc4",fontWeight:700,marginBottom:"0.75rem" }}>常用換算</div>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.4rem" }}>
          {[1000,3000,5000,10000,30000,50000].map(j=>(
            <div key={j} style={{ background:"rgba(255,255,255,0.04)",borderRadius:"0.6rem",padding:"0.5rem 0.75rem",display:"flex",justifyContent:"space-between",fontSize:"0.8rem" }}>
              <span style={{ color:"#888" }}>¥{j.toLocaleString()}</span>
              <span style={{ color:"#4ecdc4",fontWeight:700 }}>NT${(jpyToTwd(j,rate)).toFixed(0)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [data, setData] = useState(() => loadFromStorage() || DEMO);
  const [tab, setTab] = useState("itinerary");
  const [modal, setModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [filterMember, setFilterMember] = useState("all");
  const [search, setSearch] = useState("");
  const [savedToast, setSavedToast] = useState(false);
  const [editingTrip, setEditingTrip] = useState(false);
  const [tripForm, setTripForm] = useState({ tripName: data.tripName, startDate: data.startDate, endDate: data.endDate });

  // ── Auto-save to localStorage whenever data changes ───────────────────────
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setSavedToast(true);
      const t = setTimeout(() => setSavedToast(false), 1800);
      return () => clearTimeout(t);
    } catch(e) {}
  }, [data]);

  const setD = fn => setData(d => fn(d));

  const clearAllData = () => {
    if (window.confirm("確定要清除所有資料，從空白開始嗎？")) {
      setData(EMPTY);
      setModal(null);
    }
  };

  const saveTrip = () => {
    setD(d => ({...d, tripName: tripForm.tripName, startDate: tripForm.startDate, endDate: tripForm.endDate}));
    setEditingTrip(false);
  };

  // ── Members ──────────────────────────────────────────────────────────────
  const [newMember, setNewMember] = useState({ name:"", color:"#00BCD4" });
  const COLORS = ["#FF6B6B","#4ECDC4","#FFD93D","#95E1D3","#F38181","#6C5CE7","#A8E6CF","#FD79A8"];

  const addMember = () => {
    if (!newMember.name.trim()) return;
    setD(d=>({...d, members:[...d.members,{id:uid(),...newMember}]}));
    setNewMember({ name:"", color: COLORS[Math.floor(Math.random()*COLORS.length)] });
  };

  const removeMember = id => setD(d=>({...d, members: d.members.filter(m=>m.id!==id)}));

  // ── Expenses ─────────────────────────────────────────────────────────────
  const addExpense = exp => setD(d=>({...d, expenses:[...d.expenses,exp]}));
  const updateExpense = exp => setD(d=>({...d, expenses: d.expenses.map(e=>e.id===exp.id?exp:e)}));
  const removeExpense = id => setD(d=>({...d, expenses: d.expenses.filter(e=>e.id!==id)}));

  // ── Itinerary ─────────────────────────────────────────────────────────────
  const addItin = it => setD(d=>({...d, itinerary:[...d.itinerary,it].sort((a,b)=>a.date+a.time<b.date+b.time?-1:1)}));
  const updateItin = it => setD(d=>({...d, itinerary: d.itinerary.map(i=>i.id===it.id?it:i)}));
  const removeItin = id => setD(d=>({...d, itinerary: d.itinerary.filter(i=>i.id!==id)}));

  // ── Stats ─────────────────────────────────────────────────────────────────
  const totalTwd = data.expenses.reduce((s,e)=>{
    return s + (e.currency==="JPY" ? jpyToTwd(e.amount, data.exchangeRate) : e.amount);
  }, 0);

  const filteredExpenses = data.expenses
    .filter(e => filterMember==="all" || e.paidBy===filterMember || e.splitWith.includes(filterMember))
    .filter(e => !search || e.desc.includes(search) || e.category.includes(search))
    .sort((a,b)=>a.date<b.date?1:-1);

  // ── Itinerary by date ──────────────────────────────────────────────────────
  const itinByDate = {};
  data.itinerary.forEach(it => {
    if (!itinByDate[it.date]) itinByDate[it.date] = [];
    itinByDate[it.date].push(it);
  });

  const googleMapsUrl = q => `https://www.google.com/maps/search/${encodeURIComponent(q)}`;

  const TABS = [
    { id:"itinerary", label:"行程", icon:Icons.map },
    { id:"expenses", label:"費用", icon:Icons.wallet },
    { id:"members", label:"旅伴", icon:Icons.users },
    { id:"currency", label:"換算", icon:Icons.currency },
  ];

  return (
    <div style={{ fontFamily:"'Noto Sans TC', 'PingFang TC', sans-serif", background:"#060d10", minHeight:"100vh", color:"#e0f7fa", maxWidth:"480px", margin:"0 auto", position:"relative" }}>
      {/* BG decoration */}
      <div style={{ position:"fixed",top:0,left:0,right:0,height:"300px",background:"radial-gradient(ellipse at 30% 0%, rgba(0,188,212,0.1) 0%, transparent 70%)",pointerEvents:"none",zIndex:0 }} />
      <div style={{ position:"fixed",top:0,left:0,right:0,height:"300px",background:"radial-gradient(ellipse at 80% 50%, rgba(78,205,196,0.1) 0%, transparent 60%)",pointerEvents:"none",zIndex:0 }} />

      {/* SAVED TOAST */}
      <div style={{ position:"fixed",top:"1rem",left:"50%",transform:`translateX(-50%) translateY(${savedToast?"0":"-60px"})`,zIndex:999,background:"rgba(0,188,212,0.15)",border:"1px solid rgba(0,188,212,0.4)",borderRadius:"99px",padding:"0.4rem 1.1rem",fontSize:"0.78rem",color:"#4dd0e1",fontWeight:700,backdropFilter:"blur(8px)",transition:"transform 0.3s ease",whiteSpace:"nowrap",pointerEvents:"none" }}>
        ✓ 已自動儲存
      </div>

      {/* HEADER */}
      <header style={{ position:"sticky",top:0,zIndex:50,background:"rgba(6,13,16,0.9)",backdropFilter:"blur(16px)",borderBottom:"1px solid rgba(255,255,255,0.07)",padding:"1rem 1.2rem 0.8rem" }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:"0.72rem",color:"#00BCD4",fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase" }}>✈ 旅遊行程</div>
            {editingTrip ? (
              <div style={{ marginTop:"0.4rem",display:"grid",gap:"0.4rem" }}>
                <input value={tripForm.tripName} onChange={e=>setTripForm(f=>({...f,tripName:e.target.value}))}
                  style={{ background:"rgba(255,255,255,0.08)",border:"1px solid rgba(0,188,212,0.4)",borderRadius:"0.5rem",padding:"0.35rem 0.6rem",color:"#e0f7fa",fontSize:"0.95rem",fontWeight:800,outline:"none",width:"100%",boxSizing:"border-box" }} />
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.4rem" }}>
                  <input type="date" value={tripForm.startDate} onChange={e=>setTripForm(f=>({...f,startDate:e.target.value}))}
                    style={{ background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.12)",borderRadius:"0.5rem",padding:"0.3rem 0.5rem",color:"#e0f7fa",fontSize:"0.75rem",outline:"none" }} />
                  <input type="date" value={tripForm.endDate} onChange={e=>setTripForm(f=>({...f,endDate:e.target.value}))}
                    style={{ background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.12)",borderRadius:"0.5rem",padding:"0.3rem 0.5rem",color:"#e0f7fa",fontSize:"0.75rem",outline:"none" }} />
                </div>
                <div style={{ display:"flex",gap:"0.4rem" }}>
                  <button onClick={saveTrip} style={{ flex:1,padding:"0.35rem",background:"rgba(0,188,212,0.2)",border:"1px solid rgba(0,188,212,0.4)",borderRadius:"0.5rem",color:"#4dd0e1",fontWeight:700,cursor:"pointer",fontSize:"0.78rem" }}>✓ 儲存</button>
                  <button onClick={()=>setEditingTrip(false)} style={{ flex:1,padding:"0.35rem",background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"0.5rem",color:"#888",cursor:"pointer",fontSize:"0.78rem" }}>取消</button>
                </div>
              </div>
            ) : (
              <div style={{ display:"flex",alignItems:"center",gap:"0.5rem",marginTop:"0.2rem" }}>
                <h1 style={{ margin:0,fontSize:"1.1rem",fontWeight:800,color:"#e0f7fa" }}>{data.tripName}</h1>
                <button onClick={()=>{setTripForm({tripName:data.tripName,startDate:data.startDate,endDate:data.endDate});setEditingTrip(true);}}
                  style={{ background:"transparent",border:"none",cursor:"pointer",color:"#555",padding:"0.1rem" }}>
                  <Icon d={Icons.edit} size={13} />
                </button>
              </div>
            )}
            {!editingTrip && <div style={{ fontSize:"0.72rem",color:"#888",marginTop:"0.2rem" }}>{data.startDate} – {data.endDate}</div>}
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:"0.7rem",color:"#888" }}>總花費</div>
            <div style={{ fontSize:"1.2rem",fontWeight:800,color:"#FFD93D" }}>NT${totalTwd.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g,",")}</div>
            <div style={{ fontSize:"0.68rem",color:"#888" }}>≈ ¥{twdToJpy(totalTwd,data.exchangeRate).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g,",")} 日圓</div>
          </div>
        </div>
        {/* TAB BAR */}
        <div style={{ display:"flex",gap:"0.25rem",marginTop:"0.9rem" }}>
          {TABS.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)} style={{ flex:1,padding:"0.5rem 0.25rem",background:tab===t.id?"rgba(0,188,212,0.1)":"transparent",border:tab===t.id?"1px solid rgba(0,188,212,0.45)":"1px solid transparent",borderRadius:"0.65rem",color:tab===t.id?"#4dd0e1":"#777",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:"0.25rem",transition:"all 0.15s" }}>
              <Icon d={t.icon} size={16} />
              <span style={{ fontSize:"0.68rem",fontWeight:700 }}>{t.label}</span>
            </button>
          ))}
        </div>
      </header>

      <main style={{ padding:"1rem 1rem 6rem",position:"relative",zIndex:1 }}>

        {/* ══ ITINERARY TAB ══ */}
        {tab==="itinerary" && (
          <div>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1rem" }}>
              <div style={{ fontSize:"0.8rem",color:"#80cbc4",fontWeight:700 }}>📅 行程總覽</div>
              <Btn small onClick={()=>setModal("itin")}>
                <Icon d={Icons.plus} size={13} /> 新增行程
              </Btn>
            </div>
            {Object.keys(itinByDate).sort().map(date=>(
              <div key={date} style={{ marginBottom:"1.5rem" }}>
                <div style={{ fontSize:"0.78rem",fontWeight:700,color:"#00BCD4",marginBottom:"0.6rem",display:"flex",alignItems:"center",gap:"0.5rem" }}>
                  <div style={{ height:"1px",flex:1,background:"rgba(0,188,212,0.1)" }} />
                  {date}
                  <div style={{ height:"1px",flex:1,background:"rgba(0,188,212,0.1)" }} />
                </div>
                <div style={{ display:"grid",gap:"0.6rem" }}>
                  {itinByDate[date].sort((a,b)=>a.time<b.time?-1:1).map(it=>(
                    <div key={it.id} style={{ background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:"1rem",padding:"0.9rem 1rem",display:"flex",gap:"0.9rem",alignItems:"flex-start" }}>
                      <div style={{ textAlign:"center",minWidth:38 }}>
                        <div style={{ fontSize:"1.2rem" }}>{it.category.split(" ")[0]}</div>
                        <div style={{ fontSize:"0.65rem",color:"#888",fontWeight:600 }}>{it.time}</div>
                      </div>
                      <div style={{ flex:1,minWidth:0 }}>
                        <div style={{ fontWeight:700,color:"#e0f7fa",fontSize:"0.92rem" }}>{it.title}</div>
                        {it.location && (
                          <a href={googleMapsUrl(it.mapQuery||it.location)} target="_blank" rel="noreferrer"
                            style={{ display:"inline-flex",alignItems:"center",gap:"0.3rem",fontSize:"0.75rem",color:"#4ecdc4",textDecoration:"none",marginTop:"0.25rem" }}>
                            <Icon d={Icons.pin} size={12} /> {it.location}
                          </a>
                        )}
                        {it.note && <div style={{ fontSize:"0.75rem",color:"#888",marginTop:"0.3rem" }}>{it.note}</div>}
                      </div>
                      <div style={{ display:"flex",gap:"0.3rem",flexShrink:0 }}>
                        <button onClick={()=>{setEditing(it);setModal("editItin");}} style={{ background:"rgba(255,255,255,0.06)",border:"none",borderRadius:"0.5rem",padding:"0.35rem",cursor:"pointer",color:"#888" }}>
                          <Icon d={Icons.edit} size={14} />
                        </button>
                        <button onClick={()=>removeItin(it.id)} style={{ background:"rgba(255,80,80,0.08)",border:"none",borderRadius:"0.5rem",padding:"0.35rem",cursor:"pointer",color:"#ff6b6b" }}>
                          <Icon d={Icons.trash} size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {data.itinerary.length===0 && (
              <div style={{ textAlign:"center",padding:"3rem 1rem",color:"#555" }}>
                <div style={{ fontSize:"2.5rem",marginBottom:"0.75rem" }}>🗺️</div>
                <div>還沒有行程，點擊新增開始規劃！</div>
              </div>
            )}
          </div>
        )}

        {/* ══ EXPENSES TAB ══ */}
        {tab==="expenses" && (
          <div>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"0.75rem" }}>
              <div style={{ fontSize:"0.8rem",color:"#80cbc4",fontWeight:700 }}>💰 費用記錄</div>
              <div style={{ display:"flex",gap:"0.5rem" }}>
                <Btn small variant="success" onClick={()=>setModal("settle")}>
                  <Icon d={Icons.split} size={13} /> 分帳
                </Btn>
                <Btn small onClick={()=>setModal("expense")}>
                  <Icon d={Icons.plus} size={13} /> 新增
                </Btn>
              </div>
            </div>
            {/* Filters */}
            <div style={{ display:"flex",gap:"0.4rem",marginBottom:"0.75rem",overflowX:"auto",paddingBottom:"0.25rem" }}>
              {[{id:"all",name:"全部",color:"#00BCD4"},...data.members].map(m=>(
                <button key={m.id} onClick={()=>setFilterMember(m.id)} style={{ padding:"0.35rem 0.8rem",borderRadius:"99px",border:`1.5px solid ${filterMember===m.id?(m.color||"#00BCD4"):"rgba(255,255,255,0.1)"}`,background:filterMember===m.id?((m.color||"#00BCD4")+"22"):"transparent",color:filterMember===m.id?(m.color||"#00BCD4"):"#777",fontWeight:600,cursor:"pointer",fontSize:"0.78rem",whiteSpace:"nowrap",flexShrink:0,transition:"all 0.15s" }}>{m.name}</button>
              ))}
            </div>
            {/* Summary cards */}
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.6rem",marginBottom:"1rem" }}>
              {["🍜 餐飲","🏨 住宿","🚌 交通","🛍️ 購物"].map(cat=>{
                const sum = data.expenses.filter(e=>e.category===cat).reduce((s,e)=>s+(e.currency==="JPY"?jpyToTwd(e.amount,data.exchangeRate):e.amount),0);
                if(!sum) return null;
                return (
                  <div key={cat} style={{ background:"rgba(255,255,255,0.04)",borderRadius:"0.85rem",padding:"0.7rem 0.9rem",border:"1px solid rgba(255,255,255,0.06)" }}>
                    <div style={{ fontSize:"0.72rem",color:"#888" }}>{cat}</div>
                    <div style={{ fontWeight:700,color:"#e0f7fa",marginTop:"0.15rem" }}>NT${sum.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g,",")}</div>
                  </div>
                );
              })}
            </div>
            {/* List */}
            <div style={{ display:"grid",gap:"0.6rem" }}>
              {filteredExpenses.map(exp=>{
                const amtTwd = exp.currency==="JPY" ? jpyToTwd(exp.amount, data.exchangeRate) : exp.amount;
                const payer = data.members.find(m=>m.id===exp.paidBy);
                return (
                  <div key={exp.id} style={{ background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:"1rem",padding:"0.9rem 1rem" }}>
                    <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
                      <div style={{ flex:1 }}>
                        <div style={{ display:"flex",alignItems:"center",gap:"0.5rem",flexWrap:"wrap" }}>
                          <span style={{ fontWeight:700,fontSize:"0.92rem" }}>{exp.desc}</span>
                          <Pill color={payer?.color||"#888"} label={payer?.name||"?"} />
                        </div>
                        <div style={{ fontSize:"0.73rem",color:"#888",marginTop:"0.3rem" }}>{exp.category} · {exp.date}</div>
                        {exp.note && <div style={{ fontSize:"0.73rem",color:"#777",marginTop:"0.2rem",fontStyle:"italic" }}>"{exp.note}"</div>}
                        <div style={{ display:"flex",gap:"0.3rem",marginTop:"0.4rem",flexWrap:"wrap" }}>
                          {exp.splitWith.map(id=>{const m=data.members.find(x=>x.id===id);return m?<Pill key={id} color={m.color} label={m.name} />:null;})}
                        </div>
                      </div>
                      <div style={{ textAlign:"right",marginLeft:"0.75rem",flexShrink:0 }}>
                        <div style={{ fontWeight:800,fontSize:"1rem",color:"#FFD93D" }}>
                          {exp.currency==="JPY"?`¥${exp.amount.toLocaleString()}`:`NT$${exp.amount.toLocaleString()}`}
                        </div>
                        {exp.currency==="JPY" && <div style={{ fontSize:"0.7rem",color:"#888" }}>≈NT${amtTwd.toFixed(0)}</div>}
                        <div style={{ fontSize:"0.7rem",color:"#888" }}>每人NT${(amtTwd/Math.max(exp.splitWith.length,1)).toFixed(0)}</div>
                        <div style={{ display:"flex",gap:"0.3rem",marginTop:"0.4rem",justifyContent:"flex-end" }}>
                          <button onClick={()=>{setEditing(exp);setModal("editExp");}} style={{ background:"rgba(255,255,255,0.06)",border:"none",borderRadius:"0.5rem",padding:"0.3rem",cursor:"pointer",color:"#888" }}>
                            <Icon d={Icons.edit} size={13} />
                          </button>
                          <button onClick={()=>removeExpense(exp.id)} style={{ background:"rgba(255,80,80,0.08)",border:"none",borderRadius:"0.5rem",padding:"0.3rem",cursor:"pointer",color:"#ff6b6b" }}>
                            <Icon d={Icons.trash} size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {filteredExpenses.length===0 && (
                <div style={{ textAlign:"center",padding:"3rem 1rem",color:"#555" }}>
                  <div style={{ fontSize:"2.5rem",marginBottom:"0.75rem" }}>💸</div>
                  <div>尚無費用記錄</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ══ MEMBERS TAB ══ */}
        {tab==="members" && (
          <div>
            <div style={{ fontSize:"0.8rem",color:"#80cbc4",fontWeight:700,marginBottom:"1rem" }}>👥 旅伴管理</div>
            <div style={{ background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:"1rem",padding:"1rem",marginBottom:"1.25rem" }}>
              <div style={{ fontSize:"0.8rem",color:"#80cbc4",fontWeight:700,marginBottom:"0.75rem" }}>新增旅伴</div>
              <div style={{ display:"flex",gap:"0.5rem",alignItems:"flex-end" }}>
                <Input label="姓名" value={newMember.name} onChange={e=>setNewMember(n=>({...n,name:e.target.value}))} placeholder="旅伴名字" style={{marginBottom:0,flex:1}} />
                <Btn small onClick={addMember} style={{marginBottom:"0.05rem"}}>
                  <Icon d={Icons.plus} size={13} /> 加入
                </Btn>
              </div>
              <div style={{ display:"flex",gap:"0.5rem",marginTop:"0.75rem",flexWrap:"wrap" }}>
                {COLORS.map(c=>(
                  <button key={c} onClick={()=>setNewMember(n=>({...n,color:c}))} style={{ width:28,height:28,borderRadius:"50%",background:c,border:newMember.color===c?"3px solid white":"2px solid transparent",cursor:"pointer",transition:"all 0.15s" }} />
                ))}
              </div>
            </div>
            <div style={{ display:"grid",gap:"0.75rem" }}>
              {data.members.map(m=>{
                const totalPaid = data.expenses.filter(e=>e.paidBy===m.id).reduce((s,e)=>s+(e.currency==="JPY"?jpyToTwd(e.amount,data.exchangeRate):e.amount),0);
                const count = data.expenses.filter(e=>e.splitWith.includes(m.id)).length;
                return (
                  <div key={m.id} style={{ background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:"1rem",padding:"1rem 1.1rem",display:"flex",alignItems:"center",gap:"1rem" }}>
                    <div style={{ width:46,height:46,borderRadius:"50%",background:m.color,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:900,fontSize:"1.1rem",flexShrink:0 }}>{m.name[0]}</div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:700,fontSize:"0.95rem" }}>{m.name}</div>
                      <div style={{ fontSize:"0.75rem",color:"#888",marginTop:"0.2rem" }}>
                        已付出 <span style={{ color:"#FFD93D",fontWeight:700 }}>NT${totalPaid.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g,",")}</span> · 參與 {count} 筆消費
                      </div>
                    </div>
                    <button onClick={()=>removeMember(m.id)} style={{ background:"rgba(255,80,80,0.08)",border:"none",borderRadius:"0.6rem",padding:"0.45rem",cursor:"pointer",color:"#ff6b6b" }}>
                      <Icon d={Icons.trash} size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
            {data.members.length===0 && (
              <div style={{ textAlign:"center",padding:"3rem",color:"#555" }}>
                <div style={{ fontSize:"2.5rem",marginBottom:"0.75rem" }}>👋</div>
                <div>新增旅伴開始記帳！</div>
              </div>
            )}

            {/* ── Danger zone ── */}
            <div style={{ marginTop:"2rem",borderTop:"1px solid rgba(255,255,255,0.06)",paddingTop:"1.25rem" }}>
              <div style={{ fontSize:"0.78rem",color:"#555",fontWeight:700,marginBottom:"0.75rem",letterSpacing:"0.05em" }}>⚙️ 資料管理</div>
              <div style={{ background:"rgba(255,80,80,0.04)",border:"1px solid rgba(255,80,80,0.12)",borderRadius:"1rem",padding:"1rem 1.1rem",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                <div>
                  <div style={{ fontSize:"0.85rem",color:"#ccc",fontWeight:600 }}>清除所有資料</div>
                  <div style={{ fontSize:"0.72rem",color:"#666",marginTop:"0.2rem" }}>刪除全部行程、費用、旅伴</div>
                </div>
                <Btn small variant="danger" onClick={clearAllData}>清除</Btn>
              </div>
              <div style={{ fontSize:"0.7rem",color:"#444",marginTop:"0.75rem",textAlign:"center" }}>
                💾 資料自動儲存在此裝置瀏覽器
              </div>
            </div>
          </div>
        )}

        {/* ══ CURRENCY TAB ══ */}
        {tab==="currency" && (
          <div>
            <div style={{ fontSize:"0.8rem",color:"#80cbc4",fontWeight:700,marginBottom:"1rem" }}>💱 台日匯率換算</div>
            <CurrencyPanel rate={data.exchangeRate} setRate={r=>setD(d=>({...d,exchangeRate:r}))} />
          </div>
        )}
      </main>

      {/* FAB */}
      <div style={{ position:"fixed",bottom:"1.5rem",right:"1.25rem",zIndex:100 }}>
        <button onClick={()=>setModal(tab==="expenses"?"expense":"itin")} style={{ width:54,height:54,borderRadius:"50%",background:"linear-gradient(135deg,#007a8a,#005f6b)",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",boxShadow:"0 6px 18px rgba(0,188,212,0.25)",fontSize:"1.5rem" }}>
          <Icon d={Icons.plus} size={22} />
        </button>
      </div>

      {/* ══ MODALS ══ */}
      {modal==="expense" && (
        <Modal title="新增支出" onClose={()=>setModal(null)}>
          <ExpenseForm members={data.members} onSave={addExpense} onClose={()=>setModal(null)} rate={data.exchangeRate} />
        </Modal>
      )}
      {modal==="editExp" && editing && (
        <Modal title="編輯支出" onClose={()=>{setModal(null);setEditing(null);}}>
          <ExpenseForm members={data.members} onSave={updateExpense} onClose={()=>{setModal(null);setEditing(null);}} initial={editing} rate={data.exchangeRate} />
        </Modal>
      )}
      {modal==="itin" && (
        <Modal title="新增行程" onClose={()=>setModal(null)}>
          <ItinForm onSave={addItin} onClose={()=>setModal(null)} />
        </Modal>
      )}
      {modal==="editItin" && editing && (
        <Modal title="編輯行程" onClose={()=>{setModal(null);setEditing(null);}}>
          <ItinForm onSave={updateItin} onClose={()=>{setModal(null);setEditing(null);}} initial={editing} />
        </Modal>
      )}
      {modal==="settle" && (
        <Modal title="💸 分帳計算" onClose={()=>setModal(null)}>
          <Settlement members={data.members} expenses={data.expenses} rate={data.exchangeRate} />
        </Modal>
      )}
    </div>
  );
}
