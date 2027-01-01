import {services,calculate} from '../public/business-studio.mjs';
const json=(v,status=200)=>Response.json({...v,mode:'simulation',live_payments:false},{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
const q=(db,s,...p)=>db.prepare(s).bind(...p);
const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(v);
const hex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,'0')).join('');
const cols='id,order_id,reference,service,amount_cents,status,created_at';
const err=(error,status=400)=>json({error},status);
async function body(req,keys){if(!req.headers.get('content-type')?.startsWith('application/json'))throw Error('bad');const reader=req.body?.getReader();if(!reader)throw Error('bad');let count=0,parts=[];while(true){const {done,value}=await reader.read();if(done)break;count+=value.length;if(count>1024){await reader.cancel();throw Error('bad')}parts.push(value)}const d=JSON.parse(await new Blob(parts).text());if(!d||Array.isArray(d)||typeof d!=='object'||Object.keys(d).some(k=>!keys.includes(k)))throw Error('bad');return d}
// This handler is called only AFTER staff JWT authorisation by handleIntake.
// The payment mode is hardcoded to simulation and cannot be toggled to live.
export async function handlePaymentSandbox(req,env){
 const url=new URL(req.url),p=url.pathname,db=env.SIGNAL_DB;if(!db)return err('Sandbox unavailable',503);
 if(req.method!=='GET'&&req.method!=='POST')return err('Method not allowed',405);
 if(req.method==='POST'&&req.headers.get('Origin')!==url.origin)return err('Forbidden',403);
 try{
 if(p==='/staff/api/payment-sandbox'&&req.method==='GET'){
 const [a,b,c]=await Promise.all([q(db,"SELECT count(*) AS count,coalesce(sum(amount_cents),0) AS total,coalesce(sum(CASE WHEN status='simulated_paid' THEN amount_cents ELSE 0 END),0) AS reconciled FROM ss_pay_demo_invoices").first(),q(db,'SELECT '+cols+' FROM ss_pay_demo_invoices ORDER BY created_at DESC LIMIT 50').all(),q(db,'SELECT event,invoice_id,created_at FROM ss_pay_demo_audit ORDER BY seq DESC LIMIT 50').all()]);return json({summary:a,invoices:b.results,audit:c.results});
 }
 if(p==='/staff/api/payment-sandbox/invoice'&&req.method==='POST'){
 let d;try{d=await body(req,['order_id','service','support'])}catch{return err('Invalid demo input')};
 if(!uuid(d.order_id)||!services.some(x=>x.id===d.service)||typeof d.support!=='boolean')return err('Invalid demo input');
 const price=calculate(d.service,d.support),amount=price.first*100;if(!Number.isSafeInteger(amount)||amount<1||amount>10000000)return err('Invalid amount');
 const old=await q(db,'SELECT '+cols+' FROM ss_pay_demo_invoices WHERE order_id=?',d.order_id).first();if(old)return old.amount_cents===amount&&old.service===d.service?json({invoice:old,idempotent:true}):err('Order conflict',409);
 const id=crypto.randomUUID(),ref='DEMO-SS-'+hex(12).toUpperCase();
 const count=await q(db,'SELECT count(*) AS n FROM ss_pay_demo_invoices').first();if(count.n>=100)return err('Sandbox capacity reached; review archived tests',409);
 await q(db,'INSERT INTO ss_pay_demo_invoices(id,order_id,reference,service,amount_cents) VALUES(?,?,?,?,?) ON CONFLICT(order_id) DO NOTHING',id,d.order_id,ref,d.service,amount).run();
 const row=await q(db,'SELECT '+cols+' FROM ss_pay_demo_invoices WHERE order_id=?',d.order_id).first();if(row.amount_cents!==amount||row.service!==d.service)return err('Order conflict',409);return json({invoice:row},row.id===id?201:200);
 }
 if(p==='/staff/api/payment-sandbox/reconcile'&&req.method==='POST'){
 let d;try{d=await body(req,['invoice_id','amount_cents','bank_tx_id','confirm_simulation'])}catch{return err('Invalid demo reconciliation')};
 if(!uuid(d.invoice_id)||!Number.isInteger(d.amount_cents)||d.amount_cents<1||d.amount_cents>10000000||!uuid(d.bank_tx_id)||d.confirm_simulation!==true)return err('Invalid demo reconciliation');
 const invoice=await q(db,'SELECT '+cols+' FROM ss_pay_demo_invoices WHERE id=?',d.invoice_id).first();if(!invoice)return err('Demo invoice missing',404);
 const tx='SIM-'+d.bank_tx_id,prior=await q(db,'SELECT * FROM ss_pay_demo_ledger WHERE bank_tx_id=?',tx).first();
 if(prior)return prior.invoice_id===invoice.id&&prior.amount_cents===d.amount_cents?json({status:'simulated_paid',idempotent:true}):err('Duplicate transaction',409);
 if(invoice.status!=='pending'||invoice.amount_cents!==d.amount_cents)return err('Amount mismatch or settled demo',409);
 try{await q(db,'INSERT INTO ss_pay_demo_ledger(id,invoice_id,bank_tx_id,amount_cents,mode) VALUES(?,?,?,?,?)',crypto.randomUUID(),invoice.id,tx,d.amount_cents,'simulation').run()}catch{const r=await q(db,'SELECT * FROM ss_pay_demo_ledger WHERE bank_tx_id=?',tx).first();if(r&&r.invoice_id===invoice.id&&r.amount_cents===d.amount_cents)return json({status:'simulated_paid',idempotent:true});return err('Reconciliation conflict',409)}
 return json({status:'simulated_paid'},201);
 }
 return err('Not found',404)
 }catch{return err('Sandbox temporarily unavailable',503)}
}
