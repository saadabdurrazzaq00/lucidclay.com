import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.matchMedia = () => ({matches:false});
const {composeBrief,makePayload,submitBrief} = await import('../src/scripts/brief.js');
const data={name:'Jane Doe',email:'jane@example.com',organization:'Example Co.',type:'Project delivery',budget:'Under $5,000',details:'Improve our existing platform',needs:['Custom software development']};
test('v2 request sends stable IDs and no generated email body',()=>{
 const p=makePayload(data,['software'],'11111111-1111-4111-8111-111111111111','test-token');
 assert.equal(p.payload_version,2);assert.deepEqual(p.needs,['software']);assert.equal(p.organization,'Example Co.');assert.equal(p.website,'');assert.equal(p.type,'Project delivery');assert.ok(!('message' in p));
 assert.match(composeBrief(data),/Custom software development/);
});
test('accepts only a matching 202 confirmation, rejects ambiguous and unsuccessful responses',async t=>{
 const real=globalThis.fetch;t.after(()=>{globalThis.fetch=real});
 const payload=makePayload(data,['software'],'11111111-1111-4111-8111-111111111111','test-token');
 globalThis.fetch=async(url,options)=>{assert.equal(options.credentials,'omit');assert.deepEqual(JSON.parse(options.body),payload);return Response.json({ok:true,reference:payload.id},{status:202});};
 assert.equal(await submitBrief(payload,'https://example.test/contact'),payload.id);
 for(const [status,body] of [[200,{ok:true,reference:payload.id}],[202,{ok:false,reference:payload.id}],[202,{ok:true,reference:'other-id'}],[429,{error:'limited'}],[503,{}]]) {
  globalThis.fetch=async()=>Response.json(body,{status});
  await assert.rejects(()=>submitBrief(payload,'https://example.test/contact'));
 }
});
