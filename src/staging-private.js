import handler from './worker.js';
import {stagingAccessHandler} from './staging-access.js';
// Private staging only; no public or preview access, collection remains disabled.
export default {
 fetch(req,env){
  const path=new URL(req.url).pathname;
  if(path==='/admin'||path==='/api/admin/executive'||path==='/api/admin/commercial')return stagingAccessHandler(req,env);
  if(path==='/api/enquiries'&&env.ENQUIRIES_ENABLED==='false')return handler.fetch(req,env);
  return new Response('Private staging',{status:404,headers:{'Cache-Control':'no-store'}});
 },
 scheduled(event,env){return handler.scheduled(event,env)}
};
