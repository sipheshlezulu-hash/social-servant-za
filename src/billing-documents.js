// Internal document previews only; no delivery, tax invoice or collection authority.
const money=n=>{if(!Number.isSafeInteger(n)||n<0)throw new TypeError('Invalid cents');return 'R '+(n/100).toFixed(2)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function validate(q){
 if(!q||q.currency!=='ZAR'||!/^SSZA-Q-[A-Z0-9-]{8,64}$/.test(q.reference)||!Number.isFinite(Date.parse(q.issuedAt))||!Array.isArray(q.lines)||!q.lines.length||q.lines.length>14)throw new TypeError('Invalid quotation');
 let once=0,monthly=0;
 for(const l of q.lines){if(typeof l.name!=='string'||!Number.isInteger(l.quantity)||l.quantity<1||l.quantity>20)throw new TypeError('Invalid line');money(l.once);money(l.monthly);once+=l.once;monthly+=l.monthly}
 if(once!==q.once||monthly!==q.monthly)throw new TypeError('Totals mismatch');
 money(once);money(monthly);return q;
}
export function invoicePreview(q,{reference,accepted=false,synthetic=false}={}){
 validate(q);
 if(synthetic!==true||accepted!==true||!/^SSZA-I-[A-Z0-9-]{8,64}$/.test(reference))throw new TypeError('Synthetic accepted quote and valid invoice reference required');
 return {kind:'invoice-preview',reference,quoteReference:q.reference,currency:'ZAR',lines:q.lines.map(l=>({...l})),once:q.once,monthly:q.monthly,issuedAt:q.issuedAt,taxStatus:'unconfirmed',paymentStatus:'not_payable',amountDue:null,sendable:false,synthetic:true};
}
export function renderDocument(q,{kind='quotation',validUntil=null}={}){
 if(kind!=='quotation'&&kind!=='invoice-preview')throw new TypeError('Invalid document type');
 const invoice=kind==='invoice-preview';
 if(invoice){if(q?.kind!==kind||q.synthetic!==true||q.sendable!==false||q.amountDue!==null||q.paymentStatus!=='not_payable'||!/^SSZA-I-[A-Z0-9-]{8,64}$/.test(q.reference))throw new TypeError('Invalid invoice preview');validate({...q,reference:q.quoteReference})}else validate(q);
 if(validUntil!==null&&(!/^\d{4}-\d{2}-\d{2}$/.test(validUntil)||!Number.isFinite(Date.parse(validUntil))||new Date(validUntil).toISOString().slice(0,10)!==validUntil||validUntil<new Date(q.issuedAt).toISOString().slice(0,10)))throw new TypeError('Invalid validity date');
 const title=invoice?'DRAFT INVOICE PREVIEW':'DRAFT QUOTATION';
 const lines=q.lines.map(l=>'<tr><td>'+esc(l.name)+'</td><td>'+l.quantity+'</td><td>'+money(l.once)+'</td><td>'+money(l.monthly)+'</td></tr>').join('');
 return '<!doctype html><html lang="en-ZA"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>@page{size:A4;margin:16mm}*{box-sizing:border-box}body{font:14px system-ui;color:#171c19;margin:0;background:#fff}header{padding:22px;background:#173c30;color:white;border-bottom:5px solid #c6a66b}main{padding:20px}h1{font-size:24px}h2{font-size:16px}table{border-collapse:collapse;width:100%}th,td{text-align:left;border-bottom:1px solid #ddd;padding:9px}th{background:#f7f5ef}td:nth-child(n+2),th:nth-child(n+2){text-align:right}.warning{border:1px solid #c6a66b;background:#f7f5ef;padding:12px}.totals{text-align:right;line-height:1.8}tr{break-inside:avoid}@media print{header{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style><header><strong>SOCIAL SERVANT ZA</strong><h1>'+title+'</h1><div>Purpose. People. Progress.</div></header><main><p class="warning">INTERNAL DRAFT — NOT FOR DELIVERY OR PAYMENT. Tax treatment and commercial terms unconfirmed.</p><p>Reference: '+esc(q.reference)+'<br>Issue date: '+esc(new Date(q.issuedAt).toISOString().slice(0,10))+(invoice?'<br>Source quotation: '+esc(q.quoteReference):'<br>Proposed validity: '+esc(validUntil??'Pending approval'))+'</p><table><thead><tr><th>Service</th><th>Qty</th><th>Once-off</th><th>Monthly</th></tr></thead><tbody>'+lines+'</tbody></table><p class="totals">Once-off: '+money(q.once)+'<br>Monthly recurring: '+money(q.monthly)+'<br><strong>Illustrative first-month total: '+money(q.once+q.monthly)+'</strong></p><h2>Terms pending review</h2><p>Scope, tax treatment, subscription start date, renewals, third-party fees and payment terms require confirmation. No payment due. This document is not a tax invoice.</p></main></html>';
}
