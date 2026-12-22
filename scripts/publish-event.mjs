// Server-side adapter example: one generic non-sensitive event to the private FinFlow API.
// Use a trusted environment, never a public browser or a token embedded in HTML.
const [workspace,kind,id,subject,mode='test']=process.argv.slice(2);
if(!['sysora','terrennova'].includes(workspace)||!kind||!id||!subject)throw Error('Usage: node scripts/publish-event.mjs sysora lead.created stable-id "Referencia" test');
const origin=process.env.FINFLOW_ORIGIN||'http://127.0.0.1:3010';
const token=workspace==='sysora'?process.env.FINFLOW_SYSORA_TOKEN:process.env.FINFLOW_TERRENNOVA_TOKEN;
if(!token)throw Error('Missing workspace token');
const body={id,kind,subject,mode,occurredAt:process.env.FINFLOW_EVENT_OCCURRED_AT||new Date().toISOString()};
const res=await fetch(origin.replace(/\/$/,'')+'/api/finflow/v1/workspaces/'+workspace+'/events',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+token},body:JSON.stringify(body)});
const result=await res.json();if(!res.ok)throw Error('FinFlow '+res.status+': '+result.error);console.log(JSON.stringify({accepted:true,duplicate:result.duplicate,id:result.event.id}));
