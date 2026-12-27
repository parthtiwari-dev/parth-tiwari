// The painter: textured quads in one flat world, a backdrop shader (painted plate, moving wet road, tunnel) and one final grade.
// World units are painting pixels, y down. Textures are premultiplied. Nothing here knows the story.
const HEAD = `#version 300 es
precision highp float;
uniform sampler2D uNoise;
float sq(float v){ return v*v; }
vec4 noise(vec2 p){ return texture(uNoise, p); }
`;
const QUAD_VS = `#version 300 es
in vec2 aQ; uniform vec3 uX, uY, uZ; uniform vec4 uView; out vec2 vQ, vW;
void main(){ vQ=aQ; vec3 q=vec3(aQ,1.); float w=dot(uZ,q); vW=vec2(dot(uX,q),dot(uY,q))/w; vec2 s=(vW-uView.xy)/uView.zw; gl_Position=vec4(vec2(s.x*2.-1.,1.-s.y*2.)*w,0.,w); }`;
const QUAD_FS =
  HEAD +
  `
uniform sampler2D uT; uniform vec4 uUV, uFx, uSway, uFade, uBox; uniform vec3 uHaze, uTint;
in vec2 vQ, vW; out vec4 o;
void main(){
  if (vW.x<uBox.x||vW.y<uBox.y||vW.x>uBox.z||vW.y>uBox.w) discard;
  vec2 q=vQ;
  if (uSway.x+uSway.y>0.){ vec2 n=noise(q*uSway.z*vec2(1.,.8)+uSway.w*vec2(1.,.7)).rg+noise(q*uSway.z*2.3-uSway.w*vec2(.6,1.1)).gb*.5-.75; q+=n*uSway.xy*(1.-q.y*.85); }
  if (uFade.z>0.) q.x+=uFade.z*(noise(vec2(vW.x*.0007,vW.y*.0052+uFade.w)).r-.5)*(.25+vQ.y*0.+.75);
  vec4 c=texture(uT,uUV.xy+q*uUV.zw,uFx.z);
  c.rgb*=uTint; c.rgb=mix(c.rgb,uHaze*c.a,uFx.y);
  c*=uFx.x*mix(uFade.x,uFade.y,vQ.y); c.a*=1.-uFx.w; o=c;
}`;
const FULL_VS = `#version 300 es
uniform vec4 uView; out vec2 vS, vW; void main(){ vec2 p=vec2(float((gl_VertexID&1)<<2)-1.,float((gl_VertexID&2)<<1)-1.); vS=p*.5+.5; vW=uView.xy+vec2(vS.x,1.-vS.y)*uView.zw; gl_Position=vec4(p,0.,1.); }`;
// uGeo: vanishing point x, horizon y, focal length px, camera height m. uGo: distance m, speed 0..1, zoom, exposure.
// uTun: exit distance m (<=0 none), half width m, ceiling height above eye m, glow. uRoad: half width m, lane line x m, dash alpha, streak amount.
const BACK_FS =
  HEAD +
  `
uniform sampler2D uT; uniform vec2 uSize; uniform vec4 uGeo, uGo, uTun, uRoad, uLife; uniform float uVerge; uniform vec3 uAt; in vec2 vS, vW; out vec4 o;
vec2 at(vec2 q){ return (q-uAt.xy)*uAt.z/uSize; }
const vec3 LAMP=vec3(1.,.70,.34);
vec3 surf(float x,float y,float z,float day){              // inside of the underpass, metres; y down from the eye
  float top=step(y,-uTun.z+.02), n=noise(vec2(z*.021+x*.03,y*.11+x*.09)).r, m=noise(vec2(z*.11,y*.43+x*.31)).g;
  vec3 c=mix(vec3(.085,.105,.150),vec3(.17,.19,.235),n*.75+m*.3);
  float joint=smoothstep(.05,.0,abs(fract(z/4.)-.5)*4.-.02); c*=1.-.45*joint;
  c=mix(c,vec3(.075,.085,.12),top*.7);
  float band=(1.-top)*smoothstep(.62,.66,y/uGeo.w)*smoothstep(1.02,.98,y/uGeo.w), stripe=step(.5,fract(z/3.));
  c=mix(c,mix(vec3(.05,.05,.06),vec3(.62,.44,.08),stripe),band*.75);
  float k=z/8., f=fract(k)-.5, ly=-uTun.z*.80;
  float pool=exp(-sq(f*8./2.6))*exp(-sq((y-ly)/3.1)); c+=LAMP*pool*.62*(.7+.5*n);
  float tube=smoothstep(1.35,1.15,abs(f*8.))*smoothstep(.13,.09,abs(y-ly))*(1.-top); c=mix(c,vec3(1.,.90,.66)*1.7,tube);
  float air=smoothstep(2.6,1.2,abs(f*8.))*smoothstep(.8,.0,abs(y-ly)); c+=LAMP*air*.16*(1.-tube);
  c+=vec3(.50,.68,.95)*day*(.35+.65*n);
  return c;
}
vec2 hit(vec2 r){ float a=(r.x>0.?uTun.y:-uTun.y)/(abs(r.x)<1e-4?1e-4:r.x), b=(r.y>0.?uGeo.w:-uTun.z)/(abs(r.y)<1e-4?1e-4:r.y); return a<b?vec2(a,0.):vec2(b,1.); }
void main(){
  vec2 c0=uGeo.xy, p=c0+(vW-c0)/uGo.z; vec2 r=(vW-c0)/uGeo.z; float inside=0.; vec3 c;
  float roadK=smoothstep(uGeo.y+4.,uGeo.y+60.,vW.y), z=uGeo.w*uGeo.z/max(vW.y-uGeo.y,1.), x=r.x*z;
  float on=roadK*smoothstep(uRoad.x*1.35,uRoad.x*.9,abs(x));
  float a1=noise(vec2(x*.55+.2,(z+uGo.x)*.012)).r, a2=noise(vec2(x*1.7+.6,(z+uGo.x)*.034)).g, a3=noise(vec2(x*.21,(z+uGo.x)*.10)).b;
  float flow=(a1*.45+a2*.35+a3*.2-.5);
  vec2 q=p; q.x+=flow*on*uRoad.w*34.; q.y+=(a2-.5)*on*uRoad.w*10.;
  if (uLife.x>0.&&vW.y<uLife.y){                                 // painted leaves and blossom stir; sky and walls do not
    vec3 k=texture(uT,at(q),1.).rgb; float leaf=max(smoothstep(.05,.16,k.g-k.b)*smoothstep(-.10,.03,k.g-k.r),smoothstep(.10,.22,min(k.r-k.g,k.b-k.g)+.02));
    vec2 n=noise(q*.0011+uLife.z*vec2(.031,.023)).rg+noise(q*.0031-uLife.z*vec2(.05,.04)).gb*.5-.75; q+=n*uLife.x*leaf*vec2(2.6,1.7)*smoothstep(uLife.y,uLife.y-160.,vW.y);
  }
  if (uLife.w>0.&&vW.y>uLife.w){ float k=smoothstep(uLife.w,uLife.w+120.,vW.y); q.x+=(noise(vec2(q.x*.0009,q.y*.0062-uLife.z*.07)).r-.5)*10.*k; }   // wet road only: w is where the road starts
  c=texture(uT,at(q),-.4).rgb;
  float lit=dot(c,vec3(.3,.59,.11));
  c*=1.+on*uRoad.w*flow*2.1*mix(.7,1.3,lit);
  if (uRoad.z>0.&&vW.y>uGeo.y+3.){                              // lane marks, rushing under us
    float dz=fract((z+uGo.x)/9.), w=.075+fwidth(x)*.6, l=0.;
    for(int i=0;i<2;i++){ float lx=i==0?uRoad.y:-uRoad.y; l=max(l,smoothstep(w,w*.55,abs(x-lx))); }
    float d=smoothstep(.0,.03,dz)*smoothstep(.36,.33,dz), wear=.72+.5*(a3-.5);
    c=mix(c,mix(vec3(.93,.93,.90),vec3(1.,.93,.78),lit),l*d*wear*uRoad.z*smoothstep(uGeo.y+3.,uGeo.y+24.,vW.y));
  }
  if (uVerge>0.&&vW.y>uGeo.y+2.){                                // kerb and grass either side, so the trees stand on something
    float ax=abs(x), W=z+uGo.x, far=smoothstep(120.,42.,z), aa=fwidth(x)*1.2, e=smoothstep(uVerge-aa,uVerge+aa,ax);
    float g1=noise(vec2(x*.16+.3,W*.05)).r, g2=noise(vec2(x*.9,W*.31)).g, g3=noise(vec2(x*2.6,W*1.1)).a;
    vec3 g=mix(vec3(.13,.23,.06),vec3(.40,.52,.14),g2*.75+g3*.35); g=mix(g,vec3(.98,.88,.42),smoothstep(.56,.80,g1)*.62*(.6+.6*g3));
    g=mix(g,vec3(.96,.56,.72),smoothstep(.70,.80,noise(vec2(x*3.1+.5,W*1.7)).a)*.75*smoothstep(.35,.6,noise(vec2(x*.05,W*.02+.4)).b));
    float ke=smoothstep(uVerge+.34+aa,uVerge+.34-aa,ax), bl=smoothstep(.47,.53,abs(fract(W/2.4)-.5)*2.); vec3 kerb=mix(vec3(.13,.14,.17),vec3(.93,.91,.85),bl)*(.8+.35*g2);
    g=mix(g,kerb,ke); g*=mix(1.,.55,smoothstep(uVerge+.34,uVerge+.42,ax)*smoothstep(uVerge+.95,uVerge+.42,ax));
    c=mix(c,mix(vec3(.70,.84,.80),g,.35+.65*far),e*smoothstep(130.,70.,z));
  }
  c*=uGo.w;
  if (uTun.x>0.){
    vec2 h=hit(r); if (h.x<uTun.x){
      vec3 P=vec3(r*h.x,h.x); float day=exp(-(uTun.x-P.z)/7.)*1.15+exp(-(uTun.x-P.z)/26.)*.20;
      if (r.y>0.&&h.y>.5){                                       // wet floor: a dim mirror of the lamps, broken by the flow
        vec2 rr=vec2(r.x+flow*.05,-r.y*(1.+(a2-.5)*.5)); float dist=1e3; float wx=((rr.x>0.?uTun.y:-uTun.y)-P.x)/(abs(rr.x)<1e-4?1e-4:rr.x), wy=(-uTun.z-uGeo.w)/rr.y;
        float s=min(wx,wy); vec3 H=vec3(P.x+rr.x*s,uGeo.w+rr.y*s,P.z+s);
        vec3 m=H.z<uTun.x?surf(H.x,H.y,H.z+uGo.x,exp(-(uTun.x-H.z)/9.)):vec3(.75,.88,1.)*1.6;
        c=vec3(.028,.034,.050)+m*(.40+.5*a2)*(.65+.6*flow)+vec3(.45,.62,.9)*day*.35;
        float dz=fract((z+uGo.x)/9.), l=0.; for(int i=0;i<2;i++){ float lx=i==0?uRoad.y:-uRoad.y; l=max(l,smoothstep(.11+fwidth(x)*.6,.06,abs(x-lx))); }
        c=mix(c,vec3(.80,.72,.55),l*smoothstep(.0,.03,dz)*smoothstep(.36,.33,dz)*.55);
      } else c=surf(P.x,P.y,P.z+uGo.x,day);
      c*=mix(1.,.80,smoothstep(26.,90.,h.x));
      float edge=smoothstep(3.,0.,uTun.x-h.x); c+=vec3(.9,.95,1.)*edge*.5;
      inside=1.;
    }
    vec2 g=r*uTun.x; float gd=length(max(abs(g)-vec2(uTun.y,uGeo.w)*.9,0.))/max(uTun.x*.16,1.2); c+=vec3(.82,.92,1.)*exp(-gd*gd*1.6)*uTun.w*inside;
  }
  o=vec4(c,1.);
}`;
// uA: exposure, freeze 0..1, vignette, grain. uB: zoom blur, vp x, vp y (0..1, y up), white flash. uW: wave centre x,y (0..1,y up), radius, strength. uC: glow, desaturate, black fade, letterbox
const FINAL_FS =
  HEAD +
  `
uniform sampler2D uS; uniform vec4 uA, uB, uW, uC, uM; uniform vec2 uPx; in vec2 vS; out vec4 o;
void main(){
  vec2 u=vS; float asp=uPx.y/uPx.x;
  vec2 dw=(u-uW.xy)*vec2(asp,1.); float dl=length(dw), ring=0.;
  if (uW.w>0.){ float n=noise(dw*.35+.2).b-.5; ring=dl-uW.z+n*.16; float push=exp(-sq(ring/.055))*uW.w; u-=normalize(dw+1e-5)*push*.012; }
  vec3 c;
  if (uB.x>.001){ vec2 d=(uB.yz-u); float k=smoothstep(.12,.80,length(d*vec2(asp,1.)))*uB.x*mix(.06,1.,smoothstep(.80,1.30,length((u-uM.xy)/uM.zw))), j=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)*.16; c=vec3(0.); for(int i=0;i<7;i++) c+=texture(uS,u+d*k*(float(i)/7.+j-.08)).rgb; c/=7.; }
  else c=texture(uS,u).rgb;
  vec3 g=(textureLod(uS,u+uPx*6.,4.).rgb+textureLod(uS,u-uPx*6.,4.).rgb+textureLod(uS,u+uPx*vec2(9.,-9.),5.).rgb+textureLod(uS,u-uPx*vec2(9.,-9.),5.).rgb)*.25;
  c+=max(g-.58,0.)*uC.x*vec3(1.,.96,.88);
  c*=uA.x;
  float l=dot(c,vec3(.3,.59,.11));
  if (uA.y>0.){
    float red=smoothstep(.16,.42,c.r-max(c.g,c.b)*1.05)*smoothstep(.0,.10,c.r-c.g*1.25);
    float f=uA.y; if (uW.w>0.) f*=smoothstep(-.05,.12,ring);
    float led=smoothstep(.40,.58,c.g-max(c.r,c.b));
    vec3 cool=(l+(c-l)*.34)*vec3(.78,.93,1.17)*.93; cool=mix(cool,cool*cool*(3.-2.*cool),.35);
    c=mix(c,mix(cool,c*vec3(1.16,.97,.95),max(red,led)),f);
  }
  if (uW.w>0.){ float s=(exp(-sq(ring/.045))*.55+(ring<0.?exp(ring/.22)*.22:0.))*uW.w; c+=(c*.7+.12)*vec3(1.,.76,.42)*s; }
  c=mix(c,vec3(l),uC.y);
  vec2 v=(vS-.5)*vec2(1.05,1.); c*=1.-uA.z*smoothstep(.18,.80,dot(v,v)*1.9);
  c=mix(c,vec3(1.,.985,.955),uB.w); c*=1.-uC.z;
  float bar=step(abs(vS.y-.5),.5-uC.w); c*=bar;
  c+=(fract(sin(dot(gl_FragCoord.xy+fract(uA.w)*97.,vec2(12.9898,78.233)))*43758.5453)-.5)*.018*bar;
  o=vec4(c,1.);
}`;

// Two finished pictures, one handover. k: which, p: progress 0..1, c: a point on screen (y up)
const MIX_FS =
  HEAD +
  `
uniform sampler2D uS, uB2; uniform vec4 uK, uC; in vec2 vS; out vec4 o;
vec3 A(vec2 u){ return texture(uS,u).rgb; } vec3 B(vec2 u){ return texture(uB2,u).rgb; }
void main(){
  vec2 u=vS; float k=uK.x, p=uK.y, asp=uK.z, t=uK.w; vec3 c;
  if (k<1.5){                                                   // through a puddle: we sink towards it, one ripple opens, and the next street is simply there
    float grow=smoothstep(.04,1.,p); vec2 d=(u-uC.xy)*vec2(asp,1.); float n=noise(vec2(atan(d.y,d.x)*.16,.3)).r-.5, l=length(d*vec2(1.,mix(1.9,1.,grow))), r=mix(uC.z*.2,2.3,grow*grow), e=l-r*(1.+n*.12*(1.-grow));
    float w=(1.-smoothstep(.45,1.,p)); vec2 dir=d/(length(d)+.001); vec2 b=u+dir/vec2(asp,1.)*sin(length(d)*34.-t*7.)*.011*w+vec2(sin(u.y*46.+t*4.),0.)*.004*w; vec2 a=uC.xy+(u-uC.xy)/(1.+.55*grow);
    a+=dir/vec2(asp,1.)*.020*exp(-sq((e-.05)/.05)); c=mix(B(b)*mix(.90,1.,1.-w),A(a),max(smoothstep(-.05,.03,e),1.-smoothstep(.02,.20,p))); c+=vec3(1.,.95,.84)*exp(-sq(e/.020))*.22*(1.-grow);
  } else if (k<3.5){                                            // something passes close and wipes the picture. uC: from x, slant, softness, direction
    float x=(u.x-.5)*uC.w+.5+(u.y-.5)*uC.y, m=smoothstep(-uC.z,uC.z,mix(-.3,1.3,p)-x); c=mix(A(u),B(u),m);
  } else if (k<4.5){                                            // a page turns
    float f=mix(1.35,-.35,p), x=u.x+(u.y-.5)*.22, r=.17, d=x-f; c=d>0.?B(u)*mix(.45,1.,smoothstep(0.,.22,d)):A(u);
    if (d<=0.&&d>-r){ float h=-d/r, s=sqrt(max(0.,1.-sq(1.-h))); vec3 paper=mix(vec3(.93,.72,.38),vec3(.99,.93,.80),p); paper*=.62+.42*s+.05*(noise(u*vec2(5.,1.2)).g-.5); c=paper; } else if (d<=-r) c*=mix(.62,1.,smoothstep(-r,-r-.12,d));
  } else if (k<5.5){                                            // a blink
    float o1=p<.42?1.-smoothstep(0.,.36,p):smoothstep(.55,1.,p), h=o1*.78*(1.-1.1*sq(u.x-.5)); vec2 s=u+vec2(.012*sin(t*90.),.010*cos(t*71.))*(p<.42?1.-p*2.:0.); c=(p<.48?A(s):B(u))*smoothstep(h+.02,h-.03,abs(u.y-.5));
  } else if (k<6.5){                                            // down into the coffee, up on the other side
    float b=.55, m=p*p*(3.-2.*p), pos=(1.-u.y)+m*(1.+b), wv=.018*sin(u.x*17.+t*3.)+.010*sin(u.x*41.-t*5.);
    if (pos<1.+wv) c=A(vec2(u.x,1.-pos)); else if (pos>1.+b+wv*.6) c=B(vec2(u.x,1.-(pos-1.-b))); else { float y=(pos-1.)/b; vec3 foam=vec3(.93,.72,.47)+(noise(vec2(u.x*3.,pos*3.)).r-.5)*.24, cof=mix(vec3(.38,.19,.08),vec3(.20,.09,.035),y); c=mix(foam,cof,smoothstep(.10,.34,y+.10*noise(vec2(u.x*2.+t*.1,1.)).g)); float bub=noise(vec2(u.x*9.,pos*9.-t*.5)).b; c+=smoothstep(.78,.86,bub)*.16; }
  } else if (k<7.5){                                            // the visor: down over the picture, up from the next one
    float o1=p<.5?smoothstep(.0,.46,p):1.-smoothstep(.54,1.,p), y=mix(1.25,-.35,o1)+.34*sq(u.x-.5), m=smoothstep(-.012,.012,u.y-y); c=mix(p<.5?A(u):B(u),vec3(.012,.014,.022),m); c+=vec3(.55,.65,.8)*exp(-sq((u.y-y-.012)/.010))*.30*(1.-abs(p*2.-1.)*.2);
  } else if (k<8.5){                                            // only the red light is left
    vec2 d=(u-uC.xy)*vec2(asp,1.); float l=length(d), r=mix(.0,1.5,p*p), g=dot(A(u),vec3(.3,.59,.11)); c=mix(A(u),vec3(g*.55),smoothstep(0.,.4,p)); c+=vec3(1.,.07,.03)*exp(-sq(l/(.02+.55*p)))*(.4+1.4*p)*(1.-smoothstep(.7,1.,p)); c=mix(c,B(u),smoothstep(r,r-.35,l)*smoothstep(.25,.75,p));
  } else if (k<9.5){                                            // lights swim into lights
    float n=noise(u*vec2(asp,1.)*.16+.1).r; c=mix(A(u),B(u),smoothstep(n-.40,n+.40,mix(-.4,1.4,p)));
  } else { float m=smoothstep(-.22,.22,mix(-.25,1.25,p)-(1.-u.y)-.10*(noise(vec2(u.x*1.4,.2)).r-.5)); c=mix(A(u+vec2(0.,-.10*p)),B(u+vec2(0.,.10*(1.-p))),m); }
  o=vec4(c,1.);
}`;

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, v) => {
  const k = clamp((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};
export function square([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  // the unit square onto four corners
  const dx1 = x1 - x2,
    dx2 = x3 - x2,
    sx = x0 - x1 + x2 - x3,
    dy1 = y1 - y2,
    dy2 = y3 - y2,
    sy = y0 - y1 + y2 - y3,
    d = dx1 * dy2 - dx2 * dy1,
    g = (sx * dy2 - dx2 * sy) / d,
    h = (dx1 * sy - sx * dy1) / d;
  return [
    [x1 - x0 + g * x1, x3 - x0 + h * x3, x0],
    [y1 - y0 + g * y1, y3 - y0 + h * y3, y0],
    [g, h, 1],
  ];
}
export const through = (m, u, v) => {
  const w = m[2][0] * u + m[2][1] * v + 1;
  return [(m[0][0] * u + m[0][1] * v + m[0][2]) / w, (m[1][0] * u + m[1][1] * v + m[1][2]) / w];
};
export function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

function noisePixels() {
  // smooth tiling noise, four independent fields
  const n = 256,
    out = new Uint8Array(n * n * 4),
    r = rng(7),
    sizes = [32, 32, 16, 64];
  for (let c = 0; c < 4; c++) {
    const m = sizes[c],
      g = Float32Array.from({ length: m * m }, () => r()),
      k = n / m;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const X = x / k,
          Y = y / k,
          i = X | 0,
          j = Y | 0;
        let u = X - i,
          v = Y - j;
        u = u * u * (3 - 2 * u);
        v = v * v * (3 - 2 * v);
        const at = (a, b) => g[(b % m) * m + (a % m)];
        out[(y * n + x) * 4 + c] =
          255 *
          ((at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v);
      }
  }
  return out;
}

export function createPainter(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  });
  if (!gl) throw new Error('WebGL2 is not available');
  const T = {},
    stats = { draws: 0, w: 0, h: 0, quality: 1 };
  let quality = 1,
    css = [2, 2, 1],
    scene = null,
    view = { x: 0, y: 0, w: 1, h: 1 };

  const program = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost())
        throw new Error('Shader: ' + gl.getShaderInfoLog(s));
    }
    gl.bindAttribLocation(p, 0, 'aQ');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
      throw new Error('Link: ' + gl.getProgramInfoLog(p));
    const u = {};
    gl.useProgram(p);
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) {
      const name = gl.getActiveUniform(p, i).name;
      u[name] = gl.getUniformLocation(p, name);
    }
    if (u.uNoise) gl.uniform1i(u.uNoise, 1);
    if (u.uT) gl.uniform1i(u.uT, 0);
    if (u.uS) gl.uniform1i(u.uS, 0);
    return { p, u };
  };
  const quad = program(QUAD_VS, QUAD_FS),
    back = program(FULL_VS, BACK_FS),
    final = program(FULL_VS, FINAL_FS),
    mixer = program(FULL_VS, MIX_FS);
  gl.useProgram(mixer.p);
  gl.uniform1i(mixer.u.uB2, 2);
  let dest = null;
  const held = {};
  function pane(name) {
    let h = held[name];
    if (h && h.w === scene.w && h.h === scene.h) return h;
    if (h) {
      gl.deleteTexture(h.t);
      gl.deleteFramebuffer(h.f);
    }
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, scene.w, scene.h);
    for (const [q, v] of [
      [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT],
      [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, q, v);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return (held[name] = { t, f, w: scene.w, h: scene.h });
  }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const empty = gl.createVertexArray();
  gl.disable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  gl.activeTexture(gl.TEXTURE1);
  const nt = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, nt);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noisePixels());
  for (const [k, v] of [
    [gl.TEXTURE_WRAP_S, gl.REPEAT],
    [gl.TEXTURE_WRAP_T, gl.REPEAT],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.activeTexture(gl.TEXTURE0);

  function upload(name, src, { wrap = gl.CLAMP_TO_EDGE } = {}) {
    const t = T[name]?.t || gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    T[name] = { t, w: src.naturalWidth || src.width, h: src.naturalHeight || src.height };
  }

  function resize(w, h, dpr) {
    css = [w, h, dpr];
    const k = Math.min(dpr, Math.sqrt(2.6e6 / (w * h))) * quality,
      cw = Math.max(2, Math.round(w * k)),
      ch = Math.max(2, Math.round(h * k));
    if (canvas.width !== cw) canvas.width = cw;
    if (canvas.height !== ch) canvas.height = ch;
    if (scene && scene.w === cw && scene.h === ch) return;
    if (scene) {
      gl.deleteTexture(scene.t);
      gl.deleteFramebuffer(scene.f);
    }
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    const lv = Math.min(7, Math.floor(Math.log2(Math.max(cw, ch))) + 1);
    gl.texStorage2D(gl.TEXTURE_2D, lv, gl.RGBA8, cw, ch);
    for (const [q, v] of [
      [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT],
      [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, q, v);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    scene = { t, f, w: cw, h: ch };
    stats.w = cw;
    stats.h = ch;
    stats.quality = quality;
  }

  const WHOLE = [0, 0, 1],
    ONE = [1, 1, 1],
    FADE = [1, 1, 0, 0],
    NOSWAY = [0, 0, 0, 0],
    ALL = [-1e6, -1e6, 1e6, 1e6],
    UV = [0, 0, 1, 1],
    HAZE = [0.7, 0.84, 0.97];
  const api = {
    gl,
    stats,
    tex: T,
    upload,
    resize,
    MIRROR: gl.MIRRORED_REPEAT,
    get view() {
      return view;
    },
    setQuality(q) {
      quality = q;
      resize(...css);
    },
    // Where finished pictures go: null is the screen, a name keeps it for mix().
    into(name) {
      dest = name ? pane(name) : null;
    },
    mix(a, b, kind, p, t, c = [0.5, 0.5, 0.1, 1]) {
      gl.useProgram(mixer.p);
      gl.bindVertexArray(empty);
      gl.disable(gl.BLEND);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, pane(b).t);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, pane(a).t);
      gl.uniform4f(mixer.u.uView, 0, 0, 1, 1);
      gl.uniform4f(mixer.u.uK, kind, p, scene.w / scene.h, t % 60);
      gl.uniform4fv(mixer.u.uC, c);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND);
      stats.draws++;
    },
    begin(v) {
      view = v;
      stats.draws = 0;
      gl.bindFramebuffer(gl.FRAMEBUFFER, scene.f);
      gl.viewport(0, 0, scene.w, scene.h);
      gl.disable(gl.BLEND);
      for (const s of [quad, back]) {
        gl.useProgram(s.p);
        gl.uniform4f(s.u.uView, v.x, v.y, v.w, v.h);
      }
      gl.clearColor(...(v.clear || [0, 0, 0]), 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
    },
    // Opaque painted plate. o: tex, geo [vpx, horizon, focal, height], go [dist, speed, zoom, exposure], tun, road
    back(o) {
      const t = T[o.tex];
      if (!t) return;
      gl.useProgram(back.p);
      gl.bindVertexArray(empty);
      gl.disable(gl.BLEND);
      gl.bindTexture(gl.TEXTURE_2D, t.t);
      const u = back.u;
      gl.uniform2f(u.uSize, o.size?.[0] || t.w, o.size?.[1] || t.h);
      gl.uniform4fv(u.uGeo, o.geo || [0, 1e5, 1, 1]);
      gl.uniform4fv(u.uGo, o.go || [0, 0, 1, 1]);
      gl.uniform4fv(u.uTun, o.tun || [0, 1, 1, 0]);
      gl.uniform4fv(u.uRoad, o.road || [1, 0, 0, 0]);
      gl.uniform4fv(u.uLife, o.life || NOSWAY);
      gl.uniform1f(u.uVerge, o.verge || 0);
      gl.uniform3fv(u.uAt, o.at || WHOLE);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND);
      stats.draws++;
    },
    // Quad: x, y, w, h top left. o: rot (degrees), px, py pivot, flip, vflip, a, haze, hazeC, lod, add, tint, sway, fade [top, bottom, ripple, phase], box, uv
    img(name, x, y, w, h, o = {}) {
      const t = T[name];
      if (!t || (o.a ?? 1) <= 0.003) return;
      gl.useProgram(quad.p);
      gl.bindVertexArray(vao);
      gl.bindTexture(gl.TEXTURE_2D, t.t);
      const r = ((o.rot || 0) * Math.PI) / 180,
        c = Math.cos(r),
        s = Math.sin(r),
        px = o.px ?? 0.5,
        py = o.py ?? 0.5,
        fx = o.flip ? -1 : 1,
        fy = o.vflip ? -1 : 1;
      const W = w * fx,
        H = h * fy,
        ox = x + px * w,
        oy = y + py * h,
        qx = o.flip ? 1 - px : px,
        qy = o.vflip ? 1 - py : py;
      const u = quad.u;
      gl.uniform3f(u.uZ, o.m ? o.m[2][0] : 0, o.m ? o.m[2][1] : 0, 1);
      if (o.m) {
        gl.uniform3fv(u.uX, o.m[0]);
        gl.uniform3fv(u.uY, o.m[1]);
      } else {
        gl.uniform3f(u.uX, W * c, -H * s, ox - qx * W * c + qy * H * s);
        gl.uniform3f(u.uY, W * s, H * c, oy - qx * W * s - qy * H * c);
      }
      gl.uniform4fv(u.uUV, o.uv || UV);
      gl.uniform4f(u.uFx, o.a ?? 1, o.haze || 0, o.lod ?? -0.5, o.add || 0);
      gl.uniform3fv(u.uHaze, o.hazeC || HAZE);
      gl.uniform3fv(u.uTint, o.tint || ONE);
      gl.uniform4fv(u.uSway, o.sway || NOSWAY);
      gl.uniform4fv(u.uFade, o.fade || FADE);
      gl.uniform4fv(u.uBox, o.box || ALL);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      stats.draws++;
    },
    // A picture pinned to four corners, clockwise from top left, seen in perspective.
    warp(name, q, o = {}) {
      api.img(name, 0, 0, 1, 1, { ...o, m: o.m || square(q) });
    },
    // Standing thing: centre x, foot y, height. Keeps its proportions.
    stand(name, x, y, h, o = {}) {
      const t = T[name];
      if (!t) return;
      const uv = o.uv,
        ar = uv ? (t.w * uv[2]) / (t.h * uv[3]) : t.w / t.h,
        w = h * ar;
      api.img(name, x - w / 2, y - h, w, h, o.rot && o.py === undefined ? { ...o, py: 1 } : o);
    },
    // Its reflection in a wet road: mirrored at y, broken by ripples, fading with depth.
    mirror(name, x, y, h, o = {}) {
      const t = T[name];
      if (!t) return;
      const uv = o.uv,
        ar = uv ? (t.w * uv[2]) / (t.h * uv[3]) : t.w / t.h,
        w = h * ar,
        sh = o.squash ?? 1;
      api.img(name, x - w / 2, y, w, h * sh, {
        ...o,
        vflip: true,
        rot: o.rot ? -o.rot : 0,
        py: 0,
        fade: [o.k0 ?? 0, o.k1 ?? 0.55, o.ripple ?? 0.05, o.phase || 0],
        lod: o.lod ?? 1.4,
      });
    },
    end(o = {}) {
      gl.bindTexture(gl.TEXTURE_2D, scene.t);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, dest ? dest.f : null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.BLEND);
      gl.useProgram(final.p);
      gl.bindVertexArray(empty);
      const u = final.u;
      gl.uniform4f(u.uView, 0, 0, 1, 1);
      gl.uniform2f(u.uPx, 1 / scene.w, 1 / scene.h);
      gl.uniform4f(u.uA, o.exposure ?? 1, o.freeze || 0, o.vignette ?? 0.32, o.grain || 0);
      gl.uniform4f(u.uB, o.zoomBlur || 0, o.vpx ?? 0.5, o.vpy ?? 0.5, o.white || 0);
      gl.uniform4fv(u.uW, o.wave || NOSWAY);
      gl.uniform4fv(u.uM, o.keep || [0.5, 0.5, 1e-3, 1e-3]);
      gl.uniform4f(u.uC, o.glow ?? 0.5, o.grey || 0, o.black || 0, o.bars || 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      stats.draws++;
    },
  };
  return api;
}
