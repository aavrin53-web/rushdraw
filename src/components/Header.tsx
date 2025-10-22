"use client";
import Link from "next/link";
import { useState } from "react";
import { useBalance } from "@/lib/useBalance";
import { useAuth } from "@/lib/useAuth";
import WalletModal from "@/components/WalletModal";

export default function Header() {
  const { balance } = useBalance();
  const { user, logout } = useAuth();
  const [walletOpen, setWalletOpen] = useState(false);

  return (
    <div style={{
      height:56, background:"#141414", display:"flex", alignItems:"center",
      padding:"0 16px", borderBottom:"1px solid rgba(255,255,255,0.06)", gap:16
    }}>
      <div style={{ color:"#d1d5db", fontWeight:700 }}>RUSHDRAW</div>
      <div style={{ flex:1 }} />
      <div style={{ padding:"6px 10px", borderRadius:8, border:"1px solid rgba(255,255,255,0.12)", background:"rgba(255,255,255,0.04)", color:"#e5e7eb", fontWeight:700, fontSize:13 }}>
        R$ {balance.toLocaleString()}
      </div>
      <button onClick={() => setWalletOpen(true)} style={{ padding:"6px 12px", borderRadius:8, background:"#22c55e", color:"#0b0f0c", border:"1px solid rgba(0,0,0,0.1)", fontWeight:700, fontSize:14, cursor:"pointer" }}>
        👜 Wallet
      </button>
      <Link href="/profile" title="Profile" style={{ width:32, height:32, borderRadius:"50%", overflow:"hidden", border:"1px solid rgba(255,255,255,0.12)" }}>
        <img src="https://i.pravatar.cc/64" alt="avatar" width={32} height={32} />
      </Link>
      {user ? <button onClick={logout} style={{ padding:"6px 10px", borderRadius:8, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", cursor:"pointer", fontSize:12 }}>Logout</button> : null}
      {walletOpen && <WalletModal onClose={() => setWalletOpen(false)} />}
    </div>
  );
}
