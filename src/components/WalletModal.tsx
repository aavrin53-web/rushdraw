// src/components/WalletModal.tsx
"use client";
import { useMemo, useState } from "react";
import { useBalance } from "@/lib/useBalance";
import { useAuth } from "@/lib/useAuth";

type Coin = "BTC"|"ETH"|"LTC"|"SOL";
const COINS: Coin[] = ["BTC","ETH","LTC","SOL"];

type Rates = {
  BRL_PER_USD: number;
  BRL_PER_EUR: number;
  USD_PER_COIN: Record<Coin, number>;
};

export default function WalletModal({ onClose }: { onClose: () => void }) {
  const { balance, deposit, withdraw, applyAffiliate } = useBalance();
  const { affiliateCode, setAffiliateCode, projectDepositAddrs } = useAuth();

  const [tab, setTab] = useState<"deposit"|"withdraw"|"affiliate"|"rates">("deposit");
  const [coin, setCoin] = useState<Coin>("BTC");
  const [fiat, setFiat] = useState<"USD"|"EUR">("USD");
  const [fiatAmount, setFiatAmount] = useState<number>(50);
  const [rsAmountManual, setRsAmountManual] = useState<string>("");
  const [withdrawAddress, setWithdrawAddress] = useState<string>("");
  const [robuxUser, setRobuxUser] = useState<string>("");
  const [banner, setBanner] = useState<string>("");

  const [rates, setRates] = useState<Rates>(() => {
    try { const raw = localStorage.getItem("walletRates"); if (raw) return JSON.parse(raw); } catch {}
    return { BRL_PER_USD: 5.0, BRL_PER_EUR: 5.4, USD_PER_COIN: { BTC: 65000, ETH: 3200, LTC: 70, SOL: 150 } };
  });
  const saveRates = () => { localStorage.setItem("walletRates", JSON.stringify(rates)); setBanner("Rates saved (local)."); };

  const brlPerFiat = fiat === "USD" ? rates.BRL_PER_USD : rates.BRL_PER_EUR;
  const rsAuto = Math.max(0, Math.floor(fiatAmount * brlPerFiat));
  const rsInt = rsAmountManual !== "" ? Math.max(0, parseInt(rsAmountManual || "0", 10)) : rsAuto;

  const usdPerCoin = rates.USD_PER_COIN[coin];
  const coinsFromFiat = usdPerCoin > 0 ? (fiat === "USD" ? (fiatAmount / usdPerCoin) : ((fiatAmount * (rates.BRL_PER_EUR / rates.BRL_PER_USD)) / usdPerCoin)) : 0;

  const logos = useMemo(() => ({
    BTC: "/crypto/btc.png", ETH: "/crypto/eth.png", LTC: "/crypto/ltc.png", SOL: "/crypto/sol.png"
  }), []);

  // Buttons
  const doDeposit = () => {
    deposit(rsInt, { method:`${coin} deposit`, displayAmount: fiatAmount, displayCurrency: fiat, rsAmount: rsInt, meta:{ coin, projectAddress: projectDepositAddrs[coin], estCoins: coinsFromFiat } });
    onClose();
  };
  const doWithdrawCoin = () => {
    if (!withdrawAddress.trim()) return setBanner("Enter a withdrawal address.");
    if (rsInt <= 0) return setBanner("Enter a valid amount.");
    if (rsInt > balance) return setBanner("Balance too low.");
    withdraw(rsInt, { method:`${coin} withdraw`, displayAmount: fiatAmount, displayCurrency: fiat, rsAmount: rsInt, meta:{ coin, to: withdrawAddress } });
    onClose();
  };
  const doWithdrawRobux = () => {
    if (!robuxUser.trim()) return setBanner("Enter Roblox username.");
    if (rsInt <= 0) return setBanner("Enter a valid amount.");
    if (rsInt > balance) return setBanner("Balance too low.");
    withdraw(rsInt, { method:"ROBUX", displayAmount: rsInt / brlPerFiat, displayCurrency: fiat, rsAmount: rsInt, meta:{ robloxUser: robuxUser } });
    onClose();
  };
  const applyCode = () => {
    const el = document.getElementById("affiliate-input") as HTMLInputElement | null;
    const v = el?.value.trim().toUpperCase() || "";
    if (!v) return;
    if (!affiliateCode) {
      setAffiliateCode(v);
      applyAffiliate(100);
      setBanner(`Code ${v} applied (+R$100).`);
    } else {
      setBanner(`Code already used: ${affiliateCode}`);
    }
  };

  const notEnough = rsInt > balance && (tab === "withdraw");

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.6)", display:"grid", placeItems:"center", zIndex:50 }}>
      <div style={{ width:520, background:"#101010", border:"1px solid rgba(255,255,255,0.12)", borderRadius:12, color:"#fff" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 16px", borderBottom:"1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ fontWeight:700 }}>Wallet</div>
          <button onClick={onClose} style={{ color:"#aaa", background:"transparent", border:0, cursor:"pointer" }}>✕</button>
        </div>

        {/* banner */}
        {banner && (
          <div style={{ background: notEnough ? "#7f1d1d" : "#1f2937", borderBottom:"1px solid rgba(255,255,255,0.08)", padding:"8px 12px", color:"#fff" }}>
            {banner}
          </div>
        )}

        <div style={{ display:"flex", gap:8, padding:12, flexWrap:"wrap" }}>
          {(["deposit","withdraw","affiliate","rates"] as const).map(t => (
            <button key={t} onClick={() => { setTab(t); setBanner(""); }}
              style={{ padding:"8px 12px", borderRadius:8, background: tab===t ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", cursor:"pointer", fontSize:13 }}>
              {t[0].toUpperCase()+t.slice(1)}
            </button>
          ))}
        </div>

        {/* Deposit */}
        {tab === "deposit" && (
          <div style={{ padding:"0 16px 16px", display:"grid", gap:12 }}>
            <CoinRow coin={coin} setCoin={setCoin} logos={logos} />
            <FiatRow fiat={fiat} setFiat={setFiat} fiatAmount={fiatAmount} setFiatAmount={setFiatAmount} />
            <CalcRow rsInt={rsInt} rsAmountManual={rsAmountManual} setRsAmountManual={setRsAmountManual} fiat={fiat} brlPerFiat={brlPerFiat} usdPerCoin={usdPerCoin} coinsFromFiat={coinsFromFiat} />
            {/* Project address (READ-ONLY) */}
            <div style={{ fontSize:12, opacity:.8 }}>
              Send {coin} to this address:
              <div style={{ marginTop:6, padding:"8px 10px", border:"1px solid rgba(255,255,255,0.12)", borderRadius:8, background:"#0b0b0b", userSelect:"all" }}>
                {projectDepositAddrs[coin]}
              </div>
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={doDeposit} style={primaryBtn}>I Sent the Payment</button>
              <button onClick={onClose} style={ghostBtn}>Close</button>
            </div>
          </div>
        )}

        {/* Withdraw */}
        {tab === "withdraw" && (
          <div style={{ padding:"0 16px 16px", display:"grid", gap:12 }}>
            <CoinRow coin={coin} setCoin={setCoin} logos={logos} includeRobux />
            <FiatRow fiat={fiat} setFiat={setFiat} fiatAmount={fiatAmount} setFiatAmount={setFiatAmount} />
            <CalcRow rsInt={rsInt} rsAmountManual={rsAmountManual} setRsAmountManual={setRsAmountManual} fiat={fiat} brlPerFiat={brlPerFiat} usdPerCoin={usdPerCoin} coinsFromFiat={coinsFromFiat} />
            {/* crypto */}
            {(coin==="BTC"||coin==="ETH"||coin==="LTC"||coin==="SOL") && (
              <>
                <label style={label}>Your {coin} address
                  <input value={withdrawAddress} onChange={e=>setWithdrawAddress(e.target.value)} style={input} placeholder={`${coin} address`} />
                </label>
                <div style={{ display:"flex", gap:8 }}>
                  <button onClick={doWithdrawCoin} style={{ ...primaryBtn, opacity: notEnough ? .6 : 1, pointerEvents: notEnough ? "none" : "auto" }}>
                    Withdraw
                  </button>
                  <button onClick={onClose} style={ghostBtn}>Cancel</button>
                </div>
              </>
            )}
            {/* Robux */}
            <div style={{ borderTop:"1px solid rgba(255,255,255,0.08)", paddingTop:12 }}>
              <div style={{ fontWeight:700, marginBottom:8 }}>Or Withdraw Robux</div>
              <label style={label}>Roblox Username
                <input value={robuxUser} onChange={e=>setRobuxUser(e.target.value)} style={input} placeholder="Roblox username" />
              </label>
              <div style={{ display:"flex", gap:8, marginTop:8 }}>
                <button onClick={doWithdrawRobux} style={{ ...primaryBtn, opacity: notEnough ? .6 : 1, pointerEvents: notEnough ? "none" : "auto" }}>
                  Claim Robux
                </button>
              </div>
              <div style={{ fontSize:12, opacity:.7, marginTop:6 }}>Robux claims are manual (demo).</div>
            </div>
          </div>
        )}

        {/* Affiliate */}
        {tab === "affiliate" && (
          <div style={{ padding:"0 16px 16px" }}>
            <label style={label}>Affiliate / Creator Code</label>
            <input id="affiliate-input" defaultValue={affiliateCode} placeholder="ENTER-CODE" style={{ ...input, textTransform:"uppercase", marginTop:6 }} />
            <div style={{ display:"flex", gap:8, marginTop:12 }}>
              <button onClick={applyCode} style={primaryBtn}>Apply</button>
              <button onClick={onClose} style={ghostBtn}>Close</button>
            </div>
            <div style={{ fontSize:12, opacity:.7, marginTop:8 }}>First code grants a one-time +R$100 bonus.</div>
          </div>
        )}

        {/* Rates */}
        {tab === "rates" && (
          <div style={{ padding:"0 16px 16px", display:"grid", gap:12 }}>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:8 }}>
              <label style={label}>BRL per 1 USD<input type="number" value={rates.BRL_PER_USD} onChange={e=>setRates({ ...rates, BRL_PER_USD: parseFloat(e.target.value || "0") })} style={input} /></label>
              <label style={label}>BRL per 1 EUR<input type="number" value={rates.BRL_PER_EUR} onChange={e=>setRates({ ...rates, BRL_PER_EUR: parseFloat(e.target.value || "0") })} style={input} /></label>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:8 }}>
              {COINS.map(c => (
                <label key={c} style={label}>USD per 1 {c}
                  <input type="number" value={rates.USD_PER_COIN[c]} onChange={e=>setRates({ ...rates, USD_PER_COIN: { ...rates.USD_PER_COIN, [c]: parseFloat(e.target.value || "0") } })} style={input} />
                </label>
              ))}
            </div>
            <button onClick={saveRates} style={primaryBtn}>Save Rates</button>
          </div>
        )}
      </div>
    </div>
  );
}

function CoinRow({ coin, setCoin, logos, includeRobux = false }:{
  coin: Coin; setCoin: (c: any) => void; logos: Record<string,string>; includeRobux?: boolean;
}) {
  const items = includeRobux ? [...COINS, "ROBUX"] : COINS;
  return (
    <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
      {items.map((c: any) => (
        <button key={c} onClick={() => setCoin(c)} style={{
          display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:8,
          background: coin===c ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.06)",
          border:"1px solid rgba(255,255,255,0.12)", color:"#fff", cursor:"pointer"
        }}>
          {c === "ROBUX" ? <span>🟩</span> : <img src={logos[c]} alt={c} width={18} height={18} />}
          <span style={{ fontWeight:700 }}>{c}</span>
        </button>
      ))}
    </div>
  );
}
function FiatRow({ fiat, setFiat, fiatAmount, setFiatAmount }:{
  fiat:"USD"|"EUR"; setFiat:(f:"USD"|"EUR")=>void; fiatAmount:number; setFiatAmount:(n:number)=>void;
}) {
  return (
    <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
      <div>Show amounts in:</div>
      <select value={fiat} onChange={e=>setFiat(e.target.value as any)} style={inputSmall}>
        <option>USD</option><option>EUR</option>
      </select>
      <input type="number" value={fiatAmount} min={0} onChange={e=>setFiatAmount(parseFloat(e.target.value || "0"))} style={inputSmall} />
    </div>
  );
}
function CalcRow({ rsInt, rsAmountManual, setRsAmountManual, fiat, brlPerFiat, usdPerCoin, coinsFromFiat }:{
  rsInt:number; rsAmountManual:string; setRsAmountManual:(v:string)=>void; fiat:"USD"|"EUR"; brlPerFiat:number; usdPerCoin:number; coinsFromFiat:number;
}) {
  return (
    <div style={{ fontSize:13, opacity:.9 }}>
      <div style={{ marginBottom:6 }}>1 {fiat} = R$ {brlPerFiat}</div>
      <div>≈ <strong>R$ {rsInt.toLocaleString()}</strong> • Coins ≈ {(coinsFromFiat).toFixed(6)} (at ${usdPerCoin}/coin)</div>
      <label style={{ display:"block", marginTop:8 }}>Override R$ amount (optional)
        <input value={rsAmountManual} onChange={e=>setRsAmountManual(e.target.value)} placeholder={`R$ ${rsInt}`} style={input} />
      </label>
    </div>
  );
}
const label: React.CSSProperties = { fontSize:12, opacity:.85, display:"block" };
const input: React.CSSProperties = { width:"100%", padding:"8px 10px", borderRadius:8, border:"1px solid rgba(255,255,255,0.12)", background:"#0b0b0b", color:"#fff", marginTop:6 };
const inputSmall: React.CSSProperties = { padding:"6px 8px", borderRadius:8, border:"1px solid rgba(255,255,255,0.12)", background:"#0b0b0b", color:"#fff" };
const primaryBtn: React.CSSProperties = { padding:"8px 12px", borderRadius:8, background:"#22c55e", color:"#0b0f0c", border:"1px solid rgba(0,0,0,0.1)", cursor:"pointer", fontWeight:700 };
const ghostBtn: React.CSSProperties   = { padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.06)", color:"#fff", border:"1px solid rgba(255,255,255,0.12)", cursor:"pointer" };
