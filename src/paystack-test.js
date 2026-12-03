// Paystack test-mode verification only. Never mount publicly or use a live key.
const refPattern=/^SSZA-P-TEST-[A-Z0-9-]{8,64}$/;
const invPattern=/^SSZA-I-TEST-[A-Z0-9-]{8,64}$/;
const validAmount=n=>Number.isSafeInteger(n)&&n>0&&n<=100000000000;
const enc=new TextEncoder();
function fromHex(hex){if(typeof hex!=='string'||!/^[0-9a-f]{128}$/i.test(hex))return null;return Uint8Array.from(hex.match(/../g),v=>parseInt(v,16))}
export async function legacySignatureValid(raw,signature,key){
 if(typeof key!=='string'||!key.startsWith('sk_test_')||!(raw instanceof Uint8Array)||raw.length>65536)return false;
 const sig=fromHex(signature);if(!sig)return false;
 const cryptoKey=await crypto.subtle.importKey('raw',enc.encode(key),{name:'HMAC',hash:'SHA-512'},false,['verify']);
 return crypto.subtle.verify('HMAC',cryptoKey,sig,raw);
}
// Mapping must be loaded from a server-controlled pending checkout, not from webhook metadata.
export async function reconcileTestEvent({raw,signature,testKey,expected,fetcher=fetch,record}){
 if(!(raw instanceof Uint8Array)||raw.length>65536||!await legacySignatureValid(raw,signature,testKey))throw new Error('Invalid signature');
 let event;try{event=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw))}catch{throw new Error('Invalid payload')}
 if(event?.event!=='charge.success')return {ignored:true};
 const d=event.data;
 if(!expected||!refPattern.test(expected.reference)||!invPattern.test(expected.invoiceReference)||!validAmount(expected.amountCents))throw new Error('Unknown test checkout');
 if(!d||d.reference!==expected.reference||d.domain!=='test'||d.currency!=='ZAR'||d.status!=='success'||d.amount!==expected.amountCents||!Number.isSafeInteger(d.id)||d.id<=0)throw new Error('Webhook mismatch');
 const response=await fetcher('https://api.paystack.co/transaction/verify/'+encodeURIComponent(expected.reference),{method:'GET',headers:{Authorization:'Bearer '+testKey,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(8000)});
 if(!response.ok)throw new Error('Verification unavailable');
 const result=await response.json(),v=result?.data;
 if(result?.status!==true||!v||v.id!==d.id||v.reference!==expected.reference||v.domain!=='test'||v.currency!=='ZAR'||v.status!=='success'||v.amount!==expected.amountCents)throw new Error('Verification mismatch');
 if(typeof record!=='function')throw new Error('Missing synthetic ledger');
 const balance=await record({reference:expected.invoiceReference,eventReference:expected.reference,amountCents:v.amount});
 return {verified:true,synthetic:true,balance};
}
