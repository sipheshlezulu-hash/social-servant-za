// Cloudflare Access authentication for private synthetic staging only.
import {jwtVerify,createRemoteJWKSet} from 'jose';
import {createAuthenticator} from './admin-auth.js';
import {createPortalHandler} from './staging-portal.js';
export function createStagingAccessHandler({verify=jwtVerify,remoteKeys=createRemoteJWKSet}={}){
 const authenticate=createAuthenticator({jwtVerify:verify,createRemoteJWKSet:remoteKeys});
 return createPortalHandler(authenticate);
}
export const stagingAccessHandler=createStagingAccessHandler();
