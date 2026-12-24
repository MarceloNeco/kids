// The plush studio: draws one layer at a time (head, arm, jumper…) in the frame of the game (300 × 396 units, floor at 346) and returns a cropped picture.
// Each layer comes out as "shade" (grey, gets its colour in the game), "mask" (half size: red = light part, green = accent, blue = mark) and/or
// "color" (fixed colours: eyes, nose, stitches). Passes: 1 shade, 2 color, 3 mask.
import { THREE, mesh } from './sdf.js';
export const S = 100, FLOOR = 346, PX = 2.6, SS = 2;                 // studio unit → game units; picture pixels per game unit; oversampling
const DRAFT = globalThis.DRAFT, SQ = DRAFT ? 1 : SS, W = Math.round(300 * PX), BOTTOM = 402, H = Math.round((BOTTOM + 24) * PX), DIST = 11, EYE = 2.5, SHELLS = DRAFT ? 30 : 52;
const KEY = new THREE.Vector3(-.5, .78, .62).normalize(), FILL = new THREE.Vector3(.85, .2, .55).normalize(), MAXO = 28;
const LIGHT = `uniform vec4 occ[${MAXO}];uniform int nocc;uniform vec3 K,F;uniform int pass;
float shade(vec3 p,vec3 n,out float ao){ao=1.;float sh=1.;for(int i=0;i<${MAXO};i++){if(i>=nocc)break;vec3 d=occ[i].xyz-p;float r=occ[i].w,l=length(d);if(l<r*1.02)continue;vec3 u=d/l;ao*=1.-.62*clamp(dot(n,u)*.75+.25,0.,1.)*pow(r/l,2.4);
 float b=dot(d,K);if(b>0.){float q=sqrt(max(l*l-b*b,0.));sh=min(sh,mix(.38,1.,smoothstep(r*.62,r*1.12+b*.12,q)));}}return sh;}
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float r=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,k>>1&1,k>>2&1);vec3 w=mix(1.-f,f,o);r+=w.x*w.y*w.z*h3(i+o).x;}return r;}
vec3 tone(vec3 c){c*=1.02;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
uniform int tinted;vec4 outp(vec3 c){if(pass==2&&tinted==1)return vec4(0.);c=tone(c);return pass==1?vec4(vec3(dot(c,vec3(.33,.45,.22))),1.):vec4(c,1.);}`;
const furVS = `attribute vec4 col;attribute vec4 fur;attribute float dark;uniform float h;uniform int pass;varying vec3 vR,vN,vP,vT;varying vec4 vC;varying float vL,vD;
void main(){vR=position;vN=normal;vC=col;vD=dark;vL=fur.x;vec3 t=fur.yzw-normal*dot(fur.yzw,normal);vT=normalize(normal*.75+t*1.5*h+1e-4);
float w=sin(position.x*9.+position.y*7.)*sin(position.y*8.-position.z*9.)*.25;vec3 p=position+normal*fur.x*h*(1.-.25*h*length(t))+(t+vec3(w,-.18,0.)*.6)*fur.x*h*h*.95;if(pass==3)p=position+normal*(fur.x*1.3+.015);vP=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const furFS = `precision highp float;uniform float h,dens;varying vec3 vR,vN,vP,vT;varying vec4 vC;varying float vL,vD;${LIGHT}
void main(){if(pass==3){gl_FragColor=vec4(vC.rgb,1.);return;}vec3 n=normalize(vN);float cl=vn(vR*11.)*.6+vn(vR*27.)*.4;vec3 q=vR*dens,i;float best=9.;vec3 rb;
 q+=(vec3(vn(vR*24.),vn(vR*24.+7.),vn(vR*24.+13.))-.5)*h*dens*.05;i=floor(q-.5);
 for(int k=0;k<8;k++){vec3 o=i+vec3(k&1,k>>1&1,k>>2&1),r=h3(o);vec3 d=o+.15+r*.7-q;d-=n*dot(d,n)*.8;float l=dot(d,d);if(l<best){best=l;rb=r;}}
 float L=(.45+.55*rb.x)*(.62+.62*cl);if(h>.02){if(h>L)discard;float w=.56*(1.-pow(h/L,1.6)*.82);if(sqrt(best)>w)discard;}
 float ao;float sh=shade(vP,n,ao);vec3 V=normalize(cameraPosition-vP);float wrap=clamp(dot(n,K)*.62+.38,0.,1.);wrap*=wrap*.35+.65;float fl=clamp(dot(n,F)*.5+.5,0.,1.);
 float lt=tinted==1?clamp(vC.r*1.6,0.,1.):0.;float root=vL<.015?1.:mix(mix(.90,.62,smoothstep(.025,.07,vL)*(1.-lt)),1.10,pow(clamp(h/.8,0.,1.),.75));vec3 T=normalize(vT);float a=dot(T,K),b=dot(T,V);float sp=pow(max(sqrt(max(1.-a*a,0.))*sqrt(max(1.-b*b,0.))-a*b,0.),14.);
 vec3 base=tinted==1?vec3(.80)*vD:vC.rgb;vec3 c=base*(.80+.36*rb.y)*mix(.88,1.1,cl);if(tinted==0)c*=mix(vec3(1.),vec3(1.05,.98,.9),rb.z*.6);
 vec3 sat=c*c*.5+c*.5;vec3 col=sat*wrap*sh*vec3(1.72,1.58,1.44)+sat*fl*vec3(.21,.24,.31)+sat*(.28+.15*n.y)*vec3(1.,.93,.98);
 col*=root*mix(mix(.52,.72,lt),1.,ao);col+=sp*.12*h*sh*(base*.6+.3);float rim=pow(1.-max(dot(n,V),0.),2.6);col+=rim*h*ao*(base*.7+.12)*vec3(.62,.58,.62)*(.45+.55*max(n.y+.3,0.));
 gl_FragColor=outp(col);}`;
const solidVS = `attribute vec4 col;attribute vec3 dirs;varying vec3 vN,vP,vG;varying vec4 vC;void main(){vC=col;vN=normal;vP=position;vG=dirs;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
// kinds: 0 plastic/glass · 1 felt · 2 satin thread · 3 knit · 4 yarn (strands along dirs) · 5 cloth · 6 metal · 7 glitter · 8 leather
const solidFS = `precision highp float;varying vec3 vN,vP,vG;varying vec4 vC;uniform float gloss,kind,scale;${LIGHT}
void main(){if(pass==3){gl_FragColor=vec4(vC.rgb,1.);return;}vec3 n=normalize(vN),V=normalize(cameraPosition-vP);if(dot(n,V)<0.)n=-n;float ao;float sh=shade(vP,n,ao);float k0=floor(kind+.5);vec3 c=tinted==1?vec3(.80)*(k0==4.?1.:vC.a):vC.rgb;float k=floor(kind+.5);vec3 q=vP*scale;
 if(k==1.){float g=vn(q*70.)*.6+vn(q*150.)*.4;c*=.80+.36*g;n=normalize(n+(vec3(vn(q*60.),vn(q*60.+9.),0.)-.5)*.35);}
 if(k==2.){float g=sin(q.x*150.)*.5+.5;n=normalize(n+vec3((g-.5)*.35,0.,0.));c*=.8+.3*g;}
 if(k==3.){vec2 u=vec2(atan(q.x,q.z+.9)*52.,q.y*46.);float v=abs(fract(u.x)-.5),z=fract(u.y+v*1.5);float g=smoothstep(.0,.35,z)*smoothstep(1.,.6,z)*smoothstep(.5,.36,v)*smoothstep(-.02,.1,v);c*=.64+.50*g;n=normalize(n+vec3((fract(u.x)-.5)*.35*g,(.5-z)*.35,0.));}
 if(k==4.){vec3 d=normalize(vG+1e-5),s=normalize(cross(d,n)+1e-5);float t=vC.a*44.+vn(q*9.)*2.5;float g=sin(t)*.5+.5;c*=.66+.46*g*(.7+.6*vn(q*vec3(40.)));n=normalize(n+s*cos(t)*.45);}
 if(k==5.){float g=(sin(q.x*330.)*.5+.5)*(sin(q.y*330.)*.5+.5);c*=.90+.16*g+.10*(vn(q*30.)-.5);n=normalize(n+(vec3(vn(q*7.),vn(q*7.+5.),0.)-.5)*.30);}
 if(k==8.){n=normalize(n+(vec3(vn(q*45.),vn(q*45.+5.),0.)-.5)*.22);}
 vec3 R=reflect(-V,n);float w=clamp(dot(n,K)*.7+.3,0.,1.);vec3 col=c*(w*sh*vec3(1.66,1.54,1.40)+vec3(.32,.31,.36)*(.7+.3*n.y));
 float fr=.04+.96*pow(1.-max(dot(n,V),0.),5.);vec2 e=R.xy/(1.+max(R.z,-.5));float win=(1.-smoothstep(.17,.21,length((e-vec2(-.27,.36))*vec2(1.1,1.))))+(1.-smoothstep(.06,.09,length(e-vec2(.27,-.25))))*.6;float sky=smoothstep(-.2,1.,R.y)*.5+.12;
 if(k==6.){float b=smoothstep(-.6,.9,R.y+.35*sin(R.x*5.));col=c*(.25+1.5*b*mix(.6,1.,sh))+pow(max(dot(R,K),0.),24.)*1.2;}
 if(k==7.){vec3 r=h3(floor(q*70.));float s=pow(r.x,10.);col*=.75+.6*r.y;col+=s*2.2*(vC.rgb*.5+.6)*sh;}
 col+=gloss*(fr*sky*1.6+win*2.4*step(0.,R.z+.2))*mix(.6,1.,sh);col+=(1.-gloss)*pow(max(dot(n,normalize(K+V)),0.),30.)*(k==1.?.03:.18)*sh;col*=mix(.4,1.,ao);gl_FragColor=outp(col);}`;
let gl, cam;
function setup() {
  if (gl) return; gl = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, alpha: true, premultipliedAlpha: false });
  gl.setPixelRatio(1); gl.setSize(W * SQ, H * SQ); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.setClearColor(0, 0);
  // shifted lens: the plane z = 0 lands exactly on the frame of the game, seen from a little above
  cam = new THREE.PerspectiveCamera(); const n = .1, k = n / DIST; cam.near = n; cam.far = 50; cam.position.set(0, EYE, DIST);
  const x = 150 / S, y0 = (FLOOR - BOTTOM) / S, y1 = (FLOOR + 24) / S; cam.projectionMatrix.makePerspective(-x * k, x * k, (y1 - EYE) * k, (y0 - EYE) * k, n, 50); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
}
const attr = (G, name, a, n) => G.setAttribute(name, new THREE.Float32BufferAttribute(a, n));
const kept = new WeakMap();
function build(o, U) {                                    // o: { fur: { f, b0, b1, s, dens, look } } or { solid: { f | geo, look, kind, gloss } }
  let G = kept.get(o);
  if (!G) {
    G = o.geo ? o.geo.clone() : mesh(o.f, o.b0, o.b1, o.s || (o.fur ? .024 : .012)); const P = G.attributes.position.array, N = G.attributes.normal.array, C = [], F = [], D = [], A = [];
    for (let i = 0; i < P.length; i += 3) { const p = [P[i], P[i + 1], P[i + 2]], r = o.look ? o.look(p, [N[i], N[i + 1], N[i + 2]]) : {}, c = r.c || r.m || [0, 0, 0]; C.push(c[0], c[1], c[2], r.dark === undefined ? 1 : r.dark); if (o.fur) { F.push(r.l, ...(r.comb || [0, -.7, 0])); D.push(r.dark === undefined ? 1 : r.dark); } else A.push(...(r.dir || [0, 1, 0])); }
    attr(G, 'col', C, 4); if (o.fur) { attr(G, 'fur', F, 4); attr(G, 'dark', D, 1); } else attr(G, 'dirs', A, 3); kept.set(o, G);
  }
  U = { ...U, tinted: { value: o.tint ? 1 : 0 } };
  if (!o.fur) return [new THREE.Mesh(G, new THREE.ShaderMaterial({ vertexShader: solidVS, fragmentShader: solidFS, side: o.open ? THREE.DoubleSide : THREE.FrontSide, uniforms: { ...U, gloss: { value: o.gloss || 0 }, kind: { value: o.kind || 0 }, scale: { value: o.scale || 1 } } }))];
  const out = []; for (let k = SHELLS; k >= (U.pass.value === 3 ? SHELLS : 0); k--) { const m = new THREE.Mesh(G, new THREE.ShaderMaterial({ vertexShader: furVS, fragmentShader: furFS, uniforms: { ...U, h: { value: k / SHELLS }, dens: { value: o.dens || 88 } } })); m.renderOrder = SHELLS - k; out.push(m); } return out;
}
// layer: { parts: [...], occ: [[x, y, z, r]...] }; a part with tint: true goes to shade + mask, any other to color
const PASS = { shade: 1, color: 2, mask: 3 };
function draw(layer, pass) {
  setup(); const Z = new THREE.Scene(), occ = (layer.occ || []).slice(0, MAXO), pad = occ.concat(Array(MAXO - occ.length).fill([0, -99, 0, .01]));
  const U = { occ: { value: pad.map(o => new THREE.Vector4(...o)) }, nocc: { value: occ.length }, K: { value: KEY }, F: { value: FILL }, pass: { value: PASS[pass] } };
  // layer.hide: the body under the clothes, seen only as a hole (the inside of a sleeve or of a hood never covers the arm or the face)
  for (const o of layer.hide || []) { let G = kept.get(o); if (!G) { G = mesh(o.f, o.b0, o.b1, .03); kept.set(o, G); } const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ colorWrite: false })); m.renderOrder = -99; m.frustumCulled = false; Z.add(m); }
  for (const o of layer.parts) { if (pass !== 'color' && !o.tint) continue; for (const m of build(o, U)) { m.frustumCulled = false; Z.add(m); } }
  gl.render(Z, cam); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(gl.domElement, 0, 0, W, H);
  Z.traverse(m => m.material && m.material.dispose()); return c;
}
function bounds(c) {
  const d = c.getContext('2d').getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let i = 3, k = 0; i < d.length; i += 4, k++) if (d[i] > 6) { const a = k % W, b = k / W | 0; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; }
  return x1 < 0 ? null : [Math.max(0, x0 - 1), Math.max(0, y0 - 1), Math.min(W, x1 + 2), Math.min(H, y1 + 2)];
}
const crop = (c, b, k) => { const o = document.createElement('canvas'); o.width = Math.ceil((b[2] - b[0]) * k); o.height = Math.ceil((b[3] - b[1]) * k); const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, b[0], b[1], b[2] - b[0], b[3] - b[1], 0, 0, o.width, o.height); return o; };
const r2 = v => Math.round(v * 100) / 100, where = b => [r2(b[0] / PX), r2(b[1] / PX - 24), r2((b[2] - b[0]) / PX), r2((b[3] - b[1]) / PX)];
export function bake(layer, want = ['shade', 'mask', 'color']) {
  const out = {}; const tint = layer.parts.some(o => o.tint), fixed = layer.parts.some(o => !o.tint);
  if (tint && (want.includes('shade') || want.includes('mask'))) {
    const s = draw(layer, 'shade'), b = bounds(s); out.box = where(b); out.cut = b[0] === 0 || b[1] === 0 || b[2] === W || b[3] === H;
    if (want.includes('shade')) out.shade = crop(s, b, 1).toDataURL('image/webp', .88);
    if (want.includes('mask')) { const m = crop(draw(layer, 'mask'), b, .5), x = m.getContext('2d'); x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#000'; x.fillRect(0, 0, m.width, m.height); const d = x.getImageData(0, 0, m.width, m.height).data; let any = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 20 || d[i + 1] > 20 || d[i + 2] > 20) { any = 1; break; } if (any) out.mask = m.toDataURL('image/webp', .8); }
  }
  if (fixed && want.includes('color')) { const c = draw(layer, 'color'), b = bounds(c); if (b) { out.cut = out.cut || b[0] === 0 || b[1] === 0 || b[2] === W || b[3] === H; out.color = crop(c, b, 1).toDataURL('image/webp', .86); out.cbox = where(b); } }
  return out;
}
