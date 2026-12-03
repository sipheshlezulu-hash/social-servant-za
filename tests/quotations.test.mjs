import test from 'node:test';
import assert from 'node:assert/strict';
import {CATALOGUE,estimate,createDraft} from '../src/quotations.js';
test('catalogue includes all fourteen priced offerings',()=>assert.equal(Object.keys(CATALOGUE).length,14));
test('package monthly optional and separate',()=>{assert.equal(estimate([{id:'starter'}]).monthly,0);const q=estimate([{id:'growth',subscription:true}]);assert.equal(q.once,585000);assert.equal(q.monthly,49900);assert.equal(q.firstMonth,634900)});
test('per session and recurring service totals',()=>{const q=estimate([{id:'consultation',quantity:2},{id:'social-management'}]);assert.equal(q.once,158000);assert.equal(q.monthly,269000)});
test('starting price and overlapping package scope flagged',()=>{const q=estimate([{id:'premium'},{id:'automation'}]);assert.equal(q.scopeReview,true);assert.equal(q.packageOverlapReview,true);assert.equal(q.sendable,false);assert.equal(q.taxStatus,'unconfirmed')});
test('invalid services, quantities, duplicates and packages rejected',()=>{for(const items of [[],[{id:'constructor'}],[{id:'landing',quantity:2}],[{id:'consultation',quantity:0}],[{id:'consultation',quantity:1.5}],[{id:'landing'},{id:'landing'}],[{id:'starter'},{id:'growth'}],[{id:'automation',subscription:true}]])assert.throws(()=>estimate(items),TypeError)});
test('draft reference and no payment status',()=>{const q=createDraft([{id:'automation'}],{reference:'SSZA-Q-DEMO-1234',issuedAt:'2026-12-03T12:00:00Z'});assert.equal(q.once,295000);assert.equal(q.status,'draft');assert.equal(q.sendable,false);assert.throws(()=>createDraft([{id:'automation'}],{reference:'bad',issuedAt:'bad'}))});
