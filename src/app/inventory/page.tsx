"use client";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { RARITY_COLORS } from "@/lib/cases";
import type { Rarity } from "@/lib/cases";
type InvItem = { id: string; name: string; rarity: Rarity; value: number; fromCase: string };
export default function InventoryPage() {
  const [inv, setInv] = useLocalStorage<InvItem[]>("inventory", []);
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <h2 style={{ fontSize:22, fontWeight:700 }}>Inventory</h2>
        <button onClick={() => setInv([])} style={{ padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:13, cursor:"pointer" }}>Clear</button>
      </div>
      {inv.length === 0 ? <div style={{ opacity:.7 }}>No items yet. Open some cases!</div> :
        <div style={{ display:"grid", gap:12, gridTemplateColumns:"repeat(auto-fill, minmax(220px, 1fr))" }}>
          {inv.map((it, i) => (
            <div key={i} style={{ borderRadius:10, border:"1px solid rgba(255,255,255,0.12)", padding:12, color:"#fff" }}>
              <div style={{ fontSize:12, marginTop:4, color: RARITY_COLORS[it.rarity] }}>{it.rarity.toUpperCase()}</div>
              <div style={{ fontSize:12, marginTop:4, color: RARITY_COLORS[it.rarity] }}>{it.rarity.toUpperCase()}</div>
              <div style={{ fontSize:12, marginTop:4, opacity:.7 }}>R$ {it.value} • {it.fromCase}</div>
            </div>
          ))}
        </div>}
    </div>
  );
}
