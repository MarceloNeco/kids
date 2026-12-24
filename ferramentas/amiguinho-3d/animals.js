import {THREE,ell,cap,su,sd,ss,mix,mixc,hex,cl} from './plush.js';
const tube=(pts,r)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),40,r,8);
const L3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const both=f=>[1,-1].map(f);
function make(o){
 const fur=hex(o.fur),deep=hex(o.deep),cream=hex(o.cream),pad=hex(o.pad),blush=hex('#f07f8c'),inner=hex(o.inner||o.cream);
 const M=o.muz||{y:1.78,z:.60,w:1,h:1},E=o.eye,len=o.len||.085;
 const muz=p=>su(ell(p,[0,M.y,M.z],[.25*M.w,.19*M.h,.23]),su(ell(p,[-.105*M.w,M.y-.045,M.z+.09],[.15*M.w,.13*M.h,.15]),ell(p,[.105*M.w,M.y-.045,M.z+.09],[.15*M.w,.13*M.h,.15]),.05),.10);
 const skull=p=>{let d=ell(p,[0,1.98,.02],[.70*(o.hw||1),.61,.59]);for(const k of[1,-1])d=su(d,ell(p,[k*.38*(o.hw||1),1.76,.20],[.33,.29,.33]),.25);return su(d,muz(p),.09)};
 const surf=(x,y)=>{let z=1.3;for(let i=0;i<80;i++){const d=skull([x,y,z]);if(d<.001)break;z-=d*.7}return z};
 const eyes=both(k=>[k*E.x,E.y,surf(k*E.x,E.y)-E.r*.42]);
 const dent=p=>Math.min(...eyes.map(e=>L3(p,e)-E.r*1.0));
 const head=p=>{let d=skull(p);d=su(d,Math.min(o.ear(p,1),o.ear(p,-1)),o.earK||.07);return sd(d,dent(p),.04)};
 const torso=p=>su(ell(p,[0,.78,0],[.55,.58,.47]),ell(p,[0,1.16,-.01],[.40,.36,.36]),.25);
 const arm=(p,k)=>su(cap(p,[k*.40,1.22,.04],[k*.70,.80,.24],.17,.18),ell(p,[k*.74,.73,.28],[.195,.21,.20],k*.5),.10);
 const leg=(p,k)=>su(su(ell(p,[k*.33,.40,.10],[.27,.34,.30]),ell(p,[k*.37,.17,.30],[.24,.17,.36]),.12),ell(p,[k*.38,.25,.52],[.215,.225,.15]),.08);
 const paint=o.paint||((p,n,c)=>c), D=mixc(fur,deep,.12);
 const thread=hex(o.thread||'#33191a'),nose=hex(o.nose||'#33191a'),ny=M.y+.075*M.h,at=(x,y,e=.012)=>[x,y,surf(x,y)+e];
 const nz=surf(0,ny)-.012,S=[];
 for(const [i,k] of[[0,1],[1,-1]]){const e=eyes[i];
  S.push({geo:new THREE.SphereGeometry(E.r,220,160).translate(...e),look:p=>{const d=Math.hypot(p[0]-e[0],p[1]-e[1])/E.r;if(d>.93&&E.white)return hex('#ffffff');const q=mixc(mixc(hex(E.iris),hex(E.rim||'#08040a'),ss(.74,.93,d)),mixc(hex(E.iris),[1,1,1],.25),ss(.1,-.7,(p[1]-e[1])/E.r)*(1-ss(.72,.85,d)));return mixc([.003,.002,.004],q,ss((E.pupil||.62)-.03,(E.pupil||.62)+.03,d))}});
  const bx=k*(E.x+.02),by=E.y+E.r+(o.browUp||.10);S.push({geo:tube([at(bx-k*.075,by-.005,.085),at(bx,by+.03,.09),at(bx+k*.075,by+.005,.085)],.014),gloss:.05,kind:2,look:()=>thread});
  if(E.lash)for(const a of[.35,.72,1.08]){const q=r=>[e[0]+k*Math.cos(a)*r,e[1]+Math.sin(a)*r];const A=q(E.r*.95),B=q(E.r*1.28),C=q(E.r*1.5);C[1]+=.02;S.push({geo:tube([[...A,e[2]+E.r*.42],[...B,e[2]+E.r*.5],[...C,e[2]+E.r*.46]],.009),gloss:.1,look:()=>thread})}}
 S.push({f:p=>su(ell(p,[0,ny+.018,nz],[.098,.048,.055]),ell(p,[0,ny-.015,nz],[.05,.05,.05]),.06),b0:[-.2,ny-.15,nz-.12],b1:[.2,ny+.15,nz+.14],s:.007,gloss:.3,kind:2,look:()=>nose});
 const m0=ny-.055,m1=M.y-.045*M.h-.03,t=(...q)=>({geo:tube(q.map(a=>at(...a,.028)),.0095),gloss:.05,look:()=>thread});
 S.push(t([0,m0],[0,(m0+m1)/2],[0,m1]));for(const k of[1,-1])S.push(t([0,m1],[k*.05*M.w,m1-.034],[k*.11*M.w,m1-.026],[k*.155*M.w,m1+.012]));
 const F=[{f:head,b0:[-1.0,1.25,-.7],b1:[1.0,o.top||2.85,1.0],s:.024,dens:o.dens||88,look:(p,n)=>{
   const mu=1-ss(-.01,.05,muz(p)),e=o.earIn(p),ed=ss(.0,.10,dent(p));let c=mixc(fur,deep,.30*ss(.2,-.5,p[2]));c=paint(p,n,c,'head');c=mixc(c,cream,mu);c=mixc(c,inner,e);
   const ch=Math.max(...both(k=>1-ss(.02,.15,Math.hypot(p[0]-k*(E.x+.17),p[1]-E.y+.21))))*(1-mu)*ss(.1,.3,p[2]);c=mixc(c,blush,ch*.42);
   let l=len*(1-.66*mu)*(1-.6*e)*(.35+.65*ed);const cx=p[0],cy=p[1]-1.85,d=Math.hypot(cx,cy)||1;return{c,l,comb:[cx/d*.7,cy/d*.6-.25,-.1]}}},
  {f:torso,b0:[-.72,.05,-.65],b1:[.72,1.65,.65],s:.028,dens:o.dens||88,look:(p,n)=>{const t=(1-ss(.27,.32,Math.hypot(p[0],(p[1]-.78)*.88)))*ss(.1,.25,p[2]);return{c:mixc(paint(p,n,D,'body'),cream,t),l:len*(1-.3*t),comb:[p[0]*.5,-.8,.1]}}},
  ...both(k=>({f:p=>arm(p,k),b0:k>0?[.1,.35,-.3]:[-1.08,.35,-.3],b1:k>0?[1.08,1.55,.62]:[-.1,1.55,.62],s:.024,dens:o.dens||88,look:(p,n)=>({c:paint(p,n,D,'arm'),l:len*.92,comb:[k*.35,-.75,.1]})})),
  ...both(k=>({f:p=>leg(p,k),b0:k>0?[-.02,-.05,-.35]:[-.75,-.05,-.35],b1:k>0?[.75,.85,.82]:[.02,.85,.82],s:.022,dens:o.dens||88,look:(p,n)=>{const f=ss(.5,.58,p[2]),q=Math.max(1-ss(.10,.135,Math.hypot(p[0]-k*.38,(p[1]-.20)*1.05)),...[[-.115,.355],[0,.392],[.115,.355]].map(t=>1-ss(.034,.05,Math.hypot(p[0]-k*.38-t[0],p[1]-t[1]))))*f;return{c:mixc(paint(p,n,D,'leg'),pad,q),l:len*.85*(1-.8*q),comb:[k*.2,-.55,.35]}}})),
  ...(o.extra||[])];
 return{fov:o.fov,look:o.lookY,fur:F,solid:[...S,...(o.solid||[])],occ:[[0,1.98,0,.58],[-.33,1.76,.16,.28],[.33,1.76,.16,.28],[0,M.y,.62,.17],[0,.78,0,.49],[0,1.18,0,.33],[-.55,1.0,.14,.15],[.55,1.0,.14,.15],[-.74,.74,.27,.18],[.74,.74,.27,.18],[-.34,.38,.1,.26],[.34,.38,.1,.26],[-.38,.18,.38,.17],[.38,.18,.38,.17],...(o.occ||[])]};
}
const E0={x:.262,y:1.985,r:.142,iris:'#5a2c12'};
const roundEar=(p,k)=>sd(ell(p,[k*.53,2.42,-.02],[.24,.24,.12]),ell(p,[k*.54,2.41,.13],[.15,.15,.10]),.06);
const roundIn=p=>Math.max(...both(k=>1-ss(.10,.17,Math.hypot(p[0]-k*.54,p[1]-2.41))))*ss(-.02,.05,p[2]);
const flat=(p,a,b,r1,r2,f)=>cap([p[0],p[1],p[2]*f],[a[0],a[1],a[2]*f],[b[0],b[1],b[2]*f],r1,r2)/1.35;
const inCap=(p,a,b,r1,r2)=>1-ss(-.03,.03,cap([p[0],p[1],0],[...a,0],[...b,0],r1,r2));
export const bear=()=>make({fur:'#a86a35',deep:'#6e3f1a',cream:'#f0d3a6',pad:'#eec39c',ear:roundEar,earIn:roundIn,eye:E0,len:.09});
export const bunny=()=>make({fur:'#f6f1ea',deep:'#d8cabd',cream:'#ffffff',pad:'#f7b3bf',inner:'#f6a9b8',nose:'#ee6f8b',thread:'#5a3038',len:.095,top:3.55,lookY:1.62,fov:23,earK:.10,muz:{y:1.80,z:.56,w:.86,h:.86},eye:{...E0,y:2.0,iris:'#2a4f8f',lash:1},
 ear:(p,k)=>sd(flat(p,[k*.27,2.42,-.06],[k*.42,3.18,-.08],.15,.15,1.7),flat(p,[k*.29,2.60,.08],[k*.42,3.16,.08],.085,.09,1.3),.05),earIn:p=>Math.max(...both(k=>inCap(p,[k*.29,2.60],[k*.42,3.16],.075,.085)))*ss(-.06,.0,p[2]),occ:[[.33,2.7,-.06,.12],[-.33,2.7,-.06,.12]],
 solid:[{f:p=>Math.min(su(ell(p,[-.17,1.30,.50],[.17,.115,.075],.25),ell(p,[.17,1.30,.50],[.17,.115,.075],-.25),.02),ell(p,[0,1.295,.54],[.06,.065,.065]),ell(p,[-.10,1.15,.50],[.055,.15,.025],-.35),ell(p,[.10,1.15,.50],[.055,.15,.025],.35)),b0:[-.45,.9,.35],b1:[.45,1.5,.7],s:.01,gloss:.22,look:()=>hex('#e8486f')}]});
export const cat=()=>make({fur:'#a9acb4',deep:'#62656f',cream:'#f7f5f3',pad:'#f4a6b4',inner:'#f2b3bd',nose:'#e8788c',thread:'#2c2630',len:.115,top:3.0,lookY:1.42,fov:21,earK:.08,muz:{y:1.79,z:.55,w:.84,h:.82},eye:{x:.275,y:2.0,r:.155,iris:'#2f93e0',rim:'#0b2a55',pupil:.56,lash:1},
 ear:(p,k)=>sd(flat(p,[k*.40,2.34,-.02],[k*.58,2.78,-.03],.21,.035,1.6),flat(p,[k*.42,2.38,.13],[k*.565,2.68,.12],.12,.02,1.2),.05),earIn:p=>Math.max(...both(k=>inCap(p,[k*.42,2.38],[k*.565,2.68],.12,.02)))*ss(-.03,.04,p[2]),
 paint:(p,n,c,w)=>{const dk=hex('#5d606a');let s=0;if(w==='head'){for(const x of[-.13,0,.13])s=Math.max(s,(1-ss(.018,.045,Math.abs(p[0]-x*(1+.4*(p[1]-2.3)))))*ss(2.22,2.30,p[1])*ss(-.1,.1,p[2]));s=Math.max(s,.8*ss(.45,.6,Math.abs(p[0]))*(1-ss(.02,.05,Math.abs(((p[1]-1.74)%.17+.17)%.17-.085)))*ss(1.6,1.68,p[1])*(1-ss(1.98,2.06,p[1])))}else if(w!=='body')s=.75*(1-ss(.025,.055,Math.abs(((p[1])%.24+.24)%.24-.12)))*ss(.45,.55,p[1]);return mixc(c,dk,s)},occ:[[.48,2.5,-.03,.12],[-.48,2.5,-.03,.12]]});
export const lion=()=>make({fur:'#e2a94f',deep:'#b0752a',cream:'#fbe9c6',pad:'#f2c79b',nose:'#5a2b18',thread:'#4a2413',len:.075,top:2.9,lookY:1.45,fov:21.5,muz:{y:1.77,z:.62,w:1.1,h:1.05},eye:{...E0,iris:'#8a4d12'},
 ear:(p,k)=>sd(ell(p,[k*.50,2.46,.26],[.20,.20,.11]),ell(p,[k*.51,2.45,.38],[.12,.12,.08]),.05),earIn:p=>Math.max(...both(k=>1-ss(.08,.13,Math.hypot(p[0]-k*.51,p[1]-2.45))))*ss(.24,.30,p[2]),
 extra:[{f:p=>ell(p,[0,1.93,-.12],[.88,.82,.34]),b0:[-1.1,.95,-.7],b1:[1.1,2.95,.45],s:.03,dens:52,look:p=>{const x=p[0],y=p[1]-1.93,d=Math.hypot(x,y)||1,w=.5+.5*Math.sin(Math.atan2(y,x)*17+d*5);return{c:mixc(hex('#a4521c'),hex('#d07a2c'),w*.7),l:.27,comb:[x/d*1.2,y/d*1.2-.12,.05]}}}],occ:[]});

const torso0=p=>su(ell(p,[0,.78,0],[.55,.58,.47]),ell(p,[0,1.16,-.01],[.40,.36,.36]),.25);
function jumper(c1,c2,scarf,s2){const sl=(p,k)=>{const a=[k*.38,1.22,.04],b=[k*.70,.82,.24];const t=((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1])+(p[2]-a[2])*(b[2]-a[2]))/(.32**2+.4**2+.2**2);const cuff=Math.exp(-(((t-.86)/.07)**2))*.018;return Math.max(cap(p,a,b,.17,.18)-.085-cuff,(t-.93)*.5)};
 const f=p=>{const hem=Math.exp(-(((p[1]-.56)/.045)**2))*.02;let d=Math.max(torso0(p)-.092-hem,.50-p[1]);d=su(d,Math.min(sl(p,1),sl(p,-1)),.07);return d};
 const S=[{f,b0:[-1.1,.4,-.7],b1:[1.1,1.6,.75],s:.0125,gloss:0,kind:3,look:p=>{const y=Math.abs(p[0])>.52?(p[1]+Math.abs(p[0])*-.8)+.55:p[1];const w=((p[1]-(Math.abs(p[0])>.5?(Math.abs(p[0])-.5)*.0:0))%.2+.2)%.2/.2;const q=ss(.46,.5,w)*(1-ss(.96,1,w));return p[1]<.60?hex(c1):mixc(hex(c1),hex(c2),q)}}];
 const ring=p=>{const x=p[0]/.47,z=(p[2]-.05)/.45,r=Math.hypot(x,z),y=p[1]-(1.335-.07*Math.max(p[2],0));return Math.hypot((r-1)*.46,y*1.0)-.105+.012*Math.sin(Math.atan2(z,x)*5+y*20)};
 const end=(p,x0,rot,L)=>{const x=(p[0]-x0)*Math.cos(rot)+(p[1]-1.22)*Math.sin(rot),y=-(p[0]-x0)*Math.sin(rot)+(p[1]-1.22)*Math.cos(rot),z=p[2]-(.60+.05*Math.sin((p[1]-.6)*3));const q=[Math.abs(x)-.095,Math.abs(y+L/2)-L/2,Math.abs(z)-.03];return Math.hypot(...q.map(v=>Math.max(v,0)))+Math.min(Math.max(...q),0)-.022};
 S.push({f:p=>su(Math.min(ring(p),su(end(p,.20,.10,.52),end(p,.30,.34,.44),.02)),ell(p,[.22,1.25,.60],[.12,.10,.08]),.03),b0:[-.7,.55,-.6],b1:[.7,1.55,.8],s:.0115,gloss:0,kind:3,look:p=>{const y=p[1]<1.18?p[1]:Math.atan2(p[2]-.05,p[0])*.45;const w=(y%.16+.16)%.16/.16;return mixc(hex(scarf),hex(s2),ss(.62,.66,w)*(1-ss(.92,.96,w)))}});return S}
export const bearDressed=()=>{const b=bear();b.solid.push(...jumper('#2f6fc4','#f3efe6','#d8323c','#f6c445'));return b};
