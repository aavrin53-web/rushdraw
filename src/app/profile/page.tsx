"use client";

import { useState } from "react";
import { useBalance } from "@/lib/useBalance";
import { useAuth } from "@/lib/useAuth";

export default function ProfilePage() {
  const { balance, totals } = useBalance();
  const { user, updateProfile } = useAuth();

  const [email, setEmail] = useState(user?.email || "");
  const [address, setAddress] = useState(user?.address || "");
  const [pwd1, setPwd1] = useState("");
  const [pwd2, setPwd2] = useState("");

  const saveSettings = () => {
    updateProfile({ email: email.trim() || undefined, address: address.trim() || undefined });
    alert("Settings saved (local).");
  };
  const resetPassword = () => {
    if (!pwd1 || pwd1 !== pwd2) { alert("Passwords must match."); return; }
    setPwd1(""); setPwd2("");
    alert("Password reset (mock).");
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      <h2 style={{ fontSize:22, fontWeight:700 }}>Profile</h2>

      <div style={{ display:"grid", gap:12, gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))" }}>
        <Stat title="Balance" value={`R$ ${balance.toLocaleString()}`} />
        <Stat title="Deposited" value={`R$ ${totals.deposited.toLocaleString()}`} />
        <Stat title="Wagered" value={`R$ ${totals.wagered.toLocaleString()}`} />
        <Stat title="Withdrawn" value={`R$ ${totals.withdrawn.toLocaleString()}`} />
        <Stat title="Affiliate Bonus" value={`R$ ${totals.affiliateBonus.toLocaleString()}`} />
      </div>

      <h3 style={{ marginTop:8 }}>Settings</h3>

      <div style={{ display:"grid", gap:12, gridTemplateColumns:"repeat(auto-fit, minmax(280px, 1fr))" }}>
        <div style={cardStyle}>
          <div style={{ fontWeight:700, marginBottom:8 }}>Contact</div>
          <label style={labelStyle}>Email
            <input value={email} onChange={e=>setEmail(e.target.value)} style={inputStyle} />
          </label>
          <label style={labelStyle}>Address
            <input value={address} onChange={e=>setAddress(e.target.value)} style={inputStyle} />
          </label>
          <button onClick={saveSettings} style={{ ...primaryBtnStyle, marginTop:10 }}>Save</button>
        </div>

        <div style={cardStyle}>
          <div style={{ fontWeight:700, marginBottom:8 }}>Password</div>
          <label style={labelStyle}>New Password
            <input type="password" value={pwd1} onChange={e=>setPwd1(e.target.value)} style={inputStyle} />
          </label>
          <label style={labelStyle}>Confirm
            <input type="password" value={pwd2} onChange={e=>setPwd2(e.target.value)} style={inputStyle} />
          </label>
          <button onClick={resetPassword} style={{ ...ghostBtnStyle, marginTop:10 }}>Reset Password</button>
        </div>
      </div>

      <div style={{ opacity:.7, fontSize:12 }}>All data is local to your browser (demo only).</div>
    </div>
  );
}

function Stat({ title, value }: { title: string; value: string }) {
  return (
    <div style={cardStyle}>
      <div style={{ opacity:.7, fontSize:12 }}>{title}</div>
      <div style={{ fontSize:18, fontWeight:700, marginTop:6 }}>{value}</div>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  border:"1px solid rgba(255,255,255,0.12)", borderRadius:10, padding:12
};
const labelStyle: React.CSSProperties = { fontSize:12, opacity:.85, display:"block", marginTop:8 };
const inputStyle: React.CSSProperties = {
  width:"100%", padding:"8px 10px", borderRadius:8,
  border:"1px solid rgba(255,255,255,0.12)", background:"#0b0b0b", color:"#fff", marginTop:4
};
const primaryBtnStyle: React.CSSProperties = {
  padding:"8px 12px", borderRadius:8, background:"#22c55e", color:"#0b0f0c",
  border:"1px solid rgba(0,0,0,0.1)", cursor:"pointer", fontWeight:700
};
const ghostBtnStyle: React.CSSProperties = {
  padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.06)",
  color:"#fff", border:"1px solid rgba(255,255,255,0.12)", cursor:"pointer", fontWeight:600
};
const textStyle: React.CSSProperties = { fontSize:12, color:"#fff", opacity:.7 };
