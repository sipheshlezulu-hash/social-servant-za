// Provider-neutral synthetic reasoning adapter. No network, tools, free text or action execution.
import {propose} from './business-assistants.js';
const MAX_OUTPUT=512, MAX_CONTEXT=16384;
const actions={
 sales:['clarify_scope','confirm_budget','review_budget_fit','confirm_custom_scope','check_capacity','prepare_estimate'],
 quotation:['review_custom_scope','review_package_overlap','confirm_commercial_terms'],
 finance:['review_outstanding','review_summary'],
 operations:['review_blockers','review_overdue','review_workload']
};
const salesCodes={'Clarify scope':'clarify_scope','Confirm budget':'confirm_budget','Review budget fit':'review_budget_fit','Confirm custom scope':'confirm_custom_scope','Check delivery capacity':'check_capacity'};
function candidates(role,o){
 if(role==='sales')return o.flags.length?o.flags.map(f=>salesCodes[f]):['prepare_estimate'];
 if(role==='quotation')return [...(o.estimate.scopeReview?['review_custom_scope']:[]),...(o.estimate.packageOverlapReview?['review_package_overlap']:[]),'confirm_commercial_terms'];
 if(role==='finance')return [o.outstandingCents?'review_outstanding':'review_summary'];
 if(role==='operations')return [...(o.counts.blocked?['review_blockers']:[]),...(o.counts.overdue?['review_overdue']:[]),'review_workload'];
 throw new TypeError('Unknown role');
}
function validateSelection(raw,allowed){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>MAX_OUTPUT)throw new Error('Invalid output');
 const x=JSON.parse(raw);
 if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).length!==1||!Array.isArray(x.priorityOrder)||x.priorityOrder.length!==allowed.length||new Set(x.priorityOrder).size!==allowed.length||!x.priorityOrder.every(c=>typeof c==='string'&&allowed.includes(c)))throw new Error('Invalid priorities');
 return x.priorityOrder.slice();
}
export function createReasoningAdapter({provider=null,enabled=false,maxCalls=5,timeoutMs=3000}={}){
 if(!Number.isInteger(maxCalls)||maxCalls<0||maxCalls>20||!Number.isInteger(timeoutMs)||timeoutMs<10||timeoutMs>10000)throw new TypeError('Invalid limits');
 let used=0;
 return async function reason({role,input,synthetic}={}){
  if(synthetic!==true)throw new TypeError('Synthetic input required');
  const base=propose(role,input),allowed=candidates(role,base.output);
  if(!allowed.every(c=>actions[role].includes(c)))throw new Error('Unexpected action code');
  const result=(order,source,reason)=>({...base,reasoning:{source,priorityOrder:order,reason},synthetic:true,executionAllowed:false,requiresHumanApproval:true});
  if(!enabled||typeof provider!=='function')return result(allowed,'rules','provider_disabled');
  // Send only enumerated role/action codes and structured, locally derived facts. No original input.
  const facts=role==='sales'?{priority:base.output.priority}:role==='quotation'?{scopeReview:base.output.estimate.scopeReview,packageOverlapReview:base.output.estimate.packageOverlapReview}:role==='finance'?{hasOutstanding:base.output.outstandingCents>0}:base.output.counts;
  const request={instruction:'Return exactly one JSON object with priorityOrder containing every allowed code once. Rank by importance. Do not generate text, tools, amounts or new actions.',role,facts,allowed:[...allowed]};
  if(new TextEncoder().encode(JSON.stringify(request)).length>MAX_CONTEXT)return result(allowed,'rules','context_limit');
  if(used>=maxCalls)return result(allowed,'rules','call_limit');
  used++;
  const controller=new AbortController();let timer;
  try{
    const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(new Error('Timeout'))},timeoutMs)});
    const raw=await Promise.race([Promise.resolve().then(()=>provider(request,{signal:controller.signal,maxOutputBytes:MAX_OUTPUT})),timeout]);
    return result(validateSelection(raw,allowed),'model_assisted','validated');
  }catch{return result(allowed,'rules','provider_failed_or_invalid')}
  finally{clearTimeout(timer);controller.abort()}
 };
}
