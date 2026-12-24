import * as THREE from '/three/three.module.js';
const V=(x,y,z)=>[x,y,z], len=(x,y,z)=>Math.hypot(x,y,z), mix=(a,b,t)=>a+(b-a)*t, cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const ell=(p,c,r,rot=0,rx=0)=>{let x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2];if(rot){const a=Math.cos(rot),b=Math.sin(rot);[x,y]=[a*x+b*y,-b*x+a*y]}if(rx){const a=Math.cos(rx),b=Math.sin(rx);[y,z]=[a*y+b*z,-b*y+a*z]}const k0=len(x/r[0],y/r[1],z/r[2]),k1=len(x/r[0]/r[0],y/r[1]/r[1],z/r[2]/r[2]);return k1<1e-6?-Math.min(...r):k0*(k0-1)/k1};
const cap=(p,a,b,r1,r2)=>{const pa=p.map((v,i)=>v-a[i]),ba=b.map((v,i)=>v-a[i]);const h=cl((pa[0]*ba[0]+pa[1]*ba[1]+pa[2]*ba[2])/(ba[0]**2+ba[1]**2+ba[2]**2));return len(pa[0]-ba[0]*h,pa[1]-ba[1]*h,pa[2]-ba[2]*h)-mix(r1,r2,h)};
const su=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}, sd=(a,b,k)=>-su(-a,b,k);
// naive surface nets
function mesh(f,b0,b1,s){const nx=Math.ceil((b1[0]-b0[0])/s),ny=Math.ceil((b1[1]-b0[1])/s),nz=Math.ceil((b1[2]-b0[2])/s),g=new Float32Array((nx+1)*(ny+1)*(nz+1)),I=(i,j,k)=>i+(nx+1)*(j+(ny+1)*k);
 for(let k=0;k<=nz;k++)for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)g[I(i,j,k)]=f([b0[0]+i*s,b0[1]+j*s,b0[2]+k*s]);
 const id=new Int32Array(g.length).fill(-1),P=[],T=[];
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let c=0,x=0,y=0,z=0,m=0;const v=[];for(let q=0;q<8;q++){v[q]=g[I(i+(q&1),j+(q>>1&1),k+(q>>2))];if(v[q]<0)m|=1<<q}if(!m||m===255)continue;
  for(let q=0;q<8;q++)for(const d of[1,2,4])if(!(q&d)){const w=q|d;if((v[q]<0)!==(v[w]<0)){const t=v[q]/(v[q]-v[w]);x+=(q&1)+(d===1?t:0);y+=(q>>1&1)+(d===2?t:0);z+=(q>>2)+(d===4?t:0);c++}}
  id[I(i,j,k)]=P.length/3;P.push(b0[0]+(i+x/c)*s,b0[1]+(j+y/c)*s,b0[2]+(k+z/c)*s)}
 const Q=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?T.push(a,b,c,a,c,d):T.push(a,c,b,a,d,c)};
 for(let k=1;k<nz;k++)for(let j=1;j<ny;j++)for(let i=1;i<nx;i++){const a=g[I(i,j,k)]<0;
  if(a!==(g[I(i+1,j,k)]<0))Q(id[I(i,j-1,k-1)],id[I(i,j,k-1)],id[I(i,j,k)],id[I(i,j-1,k)],a);
  if(a!==(g[I(i,j+1,k)]<0))Q(id[I(i-1,j,k-1)],id[I(i-1,j,k)],id[I(i,j,k)],id[I(i,j,k-1)],a);
  if(a!==(g[I(i,j,k+1)]<0))Q(id[I(i-1,j-1,k)],id[I(i,j-1,k)],id[I(i,j,k)],id[I(i-1,j,k)],a)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(T);
 const N=[];const e=s*.6;for(let q=0;q<P.length;q+=3){const p=[P[q],P[q+1],P[q+2]],n=[0,1,2].map(a=>{const u=[...p],w=[...p];u[a]+=e;w[a]-=e;return f(u)-f(w)}),l=len(...n)||1;N.push(n[0]/l,n[1]/l,n[2]/l)}
 G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return G}
const hex=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};   // linear
const mixc=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const LIGHT=`uniform vec4 occ[24];uniform int nocc;uniform vec3 K,F;
float shade(vec3 p,vec3 n,out float ao){ao=1.;float sh=1.;for(int i=0;i<24;i++){if(i>=nocc)break;vec3 d=occ[i].xyz-p;float r=occ[i].w,l=length(d);if(l<r*1.02)continue;vec3 u=d/l;ao*=1.-.62*clamp(dot(n,u)*.75+.25,0.,1.)*pow(r/l,2.4);
 float b=dot(d,K);if(b>0.){float q=sqrt(max(l*l-b*b,0.));sh=min(sh,mix(.38,1.,smoothstep(r*.62,r*1.12+b*.12,q)));}}return sh;}
vec3 tone(vec3 c){c*=1.02;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
const KEY=new THREE.Vector3(-.5,.78,.62).normalize(),FIL=new THREE.Vector3(.85,.2,.55).normalize();
const N=56;
const furVS=`attribute vec3 col;attribute vec4 fur;uniform float h;varying vec3 vR,vN,vC,vP,vT;varying float vL;
void main(){vR=position;vN=normal;vC=col;vL=fur.x;vec3 comb=fur.yzw;vec3 t=comb-normal*dot(comb,normal);vT=normalize(normal*.75+t*1.5*h+1e-4);
float w=sin(position.x*9.+position.y*7.)*sin(position.y*8.-position.z*9.)*.25;vec3 p=position+normal*fur.x*h*(1.-.25*h*length(t))+(t+vec3(w,-.18,0.)*.6)*fur.x*h*h*.95;vP=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const furFS=`precision highp float;uniform float h;uniform float dens;varying vec3 vR,vN,vC,vP,vT;varying float vL;${LIGHT}
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float r=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,k>>1&1,k>>2&1);vec3 w=mix(1.-f,f,o);r+=w.x*w.y*w.z*h3(i+o).x;}return r;}
void main(){vec3 n=normalize(vN);float cl=vn(vR*11.)*.6+vn(vR*27.)*.4;vec3 q=vR*dens,i=floor(q-.5);float best=9.;vec3 rb;
 q+= (vec3(vn(vR*24.),vn(vR*24.+7.),vn(vR*24.+13.))-.5)*h*dens*.05;
 for(int k=0;k<8;k++){vec3 o=i+vec3(k&1,k>>1&1,k>>2&1),r=h3(o);vec3 d=o+.15+r*.7-q;d-=n*dot(d,n)*.8;float l=dot(d,d);if(l<best){best=l;rb=r;}}
 float L=(.45+.55*rb.x)*(.62+.62*cl);if(h>.02){if(h>L)discard;float w=.56*(1.-pow(h/L,1.6)*.82);if(sqrt(best)>w)discard;}
 float ao;float sh=shade(vP,n,ao);vec3 V=normalize(cameraPosition-vP);float wrap=clamp(dot(n,K)*.62+.38,0.,1.);wrap*=wrap*.35+.65;float fl=clamp(dot(n,F)*.5+.5,0.,1.);
 float root=vL<.02?1.:mix(.34,1.12,pow(clamp(h/.8,0.,1.),.75));vec3 T=normalize(vT);float a=dot(T,K),b=dot(T,V);float sp=pow(max(sqrt(max(1.-a*a,0.))*sqrt(max(1.-b*b,0.))-a*b,0.),14.);
 vec3 c=vC*(.80+.36*rb.y)*mix(vec3(1.),vec3(1.05,.98,.9),rb.z*.6);c*=mix(.86,1.1,cl);
 vec3 sat=c*c*.5+c*.5;vec3 col=sat*wrap*sh*vec3(1.62,1.48,1.34)+sat*fl*vec3(.20,.23,.30)+sat*(.26+.14*n.y)*vec3(1.,.93,.98);
 col*=root*mix(.35,1.,ao);col+=sp*.13*h*sh*(vC*.6+.3);float rim=pow(1.-max(dot(n,V),0.),2.6);col+=rim*h*ao*(vC*.7+.12)*vec3(.62,.58,.62)*(.45+.55*max(n.y+.3,0.));
 gl_FragColor=vec4(tone(col),1.);}`;
const solidVS=`attribute vec3 col;varying vec3 vN,vP,vC;void main(){vC=col;vN=normal;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const solidFS=`precision highp float;varying vec3 vN,vP,vC;uniform float gloss,kind;${LIGHT}
float box(vec2 p,vec2 c,vec2 s){vec2 d=abs(p-c)-s;return 1.-smoothstep(0.,.07,max(d.x,d.y));}
void main(){vec3 n=normalize(vN),V=normalize(cameraPosition-vP);float ao;float sh=shade(vP,n,ao);vec3 c=vC;
 if(kind>2.5){vec2 k=vec2(atan(vP.x,vP.z+.9)*52.,vP.y*46.);float v=abs(fract(k.x)-.5),z=fract(k.y+v*1.5);float g=smoothstep(.0,.35,z)*smoothstep(1.,.6,z)*smoothstep(.5,.36,v)*smoothstep(-.02,.1,v);c*=.62+.52*g;n=normalize(n+vec3((fract(k.x)-.5)*.35*g,(.5-z)*.35,0.));}else if(kind>1.5){float g=sin(vP.x*150.)*.5+.5;n=normalize(n+vec3((g-.5)*.35,0.,0.));c*=.8+.3*g;}
 vec3 R=reflect(-V,n);float w=clamp(dot(n,K)*.7+.3,0.,1.);vec3 col=c*(w*sh*vec3(1.6,1.48,1.34)+vec3(.30,.29,.34)*(.7+.3*n.y));
 float fr=.04+.96*pow(1.-max(dot(n,V),0.),5.);vec2 e=R.xy/(1.+max(R.z,-.5));float win=(1.-smoothstep(.17,.21,length((e-vec2(-.27,.36))*vec2(1.1,1.))))+(1.-smoothstep(.06,.09,length(e-vec2(.27,-.25))))*.6;float sky=smoothstep(-.2,1.,R.y)*.5+.12;
 col+=gloss*(fr*sky*1.6+win*2.6*step(0.,R.z+.2));col+=(1.-gloss)*pow(max(dot(n,normalize(K+V)),0.),30.)*.22*sh;col*=mix(.4,1.,ao);gl_FragColor=vec4(tone(col),1.);}`;
export function render(spec,W,H){
 const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true});r.setPixelRatio(1);r.setSize(W,H);r.outputColorSpace=THREE.LinearSRGBColorSpace;r.setClearColor(0xffffff,0);document.body.appendChild(r.domElement);
 const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(spec.fov||20,W/H,.1,50);cam.position.set(spec.cam?.[0]??.0,1.75,9.2);cam.lookAt(0,spec.look??1.36,0);
 const occ=[...spec.occ];while(occ.length<24)occ.push([0,-99,0,.01]);const U={occ:{value:occ.map(o=>new THREE.Vector4(...o))},nocc:{value:spec.occ.length},K:{value:KEY},F:{value:FIL}};
 // floor shadow
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(30,16).rotateX(-Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`precision highp float;varying vec3 vP;${LIGHT} void main(){float a=1.,s=0.;for(int i=0;i<24;i++){if(i>=nocc)break;vec3 d=occ[i].xyz-vP;float r=occ[i].w,l=length(d);a*=1.-.8*clamp(d.y/l,0.,1.)*pow(min(r/l,1.),2.);float b=dot(d,K),q=sqrt(max(l*l-b*b,0.));if(b>0.)s=max(s,(1.-smoothstep(r*.5,r*1.1+b*.3,q))*smoothstep(0.,.25,b));}
  float o=1.-a*(1.-.34*s);o*=1.-smoothstep(1.2,2.3,length(vP.xz*vec2(1.,1.3)));gl_FragColor=vec4(.20,.08,.16,o*.6);}`}));S.add(fl);
 for(const part of spec.fur){const G=mesh(part.f,part.b0,part.b1,part.s||.03);const P=G.attributes.position.array,Nn=G.attributes.normal.array,C=[],Fu=[];for(let q=0;q<P.length;q+=3){const p=[P[q],P[q+1],P[q+2]],n=[Nn[q],Nn[q+1],Nn[q+2]],o=part.look(p,n);C.push(...o.c);Fu.push(o.l,...o.comb)}
  G.setAttribute('col',new THREE.Float32BufferAttribute(C,3));G.setAttribute('fur',new THREE.Float32BufferAttribute(Fu,4));
  for(let k=N;k>=0;k--){const m=new THREE.Mesh(G,new THREE.ShaderMaterial({vertexShader:furVS,fragmentShader:furFS,uniforms:{...U,h:{value:k/N},dens:{value:part.dens||62}}}));m.renderOrder=N-k;m.frustumCulled=false;S.add(m)}}
 for(const part of spec.solid){let G=part.geo||mesh(part.f,part.b0,part.b1,part.s||.012);const n=G.attributes.position.count,P=G.attributes.position.array,C=[];for(let q=0;q<n;q++)C.push(...part.look([P[3*q],P[3*q+1],P[3*q+2]]));G.setAttribute('col',new THREE.Float32BufferAttribute(C,3));
  S.add(new THREE.Mesh(G,new THREE.ShaderMaterial({vertexShader:solidVS,fragmentShader:solidFS,uniforms:{...U,gloss:{value:part.gloss??1},kind:{value:part.kind||0}}})))}
 r.render(S,cam);const gl=r.getContext();gl.finish();const err=gl.getError();return {err,calls:r.info.render.calls,tris:r.info.render.triangles}}
export {THREE,ell,cap,su,sd,ss,mix,mixc,hex,cl,len};
