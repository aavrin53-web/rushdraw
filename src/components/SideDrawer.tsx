"use client";
import { useState } from "react";
import Link from "next/link";
const MODES = [
  { key:"unbox", label:"Unbox", href:"/unbox", icon:"🎁" },
  { key:"battles", label:"Battles", href:"/battles", icon:"⚔️" },
  { key:"shop", label:"Shop", href:"/shop", icon:"🛍️" },
  { key:"inventory", label:"Inventory", href:"/inventory", icon:"📦" },
];
export default function SideDrawer() {
  const [open, setOpen] = useState(true);
  return (
    <aside style={{
      width: open ? 220 : 68, transition:"width .25s ease", background:"#111111",
      borderRight:"1px solid rgba(255,255,255,0.06)", minHeight:"100vh", position:"sticky", top:0
    }}>
      <button onClick={() => setOpen(v => !v)} style={{ width:"100%", padding:"10px 12px", background:"transparent", border:0, color:"#e5e7eb", cursor:"pointer", textAlign:"left" }}>
        {open ? "⮜  Collapse" : "⮞"}
      </button>
      <nav style={{ display:"flex", flexDirection:"column", padding:8, gap:6 }}>
        {MODES.map(m => (
          <Link key={m.key} href={m.href} style={{
            display:"flex", alignItems:"center", gap:12, padding:"10px 12px",
            color:"#e5e7eb", textDecoration:"none", borderRadius:10, border:"1px solid rgba(255,255,255,0.06)", background:"rgba(255,255,255,0.03)"
          }}>
            <span style={{ fontSize:18, width:24, textAlign:"center" }}>{m.icon}</span>
            {open && <span style={{ fontWeight:600 }}>{m.label}</span>}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
