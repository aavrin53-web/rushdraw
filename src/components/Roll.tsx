"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Item } from "@/lib/cases";
import { RARITY_COLORS } from "@/lib/cases";
function easeOutCubic(t: number) { return 1 - Math.pow(1 - t, 3); }
export default function Roll({ pool, winner, onDone }: { pool: Item[]; winner: Item; onDone: (it: Item) => void; }) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const renderPool = useMemo(() => { const unit=[...pool]; const arr:Item[]=[]; for(let i=0;i<12;i++) arr.push(...unit); arr.push(winner); return arr; }, [pool, winner]);
  useEffect(() => {
    const el = stripRef.current; if (!el) return;
    const cardW = 140, total = renderPool.length * cardW, duration = 4000, start = performance.now();
    let raf = 0; const tick = (now: number) => { const t = Math.min(1, (now - start) / duration); const x = -( (1-Math.pow(1-t,3)) * (total - 400)); (el as HTMLDivElement).style.transform = `translate3d(${x}px,0,0)`; if (t < 1) raf = requestAnimationFrame(tick); else { setDone(true); onDone(winner); } };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [renderPool, onDone, winner]);
  return (
    <div style={{ position:"relative", overflow:"hidden", borderRadius:12, border:"1px solid rgba(255,255,255,0.12)", background:"rgba(0,0,0,0.3)" }}>
      <div style={{ position:"absolute", left:"50%", top:0, bottom:0, width:1, background:"rgba(255,255,255,0.4)", pointerEvents:"none" }} />
      <div ref={stripRef} style={{ display:"flex", gap:8, willChange:"transform", padding:16 }}>
        {renderPool.map((it, idx) => (
          <div key={idx} style={{
            borderRadius:10, padding:12, width:140, textAlign:"center",
            border:`1px solid ${RARITY_COLORS[it.rarity]}`, background:"rgba(255,255,255,0.04)", color:"#fff"
          }}>
            <div style={{ fontSize:14, fontWeight:600 }}>{it.name}</div>
            <div style={{ fontSize:12, marginTop:4, color: RARITY_COLORS[it.rarity] }}>{it.rarity.toUpperCase()}</div>
            <div style={{ fontSize:12, marginTop:4 }}>R$ {it.value}</div>
          </div>
        ))}
      </div>
      {done ? null : <div style={{ position:"absolute", inset:0, pointerEvents:"none", background:"linear-gradient(90deg, rgba(0,0,0,0.6), transparent, rgba(0,0,0,0.6))" }} />}
    </div>
  );
}