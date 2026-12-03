import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {getPlatformProxy} from 'wrangler';
import {createProject,deliverySummary} from '../src/project-delivery.js';
test('native local D1 project creation and failed batch rollback',async()=>{
 const proxy=await getPlatformProxy({configPath:'wrangler.staging.jsonc',persist:false});
 try{
  const db=proxy.env.DB;
  const migration=await readFile(new URL('../migrations/0007_project_simulations.sql',import.meta.url),'utf8');
  const statements=migration.replace(/^--.*$/gm,'').trim().split(/;\s*(?=CREATE\s|$)/i).filter(x=>x.trim());
  await db.batch(statements.map(sql=>db.prepare(sql)));
  const now='2026-12-04T00:00:00.000Z',actor='DEMO-QA';
  const p=await createProject(db,{serviceId:'starter',actor,now});
  const result=await deliverySummary(db,p.reference,now);
  assert.equal(result.tasks.length,4);
  assert.equal(result.progressPercent,0);
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM project_simulation_events WHERE project_reference=?').bind(p.reference).first()).n,5);
  const before=await db.prepare('SELECT COUNT(*) AS n FROM project_simulations').first();
  const failingDb={prepare:sql=>db.prepare(sql),batch:stmts=>db.batch([...stmts,db.prepare('INSERT INTO project_simulations(reference) VALUES(?)').bind('INVALID')])};
  await assert.rejects(()=>createProject(failingDb,{serviceId:'starter',actor,now}));
  assert.deepEqual(await db.prepare('SELECT COUNT(*) AS n FROM project_simulations').first(),before);
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM project_task_simulations').first()).n,4);
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM project_simulation_events').first()).n,5);
 }finally{await proxy.dispose()}
});
