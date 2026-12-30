varying vec3 surface;
varying vec2 coord;
varying float edge;
uniform sampler2D artwork;
uniform vec3 bands;
uniform int study;
uniform float layer;

float stripe(float x, float pos, float width){
  float d = (x-pos)/width;
  return exp(-d*d);
}
float band(float r,float a,float b,float fw){
  return smoothstep(a-fw,a+fw,r)-smoothstep(b-fw,b+fw,r);
}
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
void main(){
  vec3 n=normalize(cross(dFdx(surface),dFdy(surface)));
  vec3 v=normalize(-surface);
  vec3 refl=reflect(-v,n);
  float r=length(coord);
  float dt=max(fwidth(r)*.52,.0002);
  vec2 rad=coord/r;
  float a=atan(rad.y,rad.x);
  // Broad studio flags and narrow strip lights on the polished substrate.
  float sky=dot(refl,vec3(.33,.76,-.31));
  float line=dot(refl,vec3(-.9,.33,.22));
  float light=.58+.29*sin(5.*sky+1.)+.19*sin(line*7.+.7);
  light+=.37*stripe(sky,.23,.19)+.25*stripe(sky,.62,.055);
  light-=.25*stripe(sky,-.29,.065)+.19*stripe(line,-.13,.105);
  light+=.32*stripe(line,-.6,.14)+.24*stripe(sky,-.49,.055);
  light+=.055*cos(10.*a+2.*line);
  float grind=hash(vec2(floor(r*2200.),1.));
  float grain=hash(gl_FragCoord.xy);
  float rings=.013*sin(r*1200.)+.012*sin(r*544.);
  vec3 metal=vec3(.955,.976,1.)*clamp(light,.08,1.17);
  // The grooves diffract narrow fans of the spectrum along the radius.
  float ray=sin(a*2. + .32 + .74*refl.x + .56*refl.y);
  float iridescence=(.14+.84*stripe(ray,0.,.46))*(.94+.33*bands.z);
  vec3 spectral=.5+.5*cos(5.8*ray+2.3*sky + 2.*r + vec3(.0,4.18,2.09));
  vec3 color=metal*(.96-.40*iridescence)+spectral*iridescence*.67;
  color+=.18*stripe(ray,.3,.095)+.12*stripe(ray,-.42,.13);
  color+=rings+.065*(grind-.5);
  color+=.08*band(r,.96,.979,dt);
  color-=.15*band(r,.982,.985,dt);
  if(study==1){
    color*=vec3(.84,.94,1.)*(.98+.06*layer);
    if(abs(layer)==1.) color=color*vec3(.105,.25,.98)+.07;
  }
  if(study==2)color=mix(color,metal,.44);
  vec4 ink=texture2D(artwork,coord*.5+.5);
  color=mix(color,ink.rgb*(.78+.38*light)+.032*light,ink.a);
  float alpha=1.;
  if(r<.305){
    color=mix(color,metal*.9+.08,band(r,.195,.298,dt));
    color-=.3*band(r,.289,.293,dt);
    color+=.14*band(r,.259,.285,dt);
    color-=.38*band(r,.25,.254,dt);
    color-=.15*band(r,.206,.239,dt);
    if(r<.202){
      color=metal*.65+.31;
      alpha=.48;
      color+=.13*band(r,.154,.183,dt);
    }
    color-=.45*band(r,.189,.199,dt);
    color-=.36*band(r,.135,.142,dt);
    color+=.26*band(r,.14,.147,dt);
  }
  if(r>.987||r<.135){
    color=metal*.97+.07;
    color-=.36*band(r,.987,.992,dt);
  }
  if(edge>.5){
    color=metal*.84+.05+.16*cos(edge*.25);
    alpha=1.;
  }
  color+=(grain-.5)*.055;
  gl_FragColor=vec4(color,alpha);
}
