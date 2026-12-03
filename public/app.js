// Local preview only. No network submission.
const form=document.querySelector('#enquiry');
const fields=document.querySelector('#enquiry-fields');
const result=document.querySelector('#result');
const copy=document.querySelector('#copy');
const status=document.querySelector('#status');
if(form&&fields&&result&&copy&&status){
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    const d=new FormData(form);
    result.textContent='SOCIAL SERVANT ZA — Project enquiry\n'+Array.from(d,([k,v])=>k+': '+v).join('\n');
    result.hidden=false;copy.hidden=false;
    status.textContent='Enquiry prepared locally. Nothing has been sent.';
  });
  copy.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(result.textContent);status.textContent='Enquiry copied.'}
    catch{status.textContent='Please select and copy the enquiry text manually.'}
  });
  document.querySelectorAll('[data-service]').forEach(a=>a.addEventListener('click',()=>{
    const select=form.elements.service;
    if(Array.from(select.options).some(o=>o.value===a.dataset.service))select.value=a.dataset.service;
  }));
  fields.disabled=false;
}
