"use client";
import { useLocalStorage } from "@/lib/useLocalStorage";

export type Totals = { deposited: number; wagered: number; withdrawn: number; affiliateBonus: number };
export type Tx = { ts: string; kind: "deposit" | "withdraw"; method: string; displayAmount: number; displayCurrency: "USD"|"EUR"; rsAmount: number; meta?: any };

export function useBalance() {
  const [balance, setBalance] = useLocalStorage<number>("balance", 1000);
  const [totals, setTotals] = useLocalStorage<Totals>("totals", {
    deposited: 0, wagered: 0, withdrawn: 0, affiliateBonus: 0
  });
  const [history, setHistory] = useLocalStorage<Tx[]>("txHistory", []);

  const deposit = (rsAmount: number, tx?: Omit<Tx,"kind"|"ts">) => {
    if (rsAmount <= 0) return;
    setBalance(balance + rsAmount);
    setTotals({ ...totals, deposited: totals.deposited + rsAmount });
    if (tx) setHistory([{ ts: new Date().toISOString(), kind: "deposit", ...tx }, ...history]);
  };
  const spend = (rsAmount: number) => {
    if (rsAmount <= 0) return true;
    if (balance >= rsAmount) {
      setBalance(balance - rsAmount);
      setTotals({ ...totals, wagered: totals.wagered + rsAmount });
      return true;
    }
    return false;
  };
  const withdraw = (rsAmount: number, tx?: Omit<Tx,"kind"|"ts">) => {
    if (rsAmount <= 0) return;
    const a = Math.min(rsAmount, balance);
    setBalance(balance - a);
    setTotals({ ...totals, withdrawn: totals.withdrawn + a });
    if (tx) setHistory([{ ts: new Date().toISOString(), kind: "withdraw", ...tx }, ...history]);
  };
  const applyAffiliate = (bonus: number) => {
    if (bonus <= 0) return;
    setBalance(balance + bonus);
    setTotals({ ...totals, affiliateBonus: totals.affiliateBonus + bonus });
  };

  return { balance, setBalance, totals, history, setHistory, deposit, spend, withdraw, applyAffiliate };
}
