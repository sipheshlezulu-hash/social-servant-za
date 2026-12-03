import {leadSummary,listLeads} from './crm.js';
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'}});
// Read-only initial admin API; no mutations until an audit trail and CSRF protection are implemented.
export function createAdminHandler(authenticate){
  return async(req,env)=>{
    if(env.ADMIN_ENABLED!=='true')return json({error:'Not found'},404);
    const url=new URL(req.url);
    if(!env.ADMIN_ORIGIN||url.origin!==env.ADMIN_ORIGIN)return json({error:'Forbidden'},403);
    const identity=await authenticate(req,env);
    if(!identity)return json({error:'Forbidden'},403);
    if(req.method!=='GET')return json({error:'Method not allowed'},405);
    if(!env.DB)return json({error:'Unavailable'},503);
    try{
      if(url.pathname==='/api/admin/summary')return json(await leadSummary(env.DB));
      if(url.pathname==='/api/admin/leads'){
        const status=url.searchParams.get('status')||null;
        const limit=Number(url.searchParams.get('limit')??25),offset=Number(url.searchParams.get('offset')??0);
        return json({leads:await listLeads(env.DB,{status,limit,offset})});
      }
      return json({error:'Not found'},404);
    }catch(e){return e instanceof TypeError?json({error:'Invalid request'},400):json({error:'Unavailable'},503)}
  };
}
