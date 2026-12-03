// Internal staging simulations; no live customer records or actions.
import {CATALOGUE} from './quotations.js';
const projectId=/^DEMO-P-[A-Z0-9-]{8,64}$/,taskId=/^DEMO-T-[A-Z0-9-]{8,64}$/;
const actorId=/^DEMO-[A-Z0-9-]{1,64}$/;
const projectNext={planned:['active','cancelled'],active:['completed','cancelled']};
const taskNext={pending:['in_progress'],in_progress:['blocked','done'],blocked:['in_progress']};
const iso=x=>new Date(x).toISOString();
function actorCheck(x){if(typeof x!=='string'||!actorId.test(x))throw new TypeError('Synthetic actor required')}
export async function createProject(db,{serviceId,actor,days=14,now=new Date().toISOString()}){
 actorCheck(actor);if(!Object.hasOwn(CATALOGUE,serviceId)||!Number.isInteger(days)||days<4||days>90)throw new TypeError('Invalid project');
 const created=iso(now),due=iso(Date.parse(created)+days*86400000),expires=iso(Date.parse(due)+7*86400000),reference='DEMO-P-'+crypto.randomUUID().toUpperCase();
 const tasks=['scope','build','review','handover'].map((milestone,i)=>({reference:'DEMO-T-'+crypto.randomUUID().toUpperCase(),milestone,due:iso(Date.parse(created)+Math.ceil(days*(i+1)/4)*86400000)}));
 const statements=[db.prepare('INSERT INTO project_simulations(reference,service_id,actor,created_at,updated_at,due_at,expires_at) VALUES(?,?,?,?,?,?,?)').bind(reference,serviceId,actor,created,created,due,expires),...tasks.map(t=>db.prepare('INSERT INTO project_task_simulations(reference,project_reference,milestone,assignee,due_at,actor,updated_at) VALUES(?,?,?,?,?,?,?)').bind(t.reference,reference,t.milestone,actor,t.due,actor,created))];
 // D1 batch is transactional; no partial project creation.
 await db.batch(statements);
 return {reference,tasks,status:'planned',version:0,synthetic:true};
}
export async function transitionDelivery(db,{kind,reference,from,to,version,actor,now=new Date().toISOString()}){
 actorCheck(actor);if(!['project','task'].includes(kind)||typeof reference!=='string'||!(kind==='project'?projectId:taskId).test(reference)||!Number.isSafeInteger(version)||version<0)throw new TypeError('Invalid transition');
 const next=kind==='project'?projectNext:taskNext;if(!Object.hasOwn(next,from)||!next[from].includes(to))throw new TypeError('Invalid transition');
 const time=iso(now),table=kind==='project'?'project_simulations':'project_task_simulations';
 const guard=kind==='project'?' AND expires_at>?':" AND EXISTS(SELECT 1 FROM project_simulations p WHERE p.reference=project_reference AND p.status='active' AND p.expires_at>?)";
 const row=await db.prepare('UPDATE '+table+' SET status=?,version=version+1,actor=?,updated_at=? WHERE reference=? AND status=? AND version=?'+guard+' RETURNING status,version').bind(to,actor,time,reference,from,version,time).first();
 return row?{updated:true,...row,synthetic:true}:{updated:false};
}
export async function deliverySummary(db,reference,now=new Date().toISOString()){
 if(typeof reference!=='string'||!projectId.test(reference))throw new TypeError('Synthetic project required');
 const time=iso(now);
 const project=await db.prepare('SELECT reference,service_id,status,due_at,version FROM project_simulations WHERE reference=? AND expires_at>?').bind(reference,time).first();if(!project)return null;
 const {results}=await db.prepare('SELECT reference,milestone,assignee,status,due_at,version FROM project_task_simulations WHERE project_reference=? ORDER BY due_at,milestone').bind(reference).all();
 const done=results.filter(t=>t.status==='done').length,blocked=results.filter(t=>t.status==='blocked').length,overdue=results.filter(t=>t.status!=='done'&&t.due_at<time).length;
 return {synthetic:true,project,tasks:results,done,blocked,overdue,progressPercent:results.length?Math.round(100*done/results.length):0};
}
