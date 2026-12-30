import discPoster from '../experiences/disc-studies/poster.jpg';
import underlevelPoster from '../experiences/underlevel/assets/threshold.jpg';
import balancePoster from '../experiences/hanging-balance/assets/poster.svg';
import ensemblePoster from '../experiences/odd-ensemble/assets/poster.svg';
import rallyPoster from '../experiences/endless-rally/assets/poster.svg';
import audioPoster from '../experiences/audio-reference/poster.svg';
import processingPoster from '../experiences/audio-processing/poster.svg';
import spacePoster from '../experiences/audio-space/poster.svg';
import rhythmPoster from '../experiences/audio-rhythm/poster.svg';
import atmospherePoster from '../experiences/audio-atmosphere/poster.svg';
import memoryPoster from '../experiences/audio-memory/poster.svg';
import structurePoster from '../experiences/audio-structure/poster.svg';
// Static loader functions preserve named lazy chunks and allow retry on reopening.
export const experiences = [
  {id:'audio-structure',category:'audio-experiments',title:'Structural intervention',description:'Hold a brief repeat, rhythmic thinning or sparse fill. Release into the recording’s current position.',poster:structurePoster,
    load:()=>import(/* webpackChunkName: "audio-structure" */ '../experiences/audio-structure')},
  {id:'audio-memory',category:'audio-experiments',title:'Memory & fragments',description:'Capture a recent moment and hear it over what follows. Compare repetition with granular dissolution.',poster:memoryPoster,
    load:()=>import(/* webpackChunkName: "audio-memory" */ '../experiences/audio-memory')},
  {id:'audio-atmosphere',category:'audio-experiments',title:'Atmospheric layers',description:'Filtered air and a manually tuned held tone. Listen for a change of setting, then for lost detail.',poster:atmospherePoster,
    load:()=>import(/* webpackChunkName: "audio-atmosphere" */ '../experiences/audio-atmosphere')},
  {id:'audio-rhythm',category:'audio-experiments',title:'Additional rhythm',description:'A few quiet hats, a clap and an optional kick. Align by ear; listen for support and competition.',poster:rhythmPoster,
    load:()=>import(/* webpackChunkName: "audio-rhythm" */ '../experiences/audio-rhythm')},
  {id:'audio-space',category:'audio-experiments',title:'Space & echoes',description:'Filtered delay, compact reverb and a restrained stereo return. Listen for depth, then compare with Original.',poster:spacePoster,
    load:()=>import(/* webpackChunkName: "audio-space" */ '../experiences/audio-space')},
  {id:'audio-processing',category:'audio-experiments',title:'Tone & texture',description:'A small filter, soft saturation and slow movement. Compare the character with the original recording.',poster:processingPoster,
    load:()=>import(/* webpackChunkName: "audio-processing" */ '../experiences/audio-processing')},
  {id:'audio-reference',category:'audio-experiments',title:'Audio routing check',description:'Development reference for Original, a reversible processor and one quiet kit hit. Shared audio foundation, not a themed experiment.',poster:audioPoster,
    load:()=>import(/* webpackChunkName: "audio-reference" */ '../experiences/audio-reference')},
  {id:'disc-studies',category:'experiences',title:'Disc Studies',description:'Bend, split and twist a silver disc to slow the music, bring in echoes or sweep a filter. Play the loop or load your own audio.',poster:discPoster,
    load:()=>import(/* webpackChunkName: "disc-studies" */ '../experiences/disc-studies')},
  {id:'underlevel',title:'The Underlevel',description:'Three apparitions haunt a dungeon beneath ROOM. Follow the mix or find your own way through.',poster:underlevelPoster,
    load:()=>import(/* webpackChunkName: "underlevel" */ '../experiences/underlevel')},
  {id:'hanging-balance',category:'interactives',title:'Hanging Balance',description:'Five unlikely objects hang together. Listen to a mix, shift a weight, and let the rest follow.',poster:balancePoster,
    load:()=>import(/* webpackChunkName: "hanging-balance" */ '../experiences/hanging-balance')},
  {id:'endless-rally',category:'interactives',title:'Endless Rally',description:'Two imperfect paddles, one ball, and nowhere else to be.',poster:rallyPoster,
    load:()=>import(/* webpackChunkName: "endless-rally" */ '../experiences/endless-rally')},
  {id:'odd-ensemble',category:'interactives',title:'Odd Ensemble',description:'Three peculiar forms, listening together. Pull one out of shape. See who notices.',poster:ensemblePoster,
    load:()=>import(/* webpackChunkName: "odd-ensemble" */ '../experiences/odd-ensemble')},
];
