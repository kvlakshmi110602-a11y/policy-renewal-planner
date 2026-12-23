// Policy Renewal Planner core — sample data only, illustrative, not insurance advice.
// All money is integer cents. Dates are ISO yyyy-mm-dd; "asOf" is injectable for tests.
const DAY=86400000;
const CHECKLIST=["Review coverage amount","Confirm beneficiaries / insured details","Check premium change","Update payment method","Compare alternatives","Record decision"];
const SAMPLE_POLICIES=[
 {id:"POL-1001",product:"Term Life Insurance",coverageCents:50000000,currentPremiumMonthlyCents:4200,renewalPremiumMonthlyCents:5100,renewalDate:"2026-12-28",graceDays:31,autopay:true,status:"reviewing",checklistDone:[0,1,2]},
 {id:"POL-1002",product:"Home Insurance",coverageCents:45000000,currentPremiumMonthlyCents:11800,renewalPremiumMonthlyCents:13250,renewalDate:"2027-01-15",graceDays:15,autopay:false,status:"planned",checklistDone:[0]},
 {id:"POL-1003",product:"Auto Insurance",coverageCents:10000000,currentPremiumMonthlyCents:9600,renewalPremiumMonthlyCents:9100,renewalDate:"2027-02-01",graceDays:10,autopay:true,status:"planned",checklistDone:[]},
 {id:"POL-1004",product:"Disability Insurance",coverageCents:6000000,currentPremiumMonthlyCents:5400,renewalPremiumMonthlyCents:5400,renewalDate:"2026-12-18",graceDays:31,autopay:false,status:"reviewing",checklistDone:[0,2,3]},
 {id:"POL-1005",product:"Umbrella Liability",coverageCents:100000000,currentPremiumMonthlyCents:2800,renewalPremiumMonthlyCents:3150,renewalDate:"2027-03-10",graceDays:15,autopay:true,status:"decided",checklistDone:[0,1,2,3,4,5]},
 {id:"POL-1006",product:"Long-Term Care (sample)",coverageCents:20000000,currentPremiumMonthlyCents:14500,renewalPremiumMonthlyCents:16800,renewalDate:"2026-11-20",graceDays:31,autopay:false,status:"planned",checklistDone:[]},
];
const TRANSITIONS={planned:["reviewing"],reviewing:["planned","decided"],decided:["reviewing","completed"],completed:[]};
function parseDate(s){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||"");if(!m)return null;const d=Date.UTC(+m[1],+m[2]-1,+m[3]);return Number.isNaN(d)?null:d;}
function daysUntil(renewalDate,asOf){const a=parseDate(asOf),b=parseDate(renewalDate);if(a===null||b===null)return null;return Math.round((b-a)/DAY);}
function urgency(days,graceDays){
 if(days===null)return "unknown";
 if(days<0)return -days<=graceDays?"overdue-in-grace":"lapsed-risk";
 if(days<=7)return "due-within-7-days";
 if(days<=30)return "due-within-30-days";
 if(days<=60)return "due-within-60-days";
 return "later";
}
function readiness(policy){const doneSet=new Set(policy.checklistDone||[]);const done=doneSet.size;return {done,total:CHECKLIST.length,pct:Math.round(done/CHECKLIST.length*100),missing:CHECKLIST.filter((_,i)=>!doneSet.has(i))};}
function options(policy){
 const base=policy.renewalPremiumMonthlyCents;
 const scaled=f=>Math.round(base*f);
 return [
  {key:"renew-as-is",label:"Renew as-is",coverageCents:policy.coverageCents,monthlyPremiumCents:base,annualPremiumCents:base*12,note:"Keep current coverage at the renewal premium."},
  {key:"reduce-20",label:"Reduce coverage 20% (illustrative)",coverageCents:Math.round(policy.coverageCents*0.8),monthlyPremiumCents:scaled(0.8),annualPremiumCents:scaled(0.8)*12,note:"Illustrative proportional premium only; real pricing is not linear."},
  {key:"increase-20",label:"Increase coverage 20% (illustrative)",coverageCents:Math.round(policy.coverageCents*1.2),monthlyPremiumCents:scaled(1.2),annualPremiumCents:scaled(1.2)*12,note:"May require underwriting/eligibility in real life; sample math only."},
  {key:"compare",label:"Compare alternatives before deciding",coverageCents:policy.coverageCents,monthlyPremiumCents:null,annualPremiumCents:null,note:"No fake quote is invented — comparison needs real quotes."},
 ];
}
function analyze(policy,asOf="2026-12-23"){
 const days=daysUntil(policy.renewalDate,asOf);
 const change=policy.renewalPremiumMonthlyCents-policy.currentPremiumMonthlyCents;
 const pct=policy.currentPremiumMonthlyCents?Math.round(change/policy.currentPremiumMonthlyCents*1000)/10:0;
 const band=urgency(days,policy.graceDays);
 const ready=readiness(policy);
 const actions=[];
 if(band==="lapsed-risk")actions.push("Contact the insurer immediately — sample grace period has passed.");
 else if(band==="overdue-in-grace")actions.push("Pay or confirm renewal now — inside the sample grace period.");
 else if(days!==null&&days<=30)actions.push("Decide before the renewal date; do not rely on grace period.");
 if(!policy.autopay)actions.push("Autopay is off — confirm payment method and due date.");
 if(Math.abs(pct)>=10)actions.push("Premium change is 10% or more — review coverage and compare alternatives.");
 ready.missing.slice(0,2).forEach(m=>actions.push("Checklist: "+m+"."));
 return {...policy,asOf,daysUntilRenewal:days,urgency:band,premiumChangeMonthlyCents:change,premiumChangeAnnualCents:change*12,premiumChangePct:pct,readiness:ready,options:options(policy),recommendedActions:actions,disclaimer:"Sample data only. Illustrative planning tool — not insurance advice and not a quote."};
}
function summarize(policies,asOf="2026-12-23"){
 const rows=policies.map(p=>analyze(p,asOf)).sort((a,b)=>a.daysUntilRenewal-b.daysUntilRenewal);
 const byUrgency={};rows.forEach(r=>byUrgency[r.urgency]=(byUrgency[r.urgency]||0)+1);
 return {asOf,count:rows.length,byUrgency,nextRenewal:rows[0]||null,
  totalCurrentMonthlyCents:rows.reduce((s,r)=>s+r.currentPremiumMonthlyCents,0),
  totalRenewalMonthlyCents:rows.reduce((s,r)=>s+r.renewalPremiumMonthlyCents,0),
  totalChangeMonthlyCents:rows.reduce((s,r)=>s+r.premiumChangeMonthlyCents,0),
  needingAttention:rows.filter(r=>["lapsed-risk","overdue-in-grace","due-within-7-days","due-within-30-days"].includes(r.urgency)).length,
  policies:rows,disclaimer:"Sample data only. Illustrative planning tool — not insurance advice and not a quote."};
}
function validateDecision(policy,input={}){
 const errors={};
 if(input.status!==undefined){
   if(!TRANSITIONS[policy.status])errors.status="Unknown current status.";
   else if(input.status!==policy.status&&!TRANSITIONS[policy.status].includes(input.status))errors.status=`Cannot move from ${policy.status} to ${input.status}.`;
   if(input.status==="decided"&&!(input.note||"").trim())errors.note="A decision note is required when marking decided.";
 }
 if(input.checklistDone!==undefined){
   if(!Array.isArray(input.checklistDone)||input.checklistDone.some(i=>!Number.isInteger(i)||i<0||i>=CHECKLIST.length))errors.checklistDone="Checklist items must be valid indexes.";
 }
 if(input.note!==undefined&&String(input.note).length>500)errors.note="Note must be 500 characters or fewer.";
 return errors;
}
function createStore(policies=SAMPLE_POLICIES){
 const rows=policies.map(p=>({...p,checklistDone:[...(p.checklistDone||[])]}));
 return {
  list:(asOf)=>summarize(rows,asOf),
  get:(id,asOf)=>{const p=rows.find(r=>r.id===id);return p?analyze(p,asOf):null;},
  update:(id,input={})=>{const p=rows.find(r=>r.id===id);if(!p)return{error:"not-found"};
    const errors=validateDecision(p,input);if(Object.keys(errors).length)return{errors};
    if(input.status!==undefined)p.status=input.status;
    if(input.checklistDone!==undefined)p.checklistDone=[...new Set(input.checklistDone)].sort((a,b)=>a-b);
    if(input.note!==undefined)p.decisionNote=String(input.note).trim();
    return{policy:analyze(p,input.asOf)};}
 };
}
module.exports={CHECKLIST,SAMPLE_POLICIES,TRANSITIONS,daysUntil,urgency,readiness,options,analyze,summarize,validateDecision,createStore};
