import {createServer} from 'node:http';
import {timingSafeEqual,createHash} from 'node:crypto';
import {mkdirSync, readFileSync, writeFileSync, renameSync,existsSync,statSync} from 'node:fs';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateMonthly,WORKSPACES} from '../src/services/core/WorkspaceData.js';
const SOURCE_URL='https://integridad-hidrica-chile.mightybeech67.chatgpt.site/api/v1/water-bodies';
const kinds={sysora:['lead.created','lead.replied','proposal.sent','deal.won','deal.lost'],terrennova:['partner.contacted','partner.replied','funding.requested','funding.confirmed','project.started','environment.snapshot']};
const validWorkspace=x=>Object.hasOwn(kinds,x);
const eq=(a,b)=>typeof a==='string'&&typeof b==='string'&&b.length>=24&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const safeText=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max&&!/[\x00-\x1f]/.test(v);
function fail(message,status=400){return Object.assign(new Error(message),{status});}
function validateEvent(workspace,input){
  if(!input||typeof input!=='object'||!kinds[workspace].includes(input.kind))throw fail('Tipo de evento no permitido');
  if(!safeText(input.id,100)||!/^[-a-zA-Z0-9_.:]+$/.test(input.id))throw fail('ID de evento obligatorio');
  if(!safeText(input.subject,160))throw fail('Referencia o nombre inválido');
  if(!['test','real'].includes(input.mode))throw fail('mode debe ser test o real');
  if(typeof input.occurredAt!=='string'||!Number.isFinite(Date.parse(input.occurredAt))||!/^\d{4}-\d{2}-\d{2}T/.test(input.occurredAt))throw fail('Fecha ISO obligatoria');
  const out={id:input.id,kind:input.kind,subject:input.subject.trim(),mode:input.mode,occurredAt:new Date(input.occurredAt).toISOString()};
  if(input.amount!=null){
    if(!['funding.requested','funding.confirmed','deal.won','proposal.sent'].includes(input.kind)||!Number.isFinite(input.amount)||input.amount<0||input.amount>1e15||input.currency!=='CLP')throw fail('Monto inválido o moneda distinta de CLP');
    out.amount=input.amount;out.currency='CLP';
  }
  if(input.kind==='environment.snapshot'){
    if(input.mode!=='test'||!Number.isSafeInteger(input.catalogCount)||input.catalogCount<0||input.catalogCount>100000)throw fail('El catálogo del demostrador se registra como test, no medición real');
    out.catalogCount=input.catalogCount;out.source=SOURCE_URL;
  }
  return out;
}
function loadStore(file){
  if(!existsSync(file))return {sysora:{financials:[],events:[]},terrennova:{financials:[],events:[]}};
  return JSON.parse(readFileSync(file,'utf8'));
}
function saveStore(file,store){
  mkdirSync(dirname(file),{recursive:true,mode:0o700});const temp=file+'.tmp';writeFileSync(temp,JSON.stringify(store),{mode:0o600});renameSync(temp,file);
}
function json(res,status,body){res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(body));}
async function readJson(req){let n=0;const parts=[];for await(const chunk of req){n+=chunk.length;if(n>1024*1024)throw fail('Cuerpo demasiado grande',413);parts.push(chunk);}try{return JSON.parse(Buffer.concat(parts).toString('utf8'));}catch{throw fail('JSON inválido');}}
function summarize(events){
  const result={real:{},test:{}};
  for(const e of events){const map=result[e.mode];map[e.kind]=(map[e.kind]||0)+1;}
  return result;
}
const RULES = {
 'lead.created': 'Calificar necesidad, presupuesto y adecuación del prospecto.',
 'lead.replied': 'Revisar respuesta y preparar siguiente paso; no enviar sin autorización.',
 'proposal.sent': 'Revisar estado y acordar seguimiento.',
 'deal.won': 'Preparar planificación y revisar facturación; no registrar cobro automáticamente.',
 'deal.lost': 'Documentar motivo y evitar seguimiento no solicitado.',
 'partner.contacted': 'Verificar respuesta y mantener registro de seguimiento.',
 'partner.replied': 'Evaluar encaje y preparar propuesta de trabajo.',
 'funding.requested': 'Verificar requisitos, hitos y estado de financiación.',
 'funding.confirmed': 'Verificar documentos, condiciones y calendario antes de comprometer gastos.',
 'project.started': 'Revisar hitos técnicos y presupuesto.',
 'environment.snapshot': 'Revisar catálogo de demostración; no inferir cumplimiento ambiental.',
};
function actionsFor(workspace){
 const done=workspace.reviewed||[];
 return workspace.events.filter(e=>RULES[e.kind]).slice(-200).reverse().map(e=>({id:e.id,mode:e.mode,subject:e.subject,suggestion:RULES[e.kind],reviewed:done.includes(e.id)}));
}
function serveStatic(req,res,root,path){
  if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'Método no permitido'});
  let target;try{target=resolve(root,'.'+decodeURIComponent(path));}catch{return json(res,400,{error:'Ruta inválida'});}
  if(!(target===root||target.startsWith(root+sep)))return json(res,403,{error:'Ruta no permitida'});
  if(!existsSync(target)||!statSync(target).isFile()){
    if(extname(path))return json(res,404,{error:'No encontrado'});
    target=resolve(root,'index.html');
  }
  if(!existsSync(target))return json(res,503,{error:'Ejecuta npm run build primero'});
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.mp4':'video/mp4','.png':'image/png','.woff2':'font/woff2'};
  res.writeHead(200,{'content-type':types[extname(target)]||'application/octet-stream','x-content-type-options':'nosniff','cache-control':extname(target)==='.html'?'no-store':'public, max-age=300'});
  res.end(req.method==='HEAD'?undefined:readFileSync(target));
}
export function createIntegrationServer({adminToken,sysoraToken,terrennovaToken,sysoraReadToken,terrennovaReadToken,storeFile,staticRoot,fetchImpl=globalThis.fetch}={}){
  if(!adminToken||adminToken.length<24)throw new Error('FINFLOW_ADMIN_TOKEN debe tener al menos 24 caracteres');
  const keys={sysora:sysoraToken,terrennova:terrennovaToken};
  const readKeys={sysora:sysoraReadToken,terrennova:terrennovaReadToken};
  const tokenList=[adminToken,...Object.values(keys).filter(Boolean),...Object.values(readKeys).filter(Boolean)];
  if(new Set(tokenList).size!==tokenList.length||tokenList.some(k=>k.length<24))throw new Error('Los tokens deben ser distintos y de al menos 24 caracteres');
  if(!storeFile)throw new Error('FINFLOW_STORE requerido');
  const server=createServer(async(req,res)=>{
    try{
      const path=new URL(req.url,'http://localhost').pathname;
      if(!path.startsWith('/api/finflow/v1/'))return staticRoot?serveStatic(req,res,resolve(staticRoot),path):json(res,404,{error:'Ruta no disponible'});
      if(path==='/api/finflow/v1/health'&&req.method==='GET')return json(res,200,{status:'ok',version:1});
      // Compatibility with existing finflow.sysora.io/business/ JSON importer.
      // Read-only token for this workspace, never the admin or write token.
      const business=path.match(/^\/api\/finflow\/v1\/business\/(sysora|terrennova)\/(\d{4}-(?:0[1-9]|1[0-2]))$/);
      if(business){
        const [,workspace,month]=business;
        const allowed='https://finflow.sysora.io';
        const origin=req.headers.origin;
        if(origin&&origin!==allowed)return json(res,403,{error:'Origen no permitido'});
        if(origin===allowed){res.setHeader('Access-Control-Allow-Origin',allowed);res.setHeader('Vary','Origin');}
        if(req.method==='OPTIONS'){
          res.writeHead(204,{'Access-Control-Allow-Methods':'GET, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'300'});return res.end();
        }
        if(req.method!=='GET')return json(res,405,{error:'Método no permitido'});
        const auth=(req.headers.authorization||'').startsWith('Bearer ')?req.headers.authorization.slice(7):'';
        if(!eq(auth,readKeys[workspace]))return json(res,401,{error:'Token de lectura del espacio requerido'});
        const row=loadStore(storeFile)[workspace].financials.find(x=>x.month===month);
        if(!row)return json(res,404,{error:'No hay datos verificados de este periodo'});
        const required=['revenue','expenses','capacityUsed','adSpend','overdue'];
        if(!required.every(k=>Number.isFinite(row[k])))return json(res,422,{error:'Indicadores incompletos; no se inventarán valores',missing:required.filter(k=>!Number.isFinite(row[k]))});
        return json(res,200,{ingresos:row.revenue,gastos:row.expenses,capacidad:row.capacityUsed,publicidad:row.adSpend,vencido:row.overdue,moneda:'CLP',periodo:month});
      }
      const match=path.match(/^\/api\/finflow\/v1\/workspaces\/([a-z]+)(?:\/(events|financials|sync-water|review))?$/);
      if(!match||!validWorkspace(match[1]))return json(res,404,{error:'Espacio o ruta desconocido'});
      const [,workspace,action]=match;
      const auth=(req.headers.authorization||'').startsWith('Bearer ')?req.headers.authorization.slice(7):'';
      const admin=eq(auth,adminToken);
      if(!admin&&!(action==='events'&&req.method==='POST'&&eq(auth,keys[workspace])))return json(res,401,{error:'Autorización requerida'});
      if(req.method==='GET'&&!action){const w=loadStore(storeFile)[workspace];return json(res,200,{workspace,profile:WORKSPACES[workspace],...w,counts:summarize(w.events),actions:actionsFor(w),connectorConfigured:!!keys[workspace]});}
      if(req.method==='PUT'&&action==='financials'){
        const {rows,currency}=await readJson(req);if(currency!=='CLP')throw fail('Moneda del espacio: CLP');const financials=validateMonthly(rows);
        const store=loadStore(storeFile);store[workspace].financials=financials;saveStore(storeFile,store);return json(res,200,{financials});
      }
      if(req.method==='POST'&&action==='review'){
        const {id}=await readJson(req);const store=loadStore(storeFile),w=store[workspace];
        if(!w.events.some(e=>e.id===id))throw fail('Evento no encontrado',404);
        w.reviewed=[...new Set([...(w.reviewed||[]),id])];saveStore(storeFile,store);return json(res,200,{reviewed:true,id});
      }
      let event;
      if(req.method==='POST'&&action==='events')event=validateEvent(workspace,await readJson(req));
      else if(req.method==='POST'&&action==='sync-water'&&workspace==='terrennova'){
        let response,body;try{response=await fetchImpl(SOURCE_URL,{signal:AbortSignal.timeout(10000),redirect:'error'});if(!response.ok)throw new Error();body=await response.json();if(!Number.isSafeInteger(body.total)||body.total<0||!Array.isArray(body.items)||body.total!==body.items.length)throw new Error();}catch{throw fail('No fue posible verificar el catálogo del observatorio. No se registraron datos.',502);}
        const signature=createHash('sha256').update(JSON.stringify(body.items)).digest('hex').slice(0,24);
        event=validateEvent(workspace,{id:'water-'+signature,kind:'environment.snapshot',subject:'Catálogo del Observatorio de Integridad Hídrica (demostración)',mode:'test',occurredAt:new Date().toISOString(),catalogCount:body.total});
      } else return json(res,405,{error:'Método no permitido'});
      const store=loadStore(storeFile),events=store[workspace].events;
      const prev=events.find(e=>e.id===event.id);
      if(prev){
        const compare=x=>JSON.stringify({...x,receivedAt:undefined,occurredAt:action==='sync-water'?undefined:x.occurredAt});
        if(compare(prev)!==compare(event))throw fail('ID existente con distintos datos',409);
        return json(res,200,{duplicate:true,event:prev});
      }
      if(events.length>=20000)throw fail('Límite del piloto alcanzado',409);
      event.receivedAt=new Date().toISOString();events.push(event);saveStore(storeFile,store);
      return json(res,201,{duplicate:false,event});
    }catch(e){if(!res.headersSent)json(res,e.status||400,{error:e.status?e.message:(e instanceof SyntaxError?'Datos inválidos':e.message.startsWith('Registro')||e.message.startsWith('Se requiere')?e.message:'No se pudo completar la operación')});}
  });
  return server;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const server=createIntegrationServer({adminToken:process.env.FINFLOW_ADMIN_TOKEN,sysoraToken:process.env.FINFLOW_SYSORA_TOKEN,terrennovaToken:process.env.FINFLOW_TERRENNOVA_TOKEN,sysoraReadToken:process.env.FINFLOW_SYSORA_READ_TOKEN,terrennovaReadToken:process.env.FINFLOW_TERRENNOVA_READ_TOKEN,storeFile:resolve(process.env.FINFLOW_STORE||'var/finflow.json'),staticRoot:resolve('dist')});
  server.listen(Number(process.env.PORT||3010),process.env.HOST||'127.0.0.1',()=>console.log('FinFlow integration server started'));
}
