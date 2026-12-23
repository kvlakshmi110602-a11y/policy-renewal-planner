import {useEffect,useState} from "react";
import type {PolicyRow} from "../types";
// Accessible React/TypeScript view over the Node.js REST API. Sample data only.
export default function PolicyRenewalPlanner(){
 const [rows,setRows]=useState<PolicyRow[]>([]);const [msg,setMsg]=useState("Loading sample policies…");
 useEffect(()=>{fetch("/api/policies").then(r=>r.json()).then(d=>{setRows(d.policies);setMsg(`${d.needingAttention} of ${d.count} sample policies need attention.`);}).catch(()=>setMsg("Could not load sample policies."));},[]);
 return <main><h1>Policy Renewal Planner</h1><p aria-live="polite">{msg}</p>
 <p>Sample data only — not insurance advice, not a quote.</p>
 {rows.map(p=><article key={p.id}><h2>{p.product}</h2>
 <p>Urgency: <strong>{p.urgency}</strong> · renews {p.renewalDate} ({p.daysUntilRenewal} days) · status {p.status}</p>
 <p>Premium change {p.premiumChangePct}% · checklist {p.readiness.done}/{p.readiness.total} ({p.readiness.pct}%)</p>
 <ul>{p.recommendedActions.map(a=><li key={a}>{a}</li>)}</ul></article>)}
 </main>;
}
