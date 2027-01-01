import {handleSignal,cleanupSignal} from "./signal.mjs";
import {handleCommercial,cleanupCommercial} from "./commercial.mjs";
import {handleRevenue,refreshRevenue,cleanupRevenue} from "./revenue.mjs";
import {handleIntake,cleanupIntake} from "./intake.mjs";
export default {async fetch(req,env){
 const p=new URL(req.url).pathname;
 if(p.startsWith('/api/revenue/'))return handleRevenue(req,env);
 if(p.startsWith('/api/commercial/'))return handleCommercial(req,env);
 if(p.startsWith('/api/signal/'))return handleSignal(req,env);
 if(p==='/api/enquiries'||p==='/api/intake/status'||p==='/staff'||p.startsWith('/staff/'))return handleIntake(req,env);
 if(p==='/staff-workspace'||p==='/staff-workspace.html')return new Response('Not found',{status:404});
 return env.ASSETS.fetch(req);
},async scheduled(event,env){await cleanupIntake(env);await cleanupSignal(env);await cleanupCommercial(env);await cleanupRevenue(env);await refreshRevenue(env);}};
