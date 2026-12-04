const html="<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"referrer\" content=\"no-referrer\"><title>Amabhuto Mobile Guardian</title><style>*{box-sizing:border-box}body{margin:0;background:#eef5f3;color:#152c32;font:16px system-ui,sans-serif}main{max-width:850px;margin:auto;padding:24px}header{background:#153b42;color:#fff;border-radius:24px;padding:26px}h1{font-size:clamp(26px,5vw,44px);margin:8px 0}p{line-height:1.55}small{letter-spacing:2px}section{background:white;border:1px solid #d3e1dc;border-radius:18px;padding:20px;margin:16px 0}h2{font-size:20px;margin-top:0}.warn{background:#fff2d6;color:#75470d;border-radius:12px;padding:12px;font-weight:600}label{display:flex;gap:12px;align-items:flex-start;padding:14px 0;border-bottom:1px solid #e2e9e6}input{width:20px;height:20px;accent-color:#126d64;flex-shrink:0}a{color:#125d57}button{font:inherit;padding:12px 18px;background:#153b42;color:white;border:0;border-radius:10px;cursor:pointer}footer{font-size:13px;color:#47605e}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}.tile{background:#f0f6f4;padding:14px;border-radius:12px}.tile strong{display:block}.tile span{font-size:13px;color:#526963}</style></head><body><main><header><small>SOCIAL SERVANT ZA / AMABHUTO</small><h1>Mobile Guardian</h1><p>Personal device security command centre · Phase 1</p><div class=\"warn\">Device trust: NOT VERIFIED</div></header><section><h2>Immediate protection checklist</h2><p>Complete these actions using a separate trusted device wherever possible. Checking a box does not verify your phone.</p><div id=\"checks\"><label><input type=\"checkbox\">Stop using financial and sensitive business apps on the suspected phone.</label><label><input type=\"checkbox\">Change important passwords and review active account sessions on a trusted device.</label><label><input type=\"checkbox\">Contact your network provider if SIM cloning or unauthorized service is suspected.</label><label><input type=\"checkbox\">Preserve purchase evidence and request an inspection by Samsung or the seller.</label><label><input type=\"checkbox\">Check Google Play Store → Settings → About → Play Protect certification, if available.</label><label><input type=\"checkbox\">Review unknown apps, accessibility services, device administrators and VPN settings. Do not install unknown security tools.</label></div><p id=\"count\" aria-live=\"polite\">0 of 6 actions marked complete. Device remains unverified.</p><button id=\"reset\" type=\"button\">Reset checklist</button></section><section><h2>Command modules</h2><div class=\"grid\"><div class=\"tile\"><strong>Hardware attestation</strong><span>Planned · native app and server verification required</span></div><div class=\"tile\"><strong>Encrypted virtual drive</strong><span>Planned · trusted-device encryption and authentication required</span></div><div class=\"tile\"><strong>Network defence</strong><span>Planned · trusted OS and VPN required</span></div><div class=\"tile\"><strong>Guardian AI</strong><span>Planned · advisory only</span></div></div></section><section><h2>Trusted resources</h2><p><a href=\"https://support.google.com/googleplay/answer/7165974\" rel=\"noreferrer\">Google device certification</a> · <a href=\"https://www.samsung.com/za/support/service-centre/\" rel=\"noreferrer\">Samsung South Africa support</a></p><p>This page cannot scan your phone, remove malware, verify hardware, or control Android. Do not enter passwords, IMEI numbers, recovery codes, or upload files here.</p></section><footer>Checklist runs only in page memory; no account, tracking or telemetry. Closing the page clears your choices.</footer></main><script>const boxes=[...document.querySelectorAll('input[type=checkbox]')];function update(){document.getElementById('count').textContent=boxes.filter(x=>x.checked).length+' of 6 actions marked complete. Device remains unverified.'}boxes.forEach(x=>x.addEventListener('change',update));document.getElementById('reset').addEventListener('click',()=>{boxes.forEach(x=>x.checked=false);update()});</script></body></html>";
const workspace = "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Amabhuto Virtual OS</title><style>*{box-sizing:border-box}body{margin:0;background:#0b1724;color:#eef8fb;font:16px system-ui,sans-serif}main{max-width:740px;margin:auto;padding:22px}header{display:flex;justify-content:space-between;align-items:center}small{color:#86e1d5;letter-spacing:2px}h1{margin:8px 0;font-size:32px}p{line-height:1.5;color:#bdcbd8}section{background:#152b3c;border:1px solid #2b4557;padding:18px;border-radius:20px;margin:18px 0}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:10px}button{border:1px solid #36566a;background:#1b3548;color:#eaf5ff;border-radius:16px;padding:14px 5px;font:inherit;min-height:76px;cursor:pointer}button:hover,button:focus-visible{border-color:#71e7d2}button span{display:block;font-size:26px;margin-bottom:5px}a{color:#86e1d5}.tag{color:#ffdb91;font-size:12px;border:1px solid #b98c45;border-radius:20px;padding:7px}.muted{font-size:13px}h2{font-size:20px}#detail{min-height:120px}</style><main><header><small>AMABHUTO / VIRTUAL OS</small><span class=\"tag\">PREVIEW ONLY</span></header><section><h1>Your digital world.</h1><p>Cloud phone workspace · independent runtime planned.</p><p><b>Device:</b> unverified · <b>Cloud phone:</b> not connected · <b>Vault:</b> offline</p></section><div class=\"grid\" id=\"apps\"></div><section id=\"detail\" aria-live=\"polite\"><h2>Choose an application</h2><p>Explore the proposed workspace. No credentials, files or hardware permissions are requested.</p></section><p class=\"muted\">This public preview is not a secure session. Do not use it for personal data. The cloud Android runtime, authentication and encrypted storage are not provisioned.</p><a href=\"/\">Open device safety checklist</a></main><script>const apps=[['📷','Camera','Requires explicit permission on a verified device. A compromised host may capture or modify camera data.'],['🖼️','Gallery','Requires a private vault and authenticated media access. No files are stored in this preview.'],['💾','Virtual SSD','Planned: encrypted cloud files via R2, separate from the Android VM disk.'],['🌐','Browser','Planned: browser executing inside the remote Android environment.'],['💬','Messages','Requires supported Android apps, accounts and secure session. SMS forwarding is not included.'],['✉️','Email','Requires a trusted client and supported app. Do not sign in from an unverified device.'],['📝','Documents','Planned: remote document apps and an explicit encrypted export workflow.'],['🛡️','Security','The device trust state is unknown. Remote execution does not protect against malicious local firmware.'],['⚙️','Settings','Planned: session logout, permission management, recovery and device revocation.']];const grid=document.getElementById('apps'),detail=document.getElementById('detail');for(const [icon,name,description] of apps){const b=document.createElement('button'),s=document.createElement('span');s.textContent=icon;b.append(s,document.createTextNode(name));b.addEventListener('click',()=>{const h=document.createElement('h2'),p=document.createElement('p');h.textContent=name;p.textContent=description;detail.replaceChildren(h,p)});grid.append(b)}</script></html>";
const SCENARIOS = Object.freeze({
  "device-integrity":"A phone is suspected to be counterfeit. Explain safe inspection and account protection steps without trusting self-reported hardware.",
  "account-recovery":"Explain how the owner can recover and secure their own accounts using a separate trusted device.",
  "vault-design":"Explain client-side encryption, recovery keys and limitations of a vault on an untrusted endpoint.",
  "network-safety":"Explain safe network isolation and VPN limitations on a potentially compromised Android phone."
});
const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const apiHeaders = {"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","referrer-policy":"no-referrer","content-security-policy":"default-src 'none'; frame-ancestors 'none'"};
const json = (value,status=200)=>new Response(JSON.stringify(value),{status,headers:apiHeaders});
async function equalToken(given,expected){
  const enc=new TextEncoder();
  const a=new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(given)));
  const b=new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(expected)));
  let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0;
}
async function guardian(req,env,url){
  if(req.method!=="POST")return json({error:"method_not_allowed"},405);
  if(!env.GUARDIAN_API_TOKEN || env.GUARDIAN_API_TOKEN.length<32 || !env.AI)return json({error:"access_not_configured"},503);
  const auth=req.headers.get("authorization")||"";
  if(auth.length>512 || !auth.startsWith("Bearer ") || !(await equalToken(auth.slice(7),env.GUARDIAN_API_TOKEN)))return json({error:"unauthorized"},401);
  const key=url.pathname.slice("/api/guardian/".length);
  if(!Object.hasOwn(SCENARIOS,key) || url.search || req.body!==null)return json({error:"only_fixed_scenarios_without_body_supported"},400);
  try{
    const result=await env.AI.run(MODEL,{messages:[{role:"system",content:"You are Amabhuto Guardian, a read-only defensive mobile security adviser. Provide concise practical guidance for an authorized device owner. Never request credentials, personal identifiers, files, surveillance, exploits, root access, or security bypasses. Never claim a device is verified or a security action completed. Distinguish advice from facts. You have no tools or authority to change anything."},{role:"user",content:SCENARIOS[key]}],max_tokens:420,temperature:0.2});
    if(typeof result?.response!=="string")return json({error:"unexpected_ai_response"},502);
    return json({scenario:key,advisory:result.response.slice(0,8000),device_trust:"unverified",actions_executed:0});
  }catch{return json({error:"ai_unavailable"},502);}
}


const VAULT_LIMIT=5*1024*1024+28;
const validId=x=>/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(x);
const b64url=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));
const decodePart=s=>JSON.parse(new TextDecoder().decode(b64url(s)));
const identityConfigured=env=>typeof env.ACCESS_TEAM_DOMAIN==='string'&&/^[a-z0-9][a-z0-9-]*\.cloudflareaccess\.com$/.test(env.ACCESS_TEAM_DOMAIN)&&typeof env.ACCESS_AUD==='string'&&env.ACCESS_AUD.length>=32&&typeof env.ACCESS_OWNER_EMAIL==='string'&&env.ACCESS_OWNER_EMAIL.includes('@');
async function ownerIdentity(req,env){
  if(!identityConfigured(env))return null;
  try{
    const jwt=req.headers.get('cf-access-jwt-assertion')||'';
    if(jwt.length>8192)return null;
    const parts=jwt.split('.');if(parts.length!==3)return null;
    const [a,b,c]=parts,head=decodePart(a),claims=decodePart(b);
    const issuer='https://'+env.ACCESS_TEAM_DOMAIN,now=Math.floor(Date.now()/1000);
    if(head.alg!=='RS256'||typeof head.kid!=='string'||claims.iss!==issuer||!Array.isArray(claims.aud)||!claims.aud.includes(env.ACCESS_AUD)||!Number.isFinite(claims.exp)||claims.exp<=now||!Number.isFinite(claims.iat)||claims.iat>now+30||claims.exp-claims.iat>86400||typeof claims.sub!=='string'||!claims.sub||typeof claims.email!=='string'||claims.email.toLowerCase()!==env.ACCESS_OWNER_EMAIL.toLowerCase()||(claims.nbf!==undefined&&(!Number.isFinite(claims.nbf)||claims.nbf>now)))return null;
    const resp=await fetch(issuer+'/cdn-cgi/access/certs',{redirect:'error'});
    if(!resp.ok)return null;
    const keys=await resp.json(),jwk=keys.keys?.find(k=>k.kid===head.kid&&k.kty==='RSA');
    if(!jwk)return null;
    const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,b64url(c),new TextEncoder().encode(a+'.'+b)))return null;
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(claims.iss+'\n'+claims.sub));
    return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
  }catch{return null;}
}
async function boundedBody(req){
  if(!req.body)return null;
  const reader=req.body.getReader(),parts=[];let total=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>VAULT_LIMIT){await reader.cancel();return null;}parts.push(value);}if(total<28)return null;const data=new Uint8Array(total);let off=0;for(const p of parts){data.set(p,off);off+=p.byteLength;}return data;}finally{reader.releaseLock();}
}
async function vaultApi(req,env,url){
  if(!env.VAULT||!identityConfigured(env))return json({error:'vault_locked',reason:'Storage and owner identity must be configured'},503);
  const owner=await ownerIdentity(req,env);if(!owner)return json({error:'unauthorized'},401);
  if(url.search)return json({error:'invalid_request'},400);
  if(url.pathname==='/api/vault/status'&&req.method==='GET')return json({ready:true,mode:'single-owner encrypted object beta',max_plaintext_bytes:5*1024*1024});
  const id=url.pathname.slice('/api/vault/'.length);
  if(!validId(id))return json({error:'invalid_object_id'},400);
  const key='owner/'+owner+'/'+id;
  try{
    if(req.method==='PUT'){
      if(req.headers.get('origin')!==url.origin||req.headers.get('content-type')!=='application/octet-stream')return json({error:'invalid_origin_or_type'},403);
      const data=await boundedBody(req);if(!data)return json({error:'invalid_size'},413);
      const result=await env.VAULT.put(key,data,{onlyIf:{etagDoesNotMatch:'*'},httpMetadata:{contentType:'application/octet-stream'}});
      return result?json({stored:true,id},201):json({error:'already_exists'},409);
    }
    if(req.method==='GET'){
      const item=await env.VAULT.get(key);if(!item)return json({error:'not_found'},404);
      return new Response(item.body,{headers:{...apiHeaders,'content-type':'application/octet-stream','content-disposition':'attachment; filename="encrypted.bin"'}});
    }
    return json({error:'method_not_allowed'},405);
  }catch{return json({error:'vault_unavailable'},503);}
}

const vaultPage="<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Fortress Vault</title><style>body{margin:0;background:#0b1724;color:#eef8fb;font:16px system-ui}main{max-width:620px;margin:auto;padding:24px}section{background:#152b3c;border-radius:16px;padding:20px;margin:16px 0}p{line-height:1.5;color:#bdcbd8}a{color:#86e1d5}</style><main><p>AMABHUTO / SENTINEL</p><h1>Fortress Vault</h1><section><h2>Locked by default</h2><p>Private storage is not available until Cloudflare R2 and owner-only Access are configured and tested.</p><p>No login credentials, keys or personal files are requested here. Never enter sensitive data on an unverified phone.</p></section><section><h2>Security design</h2><p>Owner identity verification, encrypted objects, independent recovery keys and no AI access to the private vault.</p><p>Beta limit: 5 MiB per encrypted file. Client-side encryption and recovery workflow must pass testing before use.</p></section><a href=\"/workspace\">Return to virtual workspace</a></main></html>";
export default {async fetch(req,env){const url=new URL(req.url);if(url.pathname.startsWith('/api/vault/'))return vaultApi(req,env,url);if(url.pathname.startsWith('/api/guardian/'))return guardian(req,env,url);if(url.pathname==='/api/status'&&req.method==='GET')return json({version:'0.4',device_trust:'unverified',ai_binding:!!env.AI,guardian_access_configured:typeof env.GUARDIAN_API_TOKEN==='string'&&env.GUARDIAN_API_TOKEN.length>=32,virtual_android:'not_connected',vault:env.VAULT&&identityConfigured(env)?'configured_not_attested':'locked_pending_configuration'});const headers={'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-frame-options':'DENY','permissions-policy':'camera=(), microphone=(), geolocation=()','content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"};if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405,headers:{allow:'GET, HEAD'}});if(url.pathname==='/vault')return new Response(req.method==='HEAD'?null:vaultPage,{headers});if(url.pathname===' /workspace'.trim())return new Response(req.method==='HEAD'?null:workspace,{headers});if(url.pathname!=='/')return new Response('Not found',{status:404,headers:{'content-type':'text/plain'}});return new Response(req.method==='HEAD'?null:html,{headers});}};
