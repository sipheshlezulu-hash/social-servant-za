// Synthetic only; call from trusted internal code, never a public route.
import {reconcileTestEvent,modernSignatureValid,legacySignatureValid} from './paystack-test.js';
import {recordSimulation} from './financial-ledger.js';
const p=/^SSZA-P-TEST-[A-Z0-9-]{8,64}$/,i=/^SSZA-I-TEST-[A-Z0-9-]{8,64}$/;
export async function storeCheckout(db,{reference,invoiceReference,amountCents,now=new Date().toISOString()}){
 if(!p.test(reference)||!i.test(invoiceReference)||!Number.isSafeInteger(amountCents)||amountCents<1||amountCents>100000000000)throw new TypeError('Invalid simulation mapping');
 const created=new Date(now).toISOString(),expiry=new Date(Date.parse(created)+86400000).toISOString();
 await db.prepare('INSERT INTO checkout_simulations(reference,invoice_reference,amount_cents,created_at,expires_at) VALUES(?,?,?,?,?)').bind(reference,invoiceReference,amountCents,created,expiry).run();
 return {reference,synthetic:true,payable:false};
}
export async function lookupCheckout(db,reference,now=new Date().toISOString()){
 if(!p.test(reference))return null;
 return db.prepare('SELECT reference,invoice_reference AS invoiceReference,amount_cents AS amountCents FROM checkout_simulations WHERE reference=? AND created_at<=? AND expires_at>?').bind(reference,new Date(now).toISOString(),new Date(now).toISOString()).first();
}
export async function processMappedTestEvent(db,{raw,signature,modernHeader=null,signingSecrets=[],testKey,fetcher=fetch,now=Math.floor(Date.now()/1000)}){
 const valid=modernHeader!==null?await modernSignatureValid(raw,modernHeader,signingSecrets,now):signingSecrets.length===0&&await legacySignatureValid(raw,signature,testKey);
 if(typeof testKey!=='string'||!testKey.startsWith('sk_test_')||!valid)throw new Error('Invalid signature');
 let event;try{event=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw))}catch{throw new Error('Invalid payload')}
 if(event?.event!=='charge.success')return {ignored:true};
 const expected=await lookupCheckout(db,event.data?.reference,new Date(now*1000).toISOString());
 return reconcileTestEvent({raw,signature,modernHeader,signingSecrets,now,testKey,expected,fetcher,record:x=>recordSimulation(db,{...x,now:new Date(now*1000).toISOString()})});
}
