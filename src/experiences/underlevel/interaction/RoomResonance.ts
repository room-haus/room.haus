import type {AudioFrame, DirectorState} from '../contracts.ts';

export interface Resonance {
  pressure: number;
  inscription: number;
  shimmer: number;
  lift: number;
  drift: number;
  wave: number;
  strength: number;
}

const saturate = (n: number) => Math.min(1, Math.max(0, n));
function follow(value: number, target: number, seconds: number, attack: number, release: number) {
  return value + (target - value) * (1 - Math.exp(-seconds / (target > value ? attack : release)));
}

const rest = (): Resonance => ({pressure: 0, inscription: 0, shimmer: 0, lift: 0, drift: 0, wave: 0, strength: 0});

/** Wall movement has a short attack. The vault follows whole passages.
 * Use elapsed media time so buffering, pause and frame rate don't advance the room. */
export class RoomResonance {
  private state = rest();
  private previous?: number;
  private lastStrike = -Infinity;
  private bassFloor = 0;

  reset() {
    this.state = rest();
    this.previous = undefined;
    this.lastStrike = -Infinity;
    this.bassFloor = 0;
  }

  update(audio: AudioFrame, director: DirectorState, motion: number): Resonance {
    const elapsed = audio.time - (this.previous ?? audio.time);
    if (elapsed < 0 || elapsed > 0.5 || (motion <= 0 && this.previous !== undefined)) this.reset();
    if (motion <= 0) return this.state;
    const state = this.state;
    this.previous = audio.time;
    if (!audio.playing) return state;
    const dt = elapsed < 0 || elapsed > 0.5 ? 0 : Math.min(0.25, elapsed);
    if (!audio.available) {
      // A native player can supply chapter cues but has no measured transients.
      state.lift = follow(state.lift, director.atmosphere * motion, dt, 2, 2);
      state.pressure = state.inscription = state.shimmer = state.strength = state.wave = 0;
      this.bassFloor = 0;
      this.lastStrike = -Infinity;
      return state;
    }

    // MX029's opening has relatively quiet lows and sustained, strong mids.
    const low = saturate(0.76 * audio.bass + 0.24 * audio.sub);
    const accent = Math.max(0, low - this.bassFloor);
    this.bassFloor = follow(this.bassFloor, low, dt, 0.48, 1.15);
    const pressure = saturate(low * 0.94 + accent * 2.4);
    const inscription = saturate((audio.mid - 0.3) * 1.47 + audio.lowMid * 0.25);
    const shimmer = saturate(audio.high * 1.34);
    const weight = saturate((audio.intensity * 0.52 + audio.rms * 0.28 + audio.lowMid * 0.2 - 0.13) * 1.58);
    state.pressure = follow(state.pressure, pressure * motion, dt, 0.055, 0.31);
    state.inscription = follow(state.inscription, inscription * motion, dt, 0.18, 0.58);
    state.shimmer = follow(state.shimmer, shimmer * motion, dt, 0.065, 0.34);
    state.lift = follow(state.lift, weight * motion, dt, 1.75, audio.rms < 0.22 ? 0.65 : 2.35);
    state.drift += dt * (state.shimmer * 1.4 + state.lift * 0.34);

    // Leave enough time between wave fronts for one to reach the next arch.
    if (audio.onset > 0.28 && audio.time - this.lastStrike >= 0.72) {
      this.lastStrike = audio.time;
      state.wave = 0;
      state.strength = saturate(audio.onset) * motion;
    }
    state.wave = Math.min(16, (audio.time - this.lastStrike) * 10);
    if (state.wave >= 16) state.strength = 0;
    return state;
  }
}
