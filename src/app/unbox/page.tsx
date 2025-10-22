"use client";
import { useMemo, useState } from "react";
import { CASES, type Case, type Rarity, rollItemFromCase, RARITY_COLORS } from "@/lib/cases";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { useBalance } from "@/lib/useBalance";
import CaseCard from "@/components/CaseCard";
import Roll from "@/components/Roll";
type InvItem = { id: string; name: string; rarity: Rarity; value: number; fromCase: string };
export default function UnboxPage() {
  const { balance, spend } = useBalance();
  const [selected, setSelected] = useState<Case | null>(null);
  const [rolling, setRolling] = useState(false);
  const [won, setWon] = useState<InvItem | null>(null);
  const [inv, setInv] = useLocalStorage<InvItem[]>("inventory", []);
  const pool = useMemo(() => (selected ? [...selected.items] : []), [selected]);
  const doWinner = useMemo(() => (selected ? rollItemFromCase(selected) : null), [selected, rolling]);
  const startRoll = () => { if (!selected || rolling) return; if (!spend(selected.price)) { alert("Not enough balance."); return; } setWon(null); setRolling(true); };
  const addToInventory = () => { if (!won || !selected) return; setInv([...inv, won]); setWon(null); setSelected(null); setRolling(false); };
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:24 }}>
      <h2 style={{ fontSize:22, fontWeight:700 }}>Unbox Cases</h2>
      {!selected && <div style={{ display:"grid", gap:16, gridTemplateColumns:"repeat(auto-fill, minmax(220px, 1fr))" }}>
        {CASES.map(c => <CaseCard key={c.id} data={c} onOpen={setSelected} />)}
      </div>}
      {selected && (
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div style={{ fontSize:18, fontWeight:700 }}>{selected.name}</div>
            <button onClick={() => { setSelected(null); setRolling(false); setWon(null); }} style={{ fontSize:13, opacity:.8, background:"transparent", color:"#fff", border:0, cursor:"pointer" }}>Close</button>
          </div>
          <div style={{ fontSize:13, opacity:.7 }}>Price: R$ {selected.price} • Balance: R$ {balance.toLocaleString()}</div>
          {!rolling && !won && <button onClick={startRoll} style={{ padding:"10px 14px", borderRadius:10, background:"rgba(255,255,255,0.1)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", cursor:"pointer" }}>Open Case</button>}
          {rolling && doWinner && !won && <Roll pool={pool} winner={doWinner} onDone={(it) => { setWon({ ...it, fromCase: selected.name }); setRolling(false); }} />}
          {won && (
            <div style={{ borderRadius:12, border:"1px solid rgba(255,255,255,0.12)", padding:16, display:"flex", alignItems:"center", justifyContent:"space-between", color:"#fff" }}>
              <div>
                <div style={{ fontSize:18, fontWeight:700 }}>{won.name}</div>
                <div style={{ fontSize:13, marginTop:4, color: RARITY_COLORS[won.rarity] }}>{won.rarity.toUpperCase()} • R$ {won.value}</div>
                <div style={{ fontSize:12, opacity:.7, marginTop:4 }}>from {won.fromCase}</div>
              </div>
              <div style={{ display:"flex", gap:8 }}>
                <button onClick={addToInventory} style={{ padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.1)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:13, cursor:"pointer" }}>Add to Inventory</button>
                <button onClick={() => { setWon(null); setRolling(false); }} style={{ padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:13, cursor:"pointer" }}>Roll Again</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}