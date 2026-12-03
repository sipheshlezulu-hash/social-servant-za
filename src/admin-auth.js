// Cloudflare Access validation. No trust in unsigned identity headers.
export function createAuthenticator({jwtVerify,createRemoteJWKSet}){
  let cachedIssuer, cachedKeys;
  return async function authenticate(req,env){
    if(env.ADMIN_ENABLED!=='true')return null;
    const issuer=env.TEAM_DOMAIN, audience=env.POLICY_AUD;
    if(typeof issuer!=='string'||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||typeof audience!=='string'||!audience)return null;
    const allowed=new Set(String(env.ADMIN_EMAILS||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean));
    if(!allowed.size)return null;
    const token=req.headers.get('Cf-Access-Jwt-Assertion');
    if(!token||token.length>16384)return null;
    try{
      if(cachedIssuer!==issuer){cachedKeys=createRemoteJWKSet(new URL(issuer+'/cdn-cgi/access/certs'),{timeoutDuration:5000});cachedIssuer=issuer}
      const {payload}=await jwtVerify(token,cachedKeys,{issuer,audience,algorithms:['RS256'],requiredClaims:['exp','iat','sub','email'],clockTolerance:5,maxTokenAge:'8h'});
      if(typeof payload.email!=='string'||typeof payload.sub!=='string'||!payload.sub||!allowed.has(payload.email.toLowerCase())||payload.type!=='app')return null;
      return {subject:payload.sub,email:payload.email.toLowerCase()};
    }catch{return null}
  }
}
