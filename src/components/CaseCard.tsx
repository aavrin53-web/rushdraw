import { type Case } from "@/lib/cases";
export default function CaseCard({ data, onOpen }: { data: Case; onOpen: (c: Case) => void }) {
  return (
    <button onClick={() => onOpen(data)} style={{
      width:"100%", textAlign:"left", color:"#fff",
      background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)",
      borderRadius:12, overflow:"hidden", cursor:"pointer"
    }}>
      <div style={{ position:"relative", aspectRatio:"16/9", background:"#0e0e0e" }}>
        {data.imageUrl
          ? <img src={data.imageUrl} alt={data.name} style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }} />
          : <div style={{ width:"100%", height:"100%", background:"linear-gradient(135deg,#111,#1f2937)" }} />}
      </div>
      <div style={{ padding:12 }}>
        <div style={{ fontSize:16, fontWeight:700 }}>{data.name}</div>
        <div style={{ fontSize:12, opacity:.75, marginTop:6 }}>Price: R$ {data.price}</div>
      </div>
    </button>
  );
}