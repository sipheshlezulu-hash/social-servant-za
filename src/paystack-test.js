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
// Modern signature: timestamp + period + original bytes, keyed with separate signing secret.
export async function modernSignatureValid(raw,header,secrets,now=Math.floor(Date.now()/1000)){
 if(!(raw instanceof Uint8Array)||raw.length>65536||typeof header!=='string'||header.length>4096||!Array.isArray(secrets)||secrets.length<1||secrets.length>2)return false;
 let timestamp=null;const signatures=[];
 for(const part of header.split(',')){
  const i=part.indexOf('=');if(i<0)continue;
  const k=part.slice(0,i).trim(),v=part.slice(i+1).trim();
  if(k==='t'){if(timestamp!==null||!/^\d{1,12}$/.test(v))return false;timestamp=Number(v);}
  if(k==='v1'){const match=/^(whk_[A-Za-z0-9_-]{1,128}):([0-9a-f]{128})$/.exec(v);if(match)signatures.push({kid:match[1],sig:fromHex(match[2])});}
 }
 if(!Number.isSafeInteger(timestamp)||!Number.isSafeInteger(now)||Math.abs(now-timestamp)>300||!signatures.length||signatures.length>4)return false;
 const prefix=enc.encode(String(timestamp)+'.'),message=new Uint8Array(prefix.length+raw.length);message.set(prefix);message.set(raw,prefix.length);
 for(const s of secrets){
  if(typeof s?.secret!=='string'||!s.secret.startsWith('whsec_')||typeof s.kid!=='string')continue;
  const key=await crypto.subtle.importKey('raw',enc.encode(s.secret),{name:'HMAC',hash:'SHA-512'},false,['verify']);
  for(const entry of signatures)if(entry.kid===s.kid&&await crypto.subtle.verify('HMAC',key,entry.sig,message))return true;
 }
 return false;
}

// Mapping must be loaded from a server-controlled pending checkout, not from webhook metadata.
export async function reconcileTestEvent({raw,signature,modernHeader=null,signingSecrets=[],now=Math.floor(Date.now()/1000),testKey,expected,fetcher=fetch,record}){
 if(!(raw instanceof Uint8Array)||raw.length>65536||typeof testKey!=='string'||!testKey.startsWith('sk_test_')||!(modernHeader!==null?await modernSignatureValid(raw,modernHeader,signingSecrets,now):signingSecrets.length===0&&await legacySignatureValid(raw,signature,testKey)))throw new Error('Invalid signature');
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
