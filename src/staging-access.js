// Cloudflare Access authentication for private synthetic staging only.
import {jwtVerify,createRemoteJWKSet} from 'jose';
import {createAuthenticator} from './admin-auth.js';
import {createPortalHandler} from './staging-portal.js';
import {createQuotationWorkflow} from './quotation-workflow.js';
export function createStagingAccessHandler({verify=jwtVerify,remoteKeys=createRemoteJWKSet}={}){
 const authenticate=createAuthenticator({jwtVerify:verify,createRemoteJWKSet:remoteKeys});
 const portal=createPortalHandler(authenticate),quotations=createQuotationWorkflow(authenticate);
 return (req,env)=>new URL(req.url).pathname==='/api/admin/quotation-workflow'?quotations(req,env):portal(req,env);
}
export const stagingAccessHandler=createStagingAccessHandler();
