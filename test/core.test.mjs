import test from 'node:test';
import assert from 'node:assert/strict';
import {splitBudget, utf8Budget} from '../core.mjs';

test('empty input has no invented message or allocated buffer', () => {
  assert.deepEqual(splitBudget(0), {bytes: 0, count: 0, fragments: [], overhead: 0, messageBytes: 0, allocated: 0, unused: 0, efficiency: 0});
});
test('a one-byte payload still needs four bytes of overhead', () => {
  const r = splitBudget(1);
  assert.equal(r.messageBytes, 5); assert.equal(r.allocated, 1024); assert.equal(r.unused, 1019);
  assert.equal(r.efficiency, .2);
});
test('1006-byte boundary is the RFC 7 maximum including its overhead', () => {
  const r = splitBudget(1006);
  assert.equal(r.count, 1); assert.equal(r.messageBytes * 8, 8080); assert.equal(r.unused, 14);
  assert.deepEqual(r.fragments[0], {number: 1, start: 0, end: 1005, payload: 1006, messageBytes: 1010, unused: 14});
});
test('one extra byte creates two messages and separate memory slack', () => {
  const r = splitBudget(1007);
  assert.equal(r.count, 2); assert.equal(r.overhead, 8); assert.equal(r.messageBytes, 1015);
  assert.equal(r.allocated, 2048); assert.equal(r.unused, 1033);
  assert.deepEqual(r.fragments[1], {number: 2, start: 1006, end: 1006, payload: 1, messageBytes: 5, unused: 1019});
});
test('exact multiples do not append an empty fragment', () => {
  const r = splitBudget(2012); assert.equal(r.count, 2); assert.equal(r.fragments.at(-1).payload, 1006);
});
test('UTF-8 convenience counts bytes rather than characters', () => {
  assert.equal(utf8Budget('🙂').bytes, 4); assert.equal(utf8Budget('é').bytes, 2);
  assert.equal(utf8Budget('A'.repeat(1005) + '🙂').count, 2);
  assert.equal(utf8Budget('').count, 0); assert.throws(() => utf8Budget(99), TypeError);
});
test('fractional, negative, nonfinite and oversized byte counts are rejected', () => {
  for (const input of [-1, .5, NaN, Infinity, 1006001, Number.MAX_SAFE_INTEGER, '12', null, undefined]) assert.throws(() => splitBudget(input), RangeError);
});
test('upper bound is usable and accounts for all payload and memory', () => {
  const r = splitBudget(1006000);
  assert.equal(r.count, 1000); assert.equal(r.overhead, 4000); assert.equal(r.unused, 14000);
  assert.equal(r.fragments.at(-1).end, 1005999);
});
test('ranges cover every byte exactly once across varied boundaries', () => {
  for (const bytes of [2, 999, 1005, 1008, 2011, 2013, 6087, 1006000]) {
    const r = splitBudget(bytes);
    assert.equal(r.fragments.reduce((sum, f) => sum + f.payload, 0), bytes);
    assert.equal(r.allocated, r.messageBytes + r.unused);
    assert.equal(r.messageBytes, r.bytes + r.overhead);
    let next = 0;
    for (const f of r.fragments) { assert.equal(f.start, next); assert.equal(f.end - f.start + 1, f.payload); assert.ok(f.payload <= 1006); next = f.end + 1; }
    assert.equal(next, bytes);
  }
});
