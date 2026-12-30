# Underlevel — encounter and signal UX map

The sleeve uses the paper and cobalt from ROOM’s entrance. Inside, a reversed palette keeps the first-person view bright against the console. Instrument Serif carries the narration, Google Sans Code labels the controls and the bitmap face identifies instruments. Gold marks contact, position and the opening eye.

## References

Reviewed all five thumbnails in the [public Are.na channel](https://www.are.na/peter-markoski/dungeon-crawl-_v-pmazo6jw) on December 29, 2026, in the desktop grid at 1100 and 1420 pixels wide. The card-dungeon image suggested narrow portrait columns around a central perspective. Dungeon Master informed the grid movement controls, Elvira II the integrated instrument frame, and the cavern illustration the limited color range. The jail image suggested the collision of absurd thoughts with an ominous setting. No reference artwork is bundled.

## Entry and dismissal

Labs → Experiences → Open The Underlevel opens a full-screen modal without changing the URL. Enter / play mix remains the explicit audio gesture. Escape or Exit stops playback, releases the renderer and returns focus to the launcher. Refresh does not reopen it. The former `/underlevel/` page returns 404.

## Journey

```mermaid
flowchart LR
  A[ENTER / PLAY MIX] --> B[DRIFT: corridor]
  B --> C[Bone listener: bass]
  C --> D[Transmitter + floating eye: mids]
  D --> E[Quiet at 74–77s]
  E --> F[Gate opens at 78s]
  F --> G[Hall + moth: highs]
  G --> H[Afterimage / return]
  H --> B
  C -. click / tap / keyboard .-> I[Enemy acknowledgment + room response]
  D -. click / tap / keyboard .-> I
  G -. click / tap / keyboard .-> I
  I --> J[Short message + signal highlight]
  J --> K[Continue current route / manual position]
```

The dashed interaction is an overlay on the ongoing journey, not a navigation jump. Input never seeks the mix or changes camera mode. Movement keys still select EXPLORE; STILL freezes the camera. Enemies do not block tiles or require defeat. DRIFT/STILL actions acknowledge; EXPLORE actions attack. Three hits disperse an enemy for the current loop. A short attack cooldown prevents strobing. Seeking or starting a new loop restores encounters deterministically.

## Screen anatomy

- **Console frame** — An adaptive viewport sits between the listener and the instruments. Phones put the scene, story, commands and playback first. Three small stars show seal progress on the scene while the instrument panels sit below.
- **Dungeon viewport** — Dithered stone, checkerboard tiles and three transparent apparitions. Three stars beneath each figure show its remaining health. Shared perspective keeps offscreen targets out of the encounter controls.
- **Signal rail:** BASS / MID / HIGH / POWER stepped bars showing normalized analysis. Explicit cue-only / paused state when live samples are unavailable; no fake FFT.
- **Player card:** original pixel listener portrait, static HP 3/3, shared MP and current navigation mode. Headphones catch the confident tempo pulse; reduced motion keeps them still.
- **Target plate:** current encounter, its linked signal, portrait and segmented health bar in EXPLORE, and an accessible Provoke/Attack button mirroring touching the figure.
- **Mana plate:** starts at 35%; live mids (65%) and sustained intensity (35%) replenish it at up to 8% per second. EXPLORE's Cast static spends 60% to provoke visible figures and bend nearby light, without damage. It shares the 650 ms action cooldown. Pause and cue-only playback hold charge; explicit seek/new loop restores starting charge. Ordinary attacks cost no mana.
- **Message log:** one short acknowledgment, with polite assistive announcement only for deliberate interactions. No scrolling combat spam.
- **Map plate:** coarse authored floor plan and current position; no quest marker or inventory.
- **Transport:** real playback, seek, volume, exit and motion controls keep their existing semantics.
- **Narration window:** a reserved text area immediately below the viewport. 82 lines combine actual location, visible encounters, attacks/defeats/casts and sonic conditions with surreal thoughts, including the user's five exact lines. Lines hold 7–9 seconds with 6–10 second quiet gaps. The previous 14 lines cannot repeat, and history persists across route loops. Explicit seeks reset the seeded selector; pause holds the current message. No typing animation, blinking, forced screen-reader announcements or interaction requirement.

## Element → signal → feedback

| Element | Passive music response | Deliberate action | Feedback | Quiet / pause / reduced motion |
| --- | --- | --- | --- | --- |
| Walls and arches | Bass accents displace individual stones. Detected attacks travel along the aisle | Hold STILL to view the changes | Bevels move through light and shadow | Pausing freezes displacement. Reduced motion holds the stones at rest |
| Carvings and pipes | Mids fill the raised marks. Different frequency bands lift groups of pipes | None | Gold moves outward through each symbol | The pattern recedes in quiet passages |
| Vault and glass | Sustained energy raises the ceiling and brightens the panes | None | The room opens over several seconds | Reduced motion disables the lift. Native playback uses a slow cue-driven lift |
| Lanterns | Smoothed bass/sub shapes amplitude; confident estimated tempo adds smooth localized brightness pulses and warm/cool hue drift over eight beats | None | Visible light pools pulse once per estimated beat, or every two beats above 150 BPM; brightness modulation bounded to ±16% | Tempo modulation is zero when paused, low-confidence, cue-only, reduced-motion or motion amount zero |
| Bone listener | Bass changes a few coarse pose frames / body scale | Provoke in DRIFT / attack in EXPLORE | Flinch, one-line reply, brief local light response | Still silhouette; acknowledgment without shake |
| Floating eye | Midrange changes pupil / rune brightness | Provoke in DRIFT / attack in EXPLORE | Eye opens, glyph response and reply | Static pose, bounded color change |
| Moth | Highs lift motes and change wing pose. A confident tempo sets the wing cadence | Provoke in DRIFT / attack in EXPLORE | Wing response and dust motes | No automatic flutter in reduced motion |
| Transmitter / runes | Midrange and sustained intensity lift seams; confident tempo adds transmitter breathing and opposing rune accents | Enemy acknowledgment briefly boosts the local response | Observable correspondence between bar and object | Low static emission |
| Fog / palette | Slow intensity and spectral brightness change density and color weight | Acknowledgment decays back into the mix | Slow mood change, no full-screen flash | Cue-derived ambient state if analysis unavailable |
| Gate | Low-mid resonance is small; authored 78s cue controls opening | No mandatory action | Musical return makes architecture change | Safe occupancy handling remains active |
| Cadence | Confident estimated periodicity affects light-pool cadence and tiny discrete enemy poses | None | Lighting phase advances with elapsed media time and stays continuous as BPM estimates change. It restarts when analysis resets after seeking and follows the estimated period without tracking beat onsets. | Tempo modulation stops on pause and in reduced motion |
| HUD meters | Same calibrated float-dB band frame used by world mappings, updated imperatively at 12.5 Hz | Signal map disclosure explains each relationship | Stepped level marks, explicit data source | Zero/paused or labeled cue state |
| Mana | Live mids and sustained intensity accumulate charge | Cast static in EXPLORE at 60% charge | Creature response, STATIC message and localized stone/rune light | Holds charge; no fabricated fallback analysis |
| Seals | The gate cue stays independent | Provoke, strike or cast on each apparition once per passage | Three seals open the eye and brighten the hall | Contact works while paused. A seek or a new loop clears the seals. |
| Player portrait | Shared confident tempo pulse highlights headphones | Mode controls and casting update mode/MP | HP 3/3, live shared mana and explicit mode | No glint under reduced motion or zero motion |
| Bottom narration | Quiet/build events plus current bass, brightness and tempo select eligible lines; actual tile and encounters supply context | Attack, defeat and cast events enter the message queue | 82-line pool; last 14 excluded; readable holds and quiet gaps | Held during pause; no animation; loop history retained; explicit seek resets |

## Implementation and acceptance

Keep the mapping in one pure `SignalMapper` module. Encounter state is independent of Babylon and React; rendering consumes it. React HUD status remains at 2 Hz; meter segments and the beat indicator update imperatively at 12.5 Hz, while world transforms use refs. Float-dB power bands use separate display ranges and 50 ms attack / 160 ms release, preserving frequency differences instead of independently flattening each band against its own rolling average. Click picking and keyboard target buttons invoke the same callback. Pause, seek, repeat and exit clear stale transient reactions safely. Enemies are deterministic placed sprites, not random spawns.

Acceptance: three visible enemy types encountered hands-off; click and keyboard interaction produce identical acknowledgment; continued music/camera ownership; same signal changes its meter and mapped object; reduced-motion stationary behavior; no horizontal overflow on phone; static/native fallback still usable. Keep focus, hit areas and state labels legible.
