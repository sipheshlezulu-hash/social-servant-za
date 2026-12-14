// Server-only integration preparation. Not imported by the public Worker.
const VERSION='v27.0';
const id=v=>typeof v==='string'&&/^[0-9]{5,30}$/.test(v);
function validCaption(v){return typeof v==='string'&&v.trim().length>0&&v.length<=2200}
export function prepareMetaRequest(job,config,now=Date.now()){
 if(!job||job.state!=='approved'||job.synthetic!==true||!validCaption(job.caption)||!Number.isSafeInteger(job.dueAt)||job.dueAt>now||job.dueAt<now-3600000)throw Error('Job not eligible');
 if(!config||config.mode!=='dry-run'||config.externalAuthorized!==false)throw Error('Live dispatch not implemented');
 if(job.channel==='Facebook'){
  if(!id(config.pageId)||job.targetId!==config.pageId)throw Error('Unapproved Page');
  if(job.artwork)throw Error('Facebook text only in initial adapter');
  return {method:'POST',url:'https://graph.facebook.com/'+VERSION+'/'+config.pageId+'/feed',fields:{message:job.caption},networkAllowed:false};
 }
 if(job.channel==='Instagram'){
  if(!id(config.instagramId)||job.targetId!==config.instagramId)throw Error('Unapproved Instagram account');
  let u;try{u=new URL(job.imageUrl)}catch{throw Error('Missing reviewed media URL')}
  if(u.protocol!=='https:'||u.username||u.password||u.port||u.origin!==config.reviewedMediaOrigin||u.search||u.hash)throw Error('Unapproved media URL');
  return {method:'POST',url:'https://graph.facebook.com/'+VERSION+'/'+config.instagramId+'/media',fields:{image_url:u.href,caption:job.caption},next:'Verify container readiness before media_publish',networkAllowed:false};
 }
 throw Error('Unsupported channel');
}
export function simulatedDispatch(job,config,now=Date.now()){
 const request=prepareMetaRequest(job,config,now);
 return {state:'simulated',request,externalPostId:null,externalPublishAllowed:false};
}
