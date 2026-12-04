import handler from './worker.js';
import {stagingAccessHandler} from './staging-access.js';
import {purgeSyntheticStaging} from './staging-retention.js';
// Private staging only; no public or preview access, collection remains disabled.
export default {
 fetch(req,env){
  const path=new URL(req.url).pathname;
  if(path==='/admin'||path==='/api/admin/executive'||path==='/api/admin/commercial'||path==='/api/admin/quotation-workflow'||path==='/api/admin/owner-operations'||path==='/api/admin/workspace.js')return stagingAccessHandler(req,env);
  if(path==='/api/enquiries'&&env.ENQUIRIES_ENABLED==='false')return handler.fetch(req,env);
  return new Response('Private staging',{status:404,headers:{'Cache-Control':'no-store'}});
 },
 async scheduled(event,env){await handler.scheduled(event,env);await purgeSyntheticStaging(env)}
};
