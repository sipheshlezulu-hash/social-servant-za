// Ranked Signal Sprint: pseudonymous, no contact information or IP storage.
const DURATION=30000,MIN_GAP=160,MAX_EVENTS=188,TTL=120000,RETENTION=56*86400000,DAY=86400000,SAST=7200000,DAY_CAP=500,PLAYER_CAP=10;
const error=(message,status)=>Response.json({error:message},{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
const result=(body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
function weekStart(now){const local=new Date(now+SAST),days=(local.getUTCDay()+6)%7;return Date.UTC(local.getUTCFullYear(),local.getUTCMonth(),local.getUTCDate())-days*DAY-SAST}
async function player(req){const token=req.headers.get("Authorization")?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];if(!token)return null;const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token))),x=>x.toString(16).padStart(2,"0")).join("");return {hash,alias:"Pilot-"+hash.slice(0,12).toUpperCase()}}
function sequence(){const bytes=crypto.getRandomValues(new Uint8Array(MAX_EVENTS+1)),out=[];for(const x of bytes){const prev=out.at(-1);let n=x%(prev===undefined?9:8);if(prev!==undefined&&n>=prev)n++;out.push(n)}return out}
async function body(req){if(!req.headers.get("content-type")?.startsWith("application/json"))throw new Error("invalid body");const reader=req.body?.getReader();if(!reader)throw new Error("invalid body");let bytes=0,parts=[];while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>8192){await reader.cancel();throw new Error("body too large")}parts.push(value)}return JSON.parse(await new Blob(parts).text())}
export function scoreTrace(events,seq){if(!Array.isArray(events)||events.length>MAX_EVENTS||!Array.isArray(seq)||seq.length<MAX_EVENTS+1)return null;let previous=-MIN_GAP,score=0,streak=0,hits=0;for(const e of events){if(!Array.isArray(e)||e.length!==2)return null;const [ms,tile]=e;if(!Number.isInteger(ms)||ms<0||ms>=DURATION||ms-previous<MIN_GAP||!Number.isInteger(tile)||tile<0||tile>8)return null;previous=ms;if(tile===seq[hits]){hits++;streak++;score+=10+(streak%3===0?5:0)}else streak=0}return {score,hits,credits:Math.floor(score/50)}}
async function leaderboard(db,week){const q=await db.prepare("SELECT alias,MAX(score) AS score FROM ss_signal_rounds WHERE week_start=? AND finished_at IS NOT NULL GROUP BY player_hash,alias ORDER BY score DESC,alias ASC LIMIT 10").bind(week).all();return q.results.map(x=>({alias:x.alias,score:x.score}))}
async function profile(db,p,week){const x=await db.prepare("SELECT COALESCE(MAX(score),0) AS best,COALESCE(SUM(credits),0) AS credits,COUNT(score) AS rounds FROM ss_signal_rounds WHERE player_hash=? AND week_start=? AND finished_at IS NOT NULL").bind(p.hash,week).first();return {alias:p.alias,best:x.best,credits:x.credits,rounds:x.rounds}}
export async function cleanupSignal(env){if(env.SIGNAL_DB){const cutoff=Date.now()-RETENTION;await env.SIGNAL_DB.batch([env.SIGNAL_DB.prepare("DELETE FROM ss_signal_rounds WHERE started_at < ?").bind(cutoff),env.SIGNAL_DB.prepare("DELETE FROM ss_signal_daily WHERE day_start < ?").bind(cutoff)])}}
export async function handleSignal(req,env){const db=env.SIGNAL_DB;if(!db)return error("Ranked play unavailable. Practice still works.",503);const url=new URL(req.url),route=url.pathname,now=Date.now(),week=weekStart(now),day=Math.floor(now/DAY)*DAY;
 try{
 if(route==="/api/signal/leaderboard"&&req.method==="GET"){const key=new Request(url.origin+"/api/signal/leaderboard?week="+week);const cache=typeof caches!=="undefined"?caches.default:null;const cached=cache?await cache.match(key):null;if(cached)return cached;const payload={weekStart:new Date(week).toISOString(),weekEnd:new Date(week+7*DAY).toISOString(),leaders:await leaderboard(db,week)};const res=Response.json(payload,{headers:{"Cache-Control":"public, max-age=30","X-Content-Type-Options":"nosniff"}});if(cache)try{await cache.put(key,res.clone())}catch{}return res}
 if(!["/api/signal/profile","/api/signal/start","/api/signal/finish"].includes(route))return error("Not found",404);
 if(req.method!=="GET"&&req.headers.get("Origin")!==url.origin)return error("Forbidden",403);
 const p=await player(req);if(!p)return error("Ranked profile required",401);
 if(route==="/api/signal/profile"&&req.method==="GET")return result(await profile(db,p,week));
 if(route==="/api/signal/profile"&&req.method==="DELETE"){await db.prepare("DELETE FROM ss_signal_rounds WHERE player_hash=?").bind(p.hash).run();return result({deleted:true})}
 if(route==="/api/signal/start"&&req.method==="POST"){
 const id=crypto.randomUUID(),seq=sequence();
 const row=await db.prepare("INSERT INTO ss_signal_rounds(id,player_hash,alias,week_start,day_start,started_at,sequence) SELECT ?,?,?,?,?,?,? WHERE COALESCE((SELECT starts FROM ss_signal_daily WHERE day_start=?),0) < ? AND (SELECT COUNT(*) FROM ss_signal_rounds WHERE player_hash=? AND day_start=?) < ? AND NOT EXISTS(SELECT 1 FROM ss_signal_rounds WHERE player_hash=? AND finished_at IS NULL AND started_at>?) RETURNING id").bind(id,p.hash,p.alias,week,day,now,JSON.stringify(seq),day,DAY_CAP,p.hash,day,PLAYER_CAP,p.hash,now-TTL).first();
 if(!row)return error("Ranked limit reached or a round is already active. Try practice or wait two minutes.",429);
 return result({roundId:id,sequence:seq,durationMs:DURATION,minGapMs:MIN_GAP,alias:p.alias},201)}
 if(route==="/api/signal/finish"&&req.method==="POST"){
 let data;try{data=await body(req)}catch{return error("Invalid round submission",400)}
 if(!data||typeof data.roundId!=="string"||!/^[a-f0-9-]{36}$/.test(data.roundId))return error("Invalid round",400);
 const row=await db.prepare("SELECT started_at,week_start,sequence,finished_at,score,credits FROM ss_signal_rounds WHERE id=? AND player_hash=?").bind(data.roundId,p.hash).first();
 if(!row)return error("Round not found",404);
 if(row.finished_at!==null)return result({alreadyFinished:true,score:row.score,credits:row.credits,profile:await profile(db,p,week)});
 if(now-row.started_at<DURATION||now-row.started_at>TTL)return error("Round is too early or expired",409);
 const computed=scoreTrace(data.events,JSON.parse(row.sequence));if(!computed)return error("Round timing or events invalid",400);
 const updated=await db.prepare("UPDATE ss_signal_rounds SET finished_at=?,score=?,credits=?,sequence='[]' WHERE id=? AND player_hash=? AND finished_at IS NULL RETURNING score,credits").bind(now,computed.score,computed.credits,data.roundId,p.hash).first();
 if(!updated)return error("Round already submitted; refresh your profile",409);
 return result({...computed,profile:await profile(db,p,week),leaders:await leaderboard(db,week)})}
 return error("Method not allowed",405);
 }catch{return error("Ranked play temporarily unavailable. Practice still works.",503)}
}
