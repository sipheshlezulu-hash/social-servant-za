(()=>{'use strict';
const $=id=>document.getElementById(id),endpoint='https://social-servant-za-assistant.sipheshle-zulu.workers.dev';
const panel=$('ssza-chat-panel'),toggle=$('ssza-chat-toggle'),reply=$('ssza-chat-answer'),status=$('ssza-chat-status');
let busy=false;
function open(value){panel.hidden=!value;toggle.setAttribute('aria-expanded',String(value));if(value)$('ssza-chat-close').focus();else{ $('ssza-owner-token').value='';toggle.focus()}}
toggle.addEventListener('click',()=>open(panel.hidden));$('ssza-chat-close').addEventListener('click',()=>open(false));
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();open(false)}});
async function request(path,init,expected){
 if(busy)return;busy=true;status.textContent='Preparing an answer…';try{
 const r=await fetch(endpoint+path,{...init,credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});const v=await r.json();
 if(!r.ok||v.mode!==expected||typeof v.answer!=='string')throw Error('Unavailable');
 reply.textContent=v.answer;status.textContent=expected==='curated'?'Verified service information · FAQ mode':'Owner AI test · verified service information';
 }catch{reply.textContent='The guide is unavailable. Please browse Services & Pricing on this website.';status.textContent='No answer received.'}finally{busy=false}}
for(const b of panel.querySelectorAll('[data-topic]'))b.addEventListener('click',()=>request('/api/faq?topic='+encodeURIComponent(b.dataset.topic),{method:'GET'},'curated'));
$('ssza-owner-send').addEventListener('click',()=>{const token=$('ssza-owner-token').value,question=$('ssza-owner-question').value.trim();if(token.length<24||!question||!$('ssza-owner-confirm').checked){status.textContent='Owner only: enter the configured access code and confirm fictional input.';return}request('/api/chat',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({synthetic:true,question})},'ai-routed')});
$('ssza-owner-test').addEventListener('toggle',()=>{if(!$('ssza-owner-test').open)$('ssza-owner-token').value=''});
})();