uniform float time, hit, age, spin, layer;
uniform vec3 bands;
uniform vec2 pull, anchor;
uniform int study;
varying vec3 surface;
varying vec2 coord;
varying float edge;

mat2 turn(float a) {
  float s=sin(a),c=cos(a);
  return mat2(c,s,-s,c);
}

void main(){
  float r = length(position.xy);
  vec2 xy = position.xy;
  float theta = atan(xy.y,xy.x);
  float low = bands.x, mid = bands.y;
  float outer = smoothstep(.14,1.,r);
  float t = time*.46;
  float z = position.z;
  float d = length(xy - anchor);
  float wave = sin(16.*d - age*11.) * exp(-5.*abs(d - age*.95));
  float tug = exp(-1.95*d*d);
  coord = turn(spin + mid*.06 + layer*.3) * xy;
  edge = uv.y;
  if(study==0){
    z += r*r*(.28 + .09*low)*sin(2.*theta + 5.4 + .36*sin(t));
    z += outer*(.115 + mid*.12)*sin(3.*theta + 2.68 + .65*sin(t*.69));
    z += outer*(.055 + bands.z*.08)*cos(5.*theta + .7 - t);
    xy += r*r*.057*vec2(sin(3.*theta+t),cos(2.*theta-t));
    z += (pull.y*.8 + pull.x*.5)*tug;
    xy += pull * (.08+.82*tug);
  } else if(study==1){
    float phase = layer*1.42+t;
    xy *= .86 + layer*.035;
    xy += (.095 + .07*low)*vec2(cos(phase),sin(phase));
    xy += pull*(.25+layer*.36);
    z += layer*(.182+.042*low + .08*pull.y);
    z += r*r*(.085+.075*mid)*sin(2.*theta+phase);
  } else {
    float petal = sin(9.*theta + sin(3.*theta) + t*.8);
    float stretch = .19 + .12*mid + pull.x*.25;
    xy *= 1. + outer*(petal*stretch-.125 + low*.08);
    z += outer * ((.31 + low*.17 + pull.y*.4)*cos(9.*theta+t*.8+sin(3.*theta))+.18*sin(3.*theta-t));
    xy += pull*tug*.4;
  }
  z += hit * wave * .19;
  vec4 view = modelViewMatrix * vec4(xy,z,1.);
  surface=view.xyz;
  gl_Position=projectionMatrix*view;
}
