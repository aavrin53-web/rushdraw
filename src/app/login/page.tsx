// src/app/login/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/useAuth";

export default function LoginPage() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"signin"|"signup">("signin");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState(""); // used on signup
  const [password, setPassword] = useState("");
  const router = useRouter();

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !password) return alert("Enter email and password");
    const res = mode === "signin"
      ? signIn(email, password)
      : signUp(email, username, password);
    if (!res.ok) return alert(res.msg || "Authentication failed.");
    router.replace("/unbox");
  };

  return (
    <div style={{ display:"grid", placeItems:"center", minHeight:"70vh" }}>
      <form onSubmit={submit} style={card}>
        <div style={{ display:"flex", gap:8, marginBottom:12 }}>
          <button type="button" onClick={()=>setMode("signin")}
            style={{ ...tabBtn, ...(mode==="signin"?tabActive:{}) }}>Sign In</button>
          <button type="button" onClick={()=>setMode("signup")}
            style={{ ...tabBtn, ...(mode==="signup"?tabActive:{}) }}>Sign Up</button>
        </div>

        <h1 style={{ margin:0, fontSize:20, fontWeight:700 }}>
          {mode==="signin" ? "Welcome back" : "Create your account"}
        </h1>

        <div style={{ display:"grid", gap:10, marginTop:12 }}>
          <label style={label}>Email<input value={email} onChange={e=>setEmail(e.target.value)} style={input} /></label>
          {mode==="signup" && (
            <label style={label}>Username<input value={username} onChange={e=>setUsername(e.target.value)} style={input} /></label>
          )}
          <label style={label}>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} style={input} /></label>
        </div>

        <div style={{ display:"flex", gap:8, marginTop:14 }}>
          <button type="submit" style={primary}>Continue</button>
        </div>

        <div style={{ fontSize:12, opacity:.7, marginTop:8 }}>
          Demo only. Data stored locally; you stay signed in until Logout.
        </div>
      </form>
    </div>
  );
}

const card: React.CSSProperties = { width:420, background:"#101010", border:"1px solid rgba(255,255,255,0.12)", borderRadius:12, padding:16, color:"#fff" };
const tabBtn: React.CSSProperties = { padding:"6px 10px", borderRadius:8, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", cursor:"pointer", fontWeight:600 };
const tabActive: React.CSSProperties = { background:"rgba(255,255,255,0.16)" };
const label: React.CSSProperties = { fontSize:12, opacity:.9, display:"grid", gap:4 };
const input: React.CSSProperties = { width:"100%", padding:"8px 10px", borderRadius:8, border:"1px solid rgba(255,255,255,0.12)", background:"#0b0b0b", color:"#fff" };
const primary: React.CSSProperties = { padding:"8px 12px", borderRadius:8, background:"#22c55e", color:"#0b0f0c", border:"1px solid rgba(0,0,0,0.1)", cursor:"pointer", fontWeight:700 };
