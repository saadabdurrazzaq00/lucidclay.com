import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.matchMedia = () => ({ matches: false });
globalThis.__FORM_ENDPOINT__ = '';
const { settle } = await import('../src/scripts/settlement.js');
const { composeBrief } = await import('../src/scripts/brief.js');
const { PORTAL } = await import('../src/scripts/portal.js');
const { BLOCKS } = await import('../src/mark/blocks.js');
const { DISCIPLINES } = await import('../src/content/disciplines.js');

test('settlement matches the sample statement', () => {
  assert.deepEqual(settle({ gross: 6050, rate: 30, fuel: 312.4, tolls: 46.75, advance: 150, dispatch: 5 }),
    { pay: 1815, deduct: 509.15, commission: 302.5, net: 1305.85, carrier: 3932.5 });
});
test('settlement can go negative when deductions exceed pay', () => {
  assert.equal(settle({ gross: 100, rate: 10, fuel: 25.1, tolls: 0, advance: 0, dispatch: 0 }).net, -15.1);
});
test('every portal move leads to a real state and approval needs the certificate', () => {
  for (const s of Object.values(PORTAL)) for (const m of s.moves) assert.ok(PORTAL[m.to], m.to);
  const into = Object.entries(PORTAL).filter(([, s]) => s.moves.some((m) => m.to === 'approved'));
  assert.deepEqual(into.map(([k]) => k), ['complete']);
});
test('blocks and disciplines share order and ids', () => {
  assert.deepEqual(BLOCKS.map((b) => b.id), DISCIPLINES.map((d) => d.id));
  assert.equal(new Set(BLOCKS.map((b) => b.pos.join())).size, 8);
});
test('brief text contains what was entered', () => {
  const t = composeBrief({ name: 'A', organization: '', type: 'T', needs: ['X', 'Y'], budget: 'B', details: 'D', email: 'a@b.co' });
  for (const s of ['My name is A.', 'Needs: X, Y', 'Budget: B', 'Reply to: a@b.co']) assert.ok(t.includes(s));
});
