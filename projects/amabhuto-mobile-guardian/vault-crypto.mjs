// Fortress Vault prototype client cryptography. Use only on a trusted endpoint.
// No network requests, no persistent browser storage. A recovery key is required for each file.
const MAX=5*1024*1024;
const validId=id=>/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id);
const toHex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const fromHex=value=>Uint8Array.from(value.match(/../g),b=>parseInt(b,16));
const aad=id=>new TextEncoder().encode('amabhuto-vault-v1:'+id);
export async function encryptFile(bytes){
  if(!(bytes instanceof Uint8Array)||bytes.byteLength>MAX)throw new Error('Invalid file size');
  const id=crypto.randomUUID(),raw=crypto.getRandomValues(new Uint8Array(32)),nonce=crypto.getRandomValues(new Uint8Array(12));
  try{
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt']);
    const ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce,additionalData:aad(id),tagLength:128},key,bytes));
    const blob=new Uint8Array(nonce.length+ciphertext.length);blob.set(nonce);blob.set(ciphertext,nonce.length);
    return {id,blob,recoveryKey:id+'.'+toHex(raw)};
  }finally{raw.fill(0);}
}
export async function decryptFile(id,blob,recoveryKey){
  if(!validId(id)||typeof recoveryKey!=='string'||!recoveryKey.startsWith(id+'.')||!/^[a-f0-9]{64}$/.test(recoveryKey.slice(37))||!(blob instanceof Uint8Array)||blob.length<28||blob.length>MAX+28)throw new Error('Invalid recovery data');
  const raw=fromHex(recoveryKey.slice(37));
  try{
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
    return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:blob.slice(0,12),additionalData:aad(id),tagLength:128},key,blob.slice(12)));
  }finally{raw.fill(0);}
}
// Run on a trusted browser or Node 22+ with Web Crypto.
export async function selfTest(){
  const original=new TextEncoder().encode('synthetic test only');
  const e=await encryptFile(original);
  const clear=await decryptFile(e.id,e.blob,e.recoveryKey);
  if(new TextDecoder().decode(clear)!=='synthetic test only')throw new Error('Round trip failed');
  const corrupt=e.blob.slice();corrupt[corrupt.length-1]^=1;
  let rejected=false;try{await decryptFile(e.id,corrupt,e.recoveryKey);}catch{rejected=true;}
  if(!rejected)throw new Error('Tamper test failed');
  return {roundTrip:true,tamperRejected:true};
}
