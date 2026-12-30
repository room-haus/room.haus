import {test} from 'node:test';
import assert from 'node:assert/strict';
import {clock, spectrum, envelope} from '../src/experiences/disc-studies/analysis.mjs';

test('unknown duration and hour-long mixes', () => {
  assert.equal(clock(NaN), '--:--');
  assert.equal(clock(0), '00:00');
  assert.equal(clock(3613.8), '60:13');
});
test('audio bands target bass, midrange and hats at two sample rates', () => {
  for (const hz of [44100, 48000]) {
    const bins = new Uint8Array(1024);
    assert.deepEqual(spectrum(bins, hz), [0, 0, 0]);
    for (const [index, freq] of [80, 850, 9400].entries()) {
      bins.fill(0);
      bins[Math.round((freq * 2048) / hz)] = 255;
      assert.deepEqual(
        spectrum(bins, hz).map((n) => n > 0),
        [0, 1, 2].map((i) => i === index),
      );
    }
  }
});
test('waveform normalizes signed samples and handles silence', () => {
  assert.deepEqual([...envelope([0, 0, 0, 0], 2)], [0, 0]);
  assert.deepEqual([...envelope([1, -1, -2, 2], 2)], [0.5, 1]);
});
