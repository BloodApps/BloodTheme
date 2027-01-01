// node --test web/movement.test.mjs

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calmEase, delay, milliseconds } from './movement.js';

test('a time of the theme is read in milliseconds, and a missing one is that of Vein', () => {
  assert.equal(milliseconds('300ms', 1), 300);
  assert.equal(milliseconds(' 0.3s ', 1), 300);
  assert.equal(milliseconds('0ms', 1), 0);
  assert.equal(milliseconds('', 180), 180);
});

test('only the curve of a theme that does not swing is used for what may not swing', () => {
  const vein = 'cubic-bezier(0.3, 0.7, 0.2, 1)';
  assert.equal(calmEase('cubic-bezier(0.16, 1.00, 0.30, 1.00)'), 'cubic-bezier(0.16, 1.00, 0.30, 1.00)');
  assert.equal(calmEase('cubic-bezier(0.20, 1.50, 0.40, 1.00)'), vein);
  assert.equal(calmEase(' steps(3, end)'), 'steps(3, end)');
  assert.equal(calmEase(''), vein);
});

test('parts come one after the other for the first six, the rest with the last of them', () => {
  assert.deepEqual([0, 1, 5, 6, 40].map(delay), [0, 30, 150, 150, 150]);
});
