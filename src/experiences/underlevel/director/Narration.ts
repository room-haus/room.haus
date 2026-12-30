import type {AudioFrame, DirectorState, Dungeon, EncounterSnapshot, NavigationState, Tile} from '../contracts.ts';

const lines = {
  corridor: [
    'The passage descends. DRIFT follows the sound.',
    'Somebody has pressed a thumbprint into every brick.',
    'You turn your head. The echo turns a little later.',
    'At shoulder height, the stones are smooth as teeth.',
    'The last person through here left the candles burning.',
  ],
  chamber: [
    'The transmitter is still warm.',
    'A needle hangs over the centre of the room.',
    'Something heavy crossed the floor on its way here.',
    'One niche for each ear.',
    'Someone has scratched the same small circle into every stone.',
  ],
  hall: [
    'The hall is much larger on the inside.',
    'The columns hum in pairs.',
    'There is a long pause between the pillars.',
    'At the far end, an eyelid cut into the stone.',
    'All the footprints lead away from the altar.',
  ],
  gate: [
    'The gate rises. For a moment you can see the whole record.',
    'Iron teeth withdraw into the ceiling.',
    'The room on the other side has been listening.',
  ],
  bone: [
    'The Bone Listener has been waiting for your pulse.',
    'The bones know the first few bars by heart.',
    'Touch the Bone Listener. It will leave a seal.',
  ],
  eye: [
    'The Hollow Eye blinks once for every year you lost.',
    'You can see the back of your own head in the pupil.',
    'Touch the eye to take its seal.',
  ],
  moth: [
    'The Ash Moth carries a little of the last room on its wings.',
    'A fine grey dust settles on your tongue.',
    'Touch the moth before it folds its wings.',
  ],
  attack: [
    'Your knuckles ring like glass.',
    'The creature flinches. A little ink comes away.',
    'The blow leaves a dent in the air.',
  ],
  defeat: [
    'The shape comes apart at the seams.',
    'The last blow scatters the creature into the dark.',
    'An empty outline hangs for a moment.',
  ],
  cast: [
    'Static runs through the joints in the stone.',
    'A white thread jumps between you and the apparition.',
    'For a moment every hair stands on end.',
  ],
  quiet: [
    'The mix has almost fallen silent.',
    'Listen for what comes back.',
    'You can hear your own jaw move.',
    'The music thins to a trace.',
  ],
  build: [
    'The mix gathers weight.',
    'Something is pressing against the other side of the wall.',
    'The sound swells against the stone.',
    'The passage fills to the brim.',
  ],
  'quiet-passed': [
    'A moment ago you could hear the dust settle.',
    'The silence has gone on ahead.',
    'The music finds its way back in.',
  ],
  'build-passed': [
    'The last swell left a mark on the wall.',
    'You can still feel the pressure in your ears.',
    'A little of that sound stayed behind.',
  ],
  bright: [
    'Something silver catches in your ear.',
    'A bright edge cuts through the mix.',
    'The high end leaves a fine trace in the air.',
    'The smallest sounds cast the longest shadows.',
  ],
  bass: [
    'The floor vibrates through the soles of your shoes.',
    'The bass puts weight behind the lantern light.',
    'You feel the low notes in your molars.',
    'The bottom of the mix presses against the masonry.',
  ],
  fast: [
    'The pulse is getting ahead of you.',
    'It helps to count in pairs.',
    'Someone is running in the room above.',
    'The next beat arrives before you can draw breath.',
  ],
  surreal: [
    'You remembered your middle school crush. You are devastated.',
    'Man, this kind of sucks.',
    'You got an alert from your bank. You chose to ignore it.',
    'You miss your dog',
    'You question the competency of your government',
    'You suddenly remember the price of butter.',
    'You mentally reschedule an appointment you have already missed.',
    'You remember the password to an account that no longer exists.',
    'You are fairly sure you left the oven on in a previous apartment.',
    'You think of a good response to an argument from six years ago.',
    'You wonder where the odd socks go after you move.',
    'You realize you have been carrying a dead pen all week.',
    'You remember the smell of a school gym just before it rained.',
    'You consider becoming a person who owns a label maker.',
    'You thought there would be more chairs.',
    'You almost remember what you came down here to get.',
    'You decide to check your email later, as if later were a place.',
    'You miss the old bus route.',
    'You think you could have been better at darts with proper encouragement.',
    'You remember having a strong opinion about a lamp.',
  ],
} as const;

type Kind = keyof typeof lines;
type EventKind = 'attack' | 'defeat' | 'cast';
type SoundChange = 'quiet' | 'build';
export interface Narration { id: string; text: string; kind: Kind }

interface NarrationFrame {
  audio: AudioFrame;
  director: DirectorState;
  navigation: NavigationState;
  encounters: EncounterSnapshot;
}

const RECENT_LIMIT = 14;
const ENEMY_KINDS = {'bone-listener': 'bone', 'hollow-eye': 'eye', 'ash-moth': 'moth'} as const;

/** Holds each line across frames, with quiet time between announcements. */
export class NarrationDirector {
  private readonly zones: Map<string, Tile['zone']>;
  private readonly world: Dungeon;
  private readonly seed: number;
  private randomState: number;
  private recent: string[] = [];
  private previousTime = -Infinity;
  private held: Narration | null = null;
  private holdUntil = 0;
  private nextAt = 0;
  private sequence = 0;
  private previousHealth = 0;
  private previousDefeated = 0;
  private previousMana = 0;
  private pending: {kind: EventKind; expires: number} | null = null;
  private soundTime: number | null = null;
  private intensityBaseline = 0;
  private soundChange: SoundChange | null = null;
  private soundChangeSince = 0;
  private soundChangeQueued = false;
  private pendingSound: {kind: SoundChange; expires: number} | null = null;
  private gateNarrated = false;
  private lastNarratedEnemy: string | null = null;

  constructor(world: Dungeon, seed = world.seed) {
    this.world = world;
    this.seed = seed;
    this.randomState = seed >>> 0;
    this.zones = new Map(world.tiles.map(tile => [`${tile.x},${tile.z}`, tile.zone]));
  }

  reset() {
    this.randomState = this.seed >>> 0;
    this.recent = [];
    this.sequence = 0;
    this.restartClock();
  }

  update({audio, director, navigation, encounters}: NarrationFrame): Narration | null {
    const {time} = audio;
    if (!Number.isFinite(time) || time < 0) return null;
    if (time < this.previousTime) this.restartClock();
    this.observeEncounter(time, encounters);
    this.observeSound(audio);
    this.previousTime = time;
    if (!audio.playing) return this.held;

    const {pose} = navigation;
    const {tileSize, gate} = this.world;
    const x = Math.round(pose.x / tileSize);
    const z = Math.round(pose.z / tileSize);
    const zone = this.zones.get(`${x},${z}`);
    const localOpenGate = director.gateOpen >= 0.85 && x === gate.x && Math.abs(z - gate.z) <= 1;
    if (!localOpenGate) this.gateNarrated = false;
    const selected = encounters.enemies.find(enemy => enemy.id === encounters.selectedId && enemy.visible && !enemy.defeated);
    if (selected?.id !== this.lastNarratedEnemy) this.lastNarratedEnemy = null;
    if (this.held && time < this.holdUntil) return this.held;
    this.held = null;
    if (time < this.nextAt) return null;

    const categories: Kind[] = [];
    if (this.pending && time <= this.pending.expires) categories.push(this.pending.kind);
    this.pending = null;
    const enemyId = selected?.id as keyof typeof ENEMY_KINDS | undefined;
    const enemyKind = enemyId && Object.hasOwn(ENEMY_KINDS, enemyId) ? ENEMY_KINDS[enemyId] : null;
    if (localOpenGate && !this.gateNarrated) categories.push('gate');
    if (enemyKind && enemyId !== this.lastNarratedEnemy) categories.push(enemyKind);
    if (this.pendingSound && time <= this.pendingSound.expires) {
      const {kind} = this.pendingSound;
      categories.push(kind === this.soundChange ? kind : `${kind}-passed`);
    }
    this.pendingSound = null;
    // Regular surreal lines leave room for the dungeon and the mix to speak.
    if (this.sequence % 2 === 1) categories.push('surreal');
    const sound = this.soundKinds(audio);
    if (this.sequence > 0 && this.sequence % 4 === 0) categories.push(...sound);
    if (zone) categories.push(zone);
    categories.push(...sound, 'surreal');

    this.held = this.pick(categories);
    if (this.held.kind === 'gate') this.gateNarrated = true;
    if (this.held.kind === enemyKind && enemyId) this.lastNarratedEnemy = enemyId;
    this.holdUntil = time + 7 + this.random() * 2;
    this.nextAt = this.holdUntil + 6 + this.random() * 4;
    this.sequence++;
    return this.held;
  }

  private observeEncounter(time: number, encounters: EncounterSnapshot) {
    let health = 0;
    let defeated = 0;
    for (const enemy of encounters.enemies) {
      health += enemy.health;
      if (enemy.defeated) defeated++;
    }
    if (encounters.reaction > 0 && Number.isFinite(this.previousTime)) {
      let event: EventKind | undefined;
      if (defeated > this.previousDefeated) event = 'defeat';
      else if (health < this.previousHealth) event = 'attack';
      else if (encounters.mana < this.previousMana && encounters.message.startsWith('STATIC')) event = 'cast';
      if (event) this.pending = {kind: event, expires: time + 20};
    }
    this.previousHealth = health;
    this.previousDefeated = defeated;
    this.previousMana = encounters.mana;
  }

  private observeSound(audio: AudioFrame) {
    if (!audio.playing || !audio.available) {
      this.clearSound();
      return;
    }
    const {time, intensity} = audio;
    if (this.soundTime === null || time - this.soundTime > 1) {
      this.intensityBaseline = intensity;
      this.soundChange = null;
    } else {
      const elapsed = time - this.soundTime;
      this.intensityBaseline += (intensity - this.intensityBaseline) * (1 - Math.exp(-elapsed / 3));
    }
    this.soundTime = time;
    const next = this.isQuiet(audio) ? 'quiet' :
      intensity >= 0.4 && intensity - this.intensityBaseline >= 0.10 ? 'build' : null;
    if (next !== this.soundChange) {
      this.soundChange = next;
      this.soundChangeSince = time;
      this.soundChangeQueued = false;
    }
    const duration = time - this.soundChangeSince;
    const minimum = next === 'quiet' ? 0.5 : 1.5;
    if (next && duration >= minimum && !this.soundChangeQueued) {
      if (!this.pendingSound || time > this.pendingSound.expires) {
        this.pendingSound = {kind: next, expires: time + 10};
      }
      this.soundChangeQueued = true;
    } else if (next && this.pendingSound?.kind === next) {
      this.pendingSound.expires = time + 10;
    }
  }

  private isQuiet(audio: AudioFrame) {
    return audio.rms < 0.08 && audio.intensity < 0.12;
  }

  private soundKinds(audio: AudioFrame): Kind[] {
    if (!audio.available) return [];
    if (this.isQuiet(audio)) return ['quiet'];
    const kinds: Kind[] = [];
    if (audio.beatConfidence >= 0.65 && audio.bpm >= 145) kinds.push('fast');
    if (audio.brightness >= 0.62 && audio.high >= 0.35) kinds.push('bright');
    if (audio.bass >= 0.64) kinds.push('bass');
    return kinds;
  }

  private clearSound() {
    this.soundTime = null;
    this.soundChange = null;
    this.pendingSound = null;
  }

  private pick(categories: Kind[]): Narration {
    for (const kind of categories) {
      const options = lines[kind].map((text, index) => ({text, id: `${kind}-${index}`, kind}))
        .filter(({id}) => !this.recent.includes(id));
      if (!options.length) continue;
      const selected = options[Math.floor(this.random() * options.length)];
      this.recent.push(selected.id);
      if (this.recent.length > RECENT_LIMIT) this.recent.shift();
      return selected;
    }
    // The surreal pool exceeds the recent-history limit.
    throw new Error('Narration pool exhausted');
  }

  private random(): number {
    this.randomState = (Math.imul(1664525, this.randomState) + 1013904223) >>> 0;
    return this.randomState / 4294967296;
  }

  private restartClock() {
    this.previousTime = -Infinity;
    this.held = null;
    this.holdUntil = this.nextAt = 0;
    this.pending = null;
    this.clearSound();
    this.gateNarrated = false;
    this.lastNarratedEnemy = null;
  }
}
