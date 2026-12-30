import assert from 'node:assert/strict';
import test from 'node:test';
import {RoomResonance} from '../src/experiences/underlevel/interaction/RoomResonance.ts';
import opening from '../docs/underlevel/adaptive-live-evidence.json' with {type: 'json'};
import gate from '../docs/underlevel/final-tempo-evidence.json' with {type: 'json'};

const silence = {
  playing: true,
  available: true,
  time: 0,
  rms: 0,
  intensity: 0,
  sub: 0,
  bass: 0,
  lowMid: 0,
  mid: 0,
  high: 0,
  onset: 0,
};
const director = {atmosphere: 0.8};
function play(room, start, seconds, values, fps = 60, motion = 1) {
  let state;
  for (let i = 0; i <= Math.floor(fps * seconds); i++) {
    state = room.update({...silence, ...values, time: start + i / fps}, director, motion);
  }
  return {...state};
}

test('independent frequency bands and real onsets move different parts of the room', () => {
  const room = new RoomResonance();
  const hit = play(room, 0, 0.1, {bass: 0.7, onset: 0.91});
  assert.ok(hit.pressure > 0.8 && hit.lift === 0 && hit.inscription === 0 && hit.shimmer === 0);
  assert.equal(hit.strength, 0.91);
  assert.equal(hit.wave, 1);
  const chord = play(room, 0.1, 2, {mid: 0.9});
  assert.ok(chord.pressure < 0.01 && chord.inscription > 0.8 && chord.shimmer === 0 && !chord.strength);
  const air = play(room, 2.1, 0.25, {high: 0.65});
  assert.ok(air.shimmer > 0.8 && air.drift > 0);
});

test('pause holds position, discontinuities clear motion and cue fallback never invents hits', () => {
  const room = new RoomResonance();
  const hit = play(room, 0, 0.15, {high: 1, onset: 1, bass: 1});
  assert.deepEqual({...room.update({...silence, time: 0.15, playing: false}, director, 1)}, hit);
  for (const time of [40, 1]) {
    const seek = play(room, time, 0, {});
    assert.equal(seek.pressure + seek.strength + seek.shimmer + seek.drift, 0);
    const cue = play(room, time, 1, {available: false, bass: 1, onset: 1});
    assert.ok(cue.lift > 0.2 && cue.strength === 0 && cue.pressure === 0);
  }
  const still = play(room, 2, 0.2, {onset: 1, intensity: 1, bass: 1}, 60, 0);
  assert.ok(Object.values(still).every((v) => v === 0));
});

test('sustained energy raises the ceiling consistently across frame rates and motion settings', () => {
  const rise = (fps, motion) => play(new RoomResonance(), 0, 3, {rms: 0.84, intensity: 0.78}, fps, motion).lift;
  assert.ok(rise(24, 1) > 0.6);
  assert.ok(Math.abs(rise(24, 1) - rise(120, 1)) < 0.001);
  assert.ok(Math.abs(rise(30, 0.5) * 2 - rise(60, 1)) < 0.001);
});

test('MX029 opening meter samples drive distinct ranges at the default motion setting', () => {
  // Stored meters have eight steps. Leave the unrecorded sub, low-mid and onsets at zero.
  const room = new RoomResonance();
  const states = opening.samples.map((sample) => {
    const [bass, mid, high, intensity] = sample.meters.map((m) => m.level / 8);
    return {
      ...room.update(
        {...silence, time: sample.time, rms: Number(sample.stage.audioRms), bass, mid, high, intensity},
        director,
        0.7,
      ),
    };
  });
  for (const key of ['pressure', 'inscription', 'shimmer', 'lift']) {
    const levels = states.slice(8).map((s) => s[key]);
    assert.ok(Math.max(...levels) - Math.min(...levels) > 0.28, key);
  }
});

test('the vault settles in the measured MX029 break and rises on the return', () => {
  // Replay only the measured RMS samples, holding intensity fixed to isolate the break.
  const room = new RoomResonance();
  const levels = gate.samples.slice(0, 12).map((sample, i) => {
    const start = Number(gate.samples[i - 1]?.time ?? sample.time);
    return play(room, start, Number(sample.time) - start, {rms: Number(sample.rms), intensity: 0.42}).lift;
  });
  assert.ok(levels[7] < levels[3] * 0.55 && levels[11] > levels[7] * 1.8);
});
