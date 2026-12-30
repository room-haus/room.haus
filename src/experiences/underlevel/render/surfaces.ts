import {Scene, ShaderMaterial} from 'babylonjs';

export type Surface = 'wall' | 'paving' | 'iron';

const vertexSource = `
precision highp float;
attribute vec3 position, normal;
attribute vec4 color;
attribute vec2 uv;
uniform mat4 world, worldViewProjection;
uniform vec3 eye, tide;
uniform vec4 music;
varying vec3 P,N,L,T;
varying vec2 mark;
varying float strike;
void main(){
  vec3 local=position;
  float axis=color.b, weight=color.a;
  float d=length(eye.xz-uv);
  strike=tide.y*(1.-smoothstep(.0,1.7,abs(d-tide.x)));
  if(abs(axis)==3.){
    local.y-=weight*(.68*(1.-music.w)-.12*strike);
  } else if(axis==4.){
    // Apply the wrap to the centre, never split the corners of a mote.
    local.y+=.3+mod(tide.z*(.4+.17*sin(weight))+weight,3.);
    local.x+=.17*sin(tide.z+weight);
  } else if(axis>=5.){
    float level=axis==5.?music.z:axis==6.?music.y:axis==7.?music.w:music.x;
    local.y+=weight*(level+strike*.18);
  } else if(axis!=0.){
    float push=sign(axis)*weight*(music.x*.225+strike*.105);
    if(abs(axis)==1.) local.x+=push;
    else local.z+=push;
  }
  P=(world*vec4(local,1.)).xyz;
  L=position; T=normal; N=normalize(mat3(world)*normal); mark=color.rg;
  gl_Position=worldViewProjection*vec4(local,1.);
  if(axis==4. && (music.z<.04 || d<.72)) gl_Position=vec4(0.,0.,2.,1.);
}`;

const fragmentSource = `
precision highp float;
varying vec3 P,N,L,T;
varying vec2 mark;
varying float strike;
uniform vec3 tide;
uniform vec4 music;
uniform vec3 eye, relic, hall;
uniform vec4 lamps[12];
uniform vec4 response, air, echo;
uniform vec2 screen, tempo;
uniform float seals;

// Two-ink engraving. The coarse screen is fixed in object coordinates,
// including when a stone slides. Fade to finer dots at grazing angles.
float stipple(vec2 p, float value) {
  vec2 cell=fract(p)-.5;
  float rank=abs(cell.x)+abs(cell.y);
  return smoothstep(rank-.045,rank+.045,value);
}
float engrave(vec2 uv, float value, float distanceToEye) {
  vec2 p=mat2(.894,.447,-.447,.894)*uv;
  float grazing=abs(dot(N,normalize(eye-P)));
  float pixels=screen.y*.87*grazing/distanceToEye;
  float detail=smoothstep(88.,215.,pixels);
  float dots=stipple(p*43.,value);
  float fine=stipple(gl_FragCoord.xy*mat2(.375,.125,-.125,.375),value);
  return mix(mix(smoothstep(.05,.95,value),fine,.41+.48*smoothstep(6.,75.,pixels)),dots,detail);
}

// A circular intaglio on the far wall. Its lids open only after the
// listener has made contact with all three apparitions in this passage.
float oculus(vec2 p) {
  float r=length(p);
  float angle=atan(p.y,p.x+.0001);
  float ring=abs(fract(r*5.)-.5);
  float star=step(.4,cos(32.*angle))*step(.53,r)*(1.-step(.93,r));
  float etching=max(star,step(.42,ring)*step(.51,r));
  float lid=max(0.,1.-p.x*p.x*2.1)*mix(.05,.335,step(2.5,seals));
  if(abs(p.y)<lid && abs(p.x)<.7) {
    etching=r<.14?0.:r<.3?.42+.35*cos(angle*32.):1.;
    if(length(p-vec2(.11,.08))<.062) etching=1.;
    if(seals<2.5) etching=1.;
  }
  return etching;
}
void main(){
  vec3 axis=abs(T);
  vec2 uv=axis.y>max(axis.x,axis.z)?L.xz: (axis.x>axis.z?vec2(L.z,-L.y):vec2(L.x,-L.y));
  float viewDist=length(eye-P);
  float light=.17+.12*N.y+.54/(1.+viewDist*viewDist*.14)+music.w*.24;
  float warmth=0.;
  for(int i=0;i<12;i++){
    vec3 ray=lamps[i].xyz-P;
    float d2=dot(ray,ray);
    float incidence=max(dot(N,ray*inversesqrt(max(.01,d2))),0.);
    warmth+=lamps[i].w*(.15+.65*incidence)/(1.+d2*1.45);
  }
  warmth*=(.48+response.x*.12+music.x*.30)*(1.+tempo.x*.16);
  light+=warmth;
  if(P.y<.4){
    light*=.74+.26*smoothstep(0.,.4,P.y);
  }
  vec3 rx=relic-P, hx=hall-P;
  light+=(.5+response.w*1.65)/(1.+dot(rx,rx)*.34);
  light+=(.32+air.y*2.2)/(1.+dot(hx,hx)*.048);
  vec3 fromEnemy=P-echo.xyz;
  float echoPool=echo.w*max(0.,1.-dot(fromEnemy,fromEnemy)/14.);
  light+=1.15*echoPool;
  // The last seal spills light out from the dial.
  light+=step(2.5,seals)*2./(1.+dot(hx,hx)*.07);
  float facet=1.+.11*N.x-.045*N.z;
  float tone=mark.x*(light*.73*facet+strike*.38);
  float wave=tide.y*(1.-smoothstep(.0,1.42,abs(length(P.xz-eye.xz)-tide.x)));
  if(P.y<.02 && N.y>.9){
    vec2 slab=P.xz*1.25;
    vec2 edge=abs(fract(slab)-.5);
    float mortar=max(edge.x,edge.y);
    float check=mod(floor(slab.x)+floor(slab.y),2.);
    tone*=mix(.36,1.71,check);
    tone+=.12*step(.445,mortar);
    tone*=1.-.77*step(.485,mortar);
    tone+=wave*.25;
  }
  vec2 screenUV=gl_FragCoord.xy/screen;
  tone*=1.-.44*dot(screenUV-.5,screenUV-.5);
  vec3 dark=vec3(.019,.03,.102);
  vec3 cobalt=mix(vec3(.098,.24,.74),vec3(.39,.174,.79),clamp(air.x+tempo.y*.12,0.,1.));
  vec3 paper=vec3(.99,.945,.83);
  vec3 ink=mix(dark,cobalt,smoothstep(.03,.76,tone));
  ink=mix(ink,vec3(.57,.68,1.),smoothstep(.52,1.03,tone));
  ink=mix(ink,paper,smoothstep(1.02,1.6,tone));
  vec3 mist=mix(cobalt,vec3(.83,.79,1.),.10+music.w*.19);
  float fog=1.-exp(-max(0.,viewDist-3.)*(.016+air.z*.025));
  vec3 flame=vec3(1.,.81,.46);
  #ifdef STONE
    float value=clamp((tone-.20)*1.24,0.,1.);
    // Uneven horizontal cuts in the stone interrupt the regular pattern.
    vec2 groove=floor(uv*vec2(9.,94.));
    float cut=fract(dot(groove,vec2(.237,.614))+fract(groove.y*.307)*groove.x);
    value+=(1.-smoothstep(2.,6.,viewDist)) * (step(.972,cut)-step(cut,.022))*.16;
    // The bevel catches a hard line even where the face falls into black.
    if(max(axis.x,max(axis.y,axis.z))<.94) value+=.09+.19*N.y;
    vec3 shadow=mix(dark,cobalt,.025+.13*music.w);
    ink=mix(shadow,paper,engrave(uv,value,viewDist));
  #elif defined(PAVING)
    vec3 tile=mix(dark,mix(paper,cobalt,.42),engrave(uv,clamp(tone-.06,0.,1.),viewDist));
    ink=mix(ink,tile,.66);
  #endif
  if(mark.y>7.5){
    ink=mix(vec3(.28,.31,.66),flame,smoothstep(.09,.59,music.w+music.x*.37+wave));
  } else if(mark.y>6.5){
    ink=mix(cobalt,flame,clamp(music.z+wave,0.,1.));
  } else if(mark.y>5.5){
    ink=mix(cobalt*.36,flame,clamp(.075+music.z*.91+wave,0.,1.));
  } else if(mark.y>4.5){
    float height=abs(P.y-1.71)*1.95;
    float charge=smoothstep(height-.3,height+.14,music.y*1.55+wave);
    ink=mix(vec3(.32,.43,.84),flame,charge);
    ink+=paper*wave*.29;
  } else if(mark.y>3.5){
    // Leaded glass on the outer walls. Tiles are four metres apart.
    vec2 pane=vec2(mod(uv.x+2.,4.)-2.,P.y-4.);
    float lattice=abs(fract((pane.y+pane.x*1.8)*1.5)-.5);
    float lead=abs(fract((pane.y-pane.x*1.8)*1.5)-.5);
    float glass=step(.06,min(lattice,lead))*step(.04,abs(pane.x));
    float daylight=smoothstep(pane.y-.51,pane.y+.5,-1.9+music.w*6.+music.y);
    ink=mix(dark,mix(cobalt,paper,.23+.53*daylight+.2*music.z),glass);
  } else if(mark.y>2.5){
    ink=mix(dark,mix(paper,flame,step(2.5,seals)),oculus((P.xy-hall.xy)/2.2));
  } else if(mark.y>1.5){
    ink=mix(cobalt,flame,clamp(.42+.72*response.w+.22*echoPool-tempo.x*.14,0.,1.));
  } else if(mark.y>.5){
    ink=mix(flame,paper,.35+response.x*.6);
  }
  ink=mix(ink,mist,fog*(mark.y>2.5?.54:1.));
  gl_FragColor=vec4(ink,1.);
}`;

export function surface(scene: Scene, kind: Surface) {
  const mat = new ShaderMaterial(
    kind,
    scene,
    {vertexSource, fragmentSource},
    {
      defines: kind === 'wall' ? ['#define STONE'] : kind === 'paving' ? ['#define PAVING'] : [],
      attributes: ['position', 'normal', 'color', 'uv'],
      uniforms: [
        'world',
        'worldViewProjection',
        'eye',
        'lamps',
        'relic',
        'hall',
        'response',
        'air',
        'echo',
        'tide',
        'music',
        'screen',
        'tempo',
        'seals',
      ],
    },
  );
  mat.backFaceCulling = false;
  return mat;
}
