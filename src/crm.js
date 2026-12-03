// Internal repository only. Do not mount on HTTP routes until admin authentication is verified.
const STATES = new Set(['new','reviewing','closed']);
const NEXT = {new:['reviewing','closed'],reviewing:['closed'],closed:[]};
const active = "expires_at > ?";
export async function leadSummary(db, now = new Date().toISOString()) {
  const {results} = await db.prepare("SELECT status, COUNT(*) AS count FROM enquiries WHERE "+active+" GROUP BY status").bind(now).all();
  const summary={new:0,reviewing:0,closed:0,total:0};
  for(const row of results){if(STATES.has(row.status)){summary[row.status]=Number(row.count);summary.total+=Number(row.count)}}
  return summary;
}
export async function listLeads(db,{status=null,limit=25,offset=0}={},now=new Date().toISOString()){
  if(status!==null&&!STATES.has(status))throw new TypeError('Invalid status');
  if(!Number.isInteger(limit)||limit<1||limit>100||!Number.isInteger(offset)||offset<0||offset>10000)throw new TypeError('Invalid pagination');
  const sql="SELECT id,created_at,service,budget,status FROM enquiries WHERE "+active+(status?" AND status=?":"")+" ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?";
  return (await db.prepare(sql).bind(now,...(status?[status]:[]),limit,offset).all()).results;
}
export async function transitionLead(db,{id,from,to},now=new Date().toISOString()){
  if(typeof id!=='string'||id.length<1||id.length>128||!STATES.has(from)||!STATES.has(to)||!NEXT[from].includes(to))throw new TypeError('Invalid transition');
  const row=await db.prepare("UPDATE enquiries SET status=? WHERE id=? AND status=? AND expires_at>? RETURNING id,status").bind(to,id,from,now).first();
  return row?{updated:true,id:row.id,status:row.status}:{updated:false};
}
