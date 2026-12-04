import test from 'node:test';
import assert from 'node:assert/strict';
import {planSyntheticLaunch} from './launch-plan.mjs';
const base={synthetic:true,slug:'demo-retail',package:'basic'};
test('package estimates use integer cents and keep publication disabled',()=>{for(const [pkg,cents,pages] of [['basic',49900,1],['professional',99900,1],['business',199900,5]]){const x=planSyntheticLaunch({...base,package:pkg});assert.equal(x.indicativeOnceCents,cents);assert.equal(x.maxPages,pages);for(const k of ['publishAllowed','paymentAllowed','addressActive','availabilityChecked','hostingIncluded','domainIncluded'])assert.equal(x[k],false);assert.equal(x.requiresHumanApproval,true)}});
test('reject unsafe slugs, non-synthetic payloads, prices, and extra fields',()=>{for(const x of [{...base,slug:'demo-admin'},{...base,slug:'demo-../admin'},{...base,slug:'retail'},{...base,synthetic:false},{...base,package:'unknown'},{...base,price:1},{...base,email:'test@example.invalid'}])assert.throws(()=>planSyntheticLaunch(x))});
