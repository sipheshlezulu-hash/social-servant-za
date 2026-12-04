// Cloudflare Access authentication for private synthetic staging only.
import {jwtVerify,createRemoteJWKSet} from 'jose';
import {createAuthenticator} from './admin-auth.js';
import {createPortalHandler} from './staging-portal.js';
import {createQuotationWorkflow} from './quotation-workflow.js';
import {createOwnerOperations} from './owner-operations.js';
export function createStagingAccessHandler({verify=jwtVerify,remoteKeys=createRemoteJWKSet}={}){
 const authenticate=createAuthenticator({jwtVerify:verify,createRemoteJWKSet:remoteKeys});
 const portal=createPortalHandler(authenticate),quotations=createQuotationWorkflow(authenticate),operations=createOwnerOperations(authenticate);
 return (req,env)=>{const path=new URL(req.url).pathname;return path==='/api/admin/quotation-workflow'?quotations(req,env):['/api/admin/workspace.js','/api/admin/owner-operations'].includes(path)?operations(req,env):portal(req,env)};
}
export const stagingAccessHandler=createStagingAccessHandler();
