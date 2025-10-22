
"use client";
import { useEffect, useMemo, useState } from "react";

/** demo hash (NOT secure) */
function simpleHash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = (h << 5) - h + s.charCodeAt(i); h |= 0; }
  return String(h);
}

export type User = {
  email: string;
  username: string;
  createdAt: string;
  passwordHash: string;
};

// ——— low-level token API (sync) ———
const TOKEN_KEY = "token";
const USER_KEY = "user";

function getTokenSync(): string | null {
  try { return typeof window !== "undefined" ? window.localStorage.getItem(TOKEN_KEY) : null; } catch { return null; }
}
function setTokenSync(v: string | null) {
  try {
    if (typeof window === "undefined") return;
    if (v == null) window.localStorage.removeItem(TOKEN_KEY);
    else window.localStorage.setItem(TOKEN_KEY, v);
    window.dispatchEvent(new CustomEvent("authchange")); // notify listeners
  } catch {}
}
function getUserSync(): User | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch { return null; }
}
function setUserSync(u: User | null) {
  try {
    if (typeof window === "undefined") return;
    if (u) window.localStorage.setItem(USER_KEY, JSON.stringify(u));
    else window.localStorage.removeItem(USER_KEY);
    window.dispatchEvent(new CustomEvent("authchange"));
  } catch {}
}

export function useAuth() {
  // sync initialize
  const [token, setTokenState] = useState<string | null>(() => getTokenSync());
  const [user, setUserState]   = useState<User | null>(() => getUserSync());
  const [affiliateCode, setAffiliateCode] = useState<string>(() => {
    try { return window.localStorage.getItem("affiliateCode") || ""; } catch { return ""; }
  });

  // listen to changes from other hooks/components
  useEffect(() => {
    function onChange() {
      setTokenState(getTokenSync());
      setUserState(getUserSync());
    }
    window.addEventListener("storage", onChange);
    window.addEventListener("authchange", onChange as any);
    return () => {
      window.removeEventListener("storage", onChange);
      window.removeEventListener("authchange", onChange as any);
    };
  }, []);

  // persist affiliateCode
  useEffect(() => {
    try { window.localStorage.setItem("affiliateCode", affiliateCode || ""); } catch {}
  }, [affiliateCode]);

  // fixed, non-editable deposit addresses
  const projectDepositAddrs = useMemo(() => ({
    BTC: "383tsn3vrsrp6uhCeqWpzW1vAgtD9LBUCi",
    ETH: "0xDA12cfCed0139C5551baA6ac52a151DB40E5724C",
    LTC: "MCqTAa5XTFdcoY7hmuGHg6jXeeamyqAk5b",
    SOL: "3MwXqEVrysekJTqA8LNqBu5bYaTyPCopYEGzEy97gHFN",
  }), []);

  // actions
  const signUp = (email: string, username: string, password: string) => {
    if (getUserSync()) return { ok: false as const, msg: "Account already exists. Use Sign In." };
    const newUser: User = {
      email: email.trim(),
      username: (username || "Player").trim(),
      createdAt: new Date().toISOString(),
      passwordHash: simpleHash(password),
    };
    setUserSync(newUser);
    setTokenSync(crypto.randomUUID());
    return { ok: true as const };
  };

  const signIn = (email: string, password: string) => {
    const u = getUserSync();
    if (!u) return { ok: false as const, msg: "No account found. Use Sign Up." };
    if (u.email.toLowerCase() !== email.trim().toLowerCase()) return { ok: false as const, msg: "Email does not match." };
    if (u.passwordHash !== simpleHash(password)) return { ok: false as const, msg: "Wrong password." };
    setTokenSync(crypto.randomUUID());
    return { ok: true as const };
  };

  const logout = () => { setTokenSync(null); };

  const updateProfile = (data: Partial<Omit<User,"passwordHash"|"createdAt">> & { password?: string }) => {
    const u = getUserSync(); if (!u) return;
    const next: User = { ...u, ...data };
    if (data.password && data.password.length > 0) next.passwordHash = simpleHash(data.password);
    setUserSync(next);
  };

  return {
    user, token, affiliateCode, setAffiliateCode,
    projectDepositAddrs,
    // methods
    signUp, signIn, logout, updateProfile,
  };
}
