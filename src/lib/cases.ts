export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary" | "godly";
export type Item = { id: string; name: string; rarity: Rarity; value: number };
export type Case = { id: string; name: string; price: number; imageUrl?: string; items: Item[]; weights: Record<Rarity, number>; };
export const RARITY_ORDER: Rarity[] = ["common","uncommon","rare","epic","legendary","godly"];
export const RARITY_COLORS: Record<Rarity,string> = { common:"#9ca3af", uncommon:"#22c55e", rare:"#3b82f6", epic:"#a855f7", legendary:"#f59e0b", godly:"#ef4444" };

export const CASES: Case[] = [
  {
    id: "luckysmell",
    name: "Luckysmell",
    price: 50,
    imageUrl: "/cases/luckysmell.png", // place your image here
    weights: { common:.55, uncommon:.25, rare:.12, epic:.05, legendary:.025, godly:.005 },
    items: [
      { id:"c1", name:"Basic Visor", rarity:"common", value:8 },
      { id:"c2", name:"Grey Cap", rarity:"common", value:10 },
      { id:"u1", name:"Gold Brick", rarity:"uncommon", value:22 },
      { id:"u2", name:"Silver Brick", rarity:"uncommon", value:24 },
      { id:"r1", name:"Honey Top Hat", rarity:"rare", value:70 },
      { id:"e1", name:"Epic Wings", rarity:"epic", value:220 },
      { id:"l1", name:"Legendary Phoenix", rarity:"legendary", value:850 },
      { id:"g1", name:"Godly Valk", rarity:"godly", value:3000 },
    ],
  },
];

export function rollItemFromCase(c: Case): Item {
  const r = Math.random(); let acc = 0; let chosen: Rarity = "common";
  for (const rar of RARITY_ORDER) { acc += c.weights[rar] ?? 0; if (r <= acc) { chosen = rar; break; } }
  const pool = c.items.filter(i => i.rarity === chosen);
  return pool[Math.floor(Math.random() * pool.length)] ?? c.items[0];
}