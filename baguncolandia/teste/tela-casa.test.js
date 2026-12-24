// The house and two players with the phone upright (Chromium, Playwright): node baguncolandia/teste/tela-casa.test.js
// Spec: docs/specs/baguncolandia-tela-de-jogo.md (CA-14 to CA-21)
const { chromium } = require('playwright');
const path=require('path'),http=require('http'),fs=require('fs');
const raiz=path.resolve(__dirname,'..','..');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(raiz,p);if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);});
let bad=0; const conf=(c,m)=>{console.log((c?'✓ ':'✗ ')+m); if(!c) bad++;};
(async()=>{
  await new Promise(r=>server.listen(0,r)); const base='http://127.0.0.1:'+server.address().port+'/baguncolandia/?teste';
  const b=await chromium.launch(); const errors=[];
  async function open(w,h,two,mode,room){ const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:3,locale:'pt-BR',isMobile:true,hasTouch:true}); const pg=await c.newPage(); pg.on('pageerror',e=>errors.push(e.message));
    await pg.addInitScript(()=>{ Element.prototype.setPointerCapture=function(){}; });   // the fingers of this test are simulated
    await pg.goto(base); await pg.waitForTimeout(500); await pg.tap('#btPassoCel'); await pg.tap('#btToque'); await pg.fill('#nome','Lara'); await pg.tap('#btEntrar'); await pg.waitForFunction(()=>window.BaguncaApp.TVApp.tv.fase==='lobby',null,{timeout:20000});
    if(two) await pg.tap('#localPessoas'); await pg.tap('#localModos button[data-v="'+mode+'"]'); pg.hint=await pg.evaluate(()=>document.getElementById('dicaGire').offsetHeight>0);
    if(room) await pg.evaluate(r=>{ const tv=window.BaguncaApp.TVApp.tv; tv.casaN=(Casa.CENAS.indexOf(r)+Casa.CENAS.length-1)%Casa.CENAS.length; },room);
    await pg.tap('#localComecar'); await pg.waitForFunction(()=>window.BaguncaApp.TVApp.tv.fase==='jogando',null,{timeout:20000}); await pg.waitForTimeout(500); return pg; }
  const ev=(pg,f,a)=>pg.evaluate(f,a);
  // a finger that stays down (touch is dispatched as pointer events on the canvas)
  const finger=(pg,type,id,x,y)=>ev(pg,([type,id,x,y])=>{ document.getElementById('tvCanvas').dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true})); },[type,id,x,y]);
  const frames=pg=>ev(pg,()=>new Promise(ok=>{let n=0,t0=performance.now();(function f(){n++; const t=performance.now()-t0; if(t<1500) requestAnimationFrame(f); else ok(Math.round(n*1000/t));})();}));
  const rect=pg=>ev(pg,()=>{const r=document.getElementById('tvCanvas').getBoundingClientRect(); return {l:r.left,t:r.top,w:r.width,h:r.height,pct:Math.round(100*r.width*r.height/(innerWidth*innerHeight))};});
  // where a point of the room is on the screen (lane: which half, with 2 players)
  const seen=(pg,x,y,lane)=>ev(pg,([x,y,lane])=>{const r=document.getElementById('tvCanvas').getBoundingClientRect(), p=Desenho.onScreen(x,y,lane||0); return {x:r.left+p.x*r.width,y:r.top+p.y*r.height,k:p.k*r.width};},[x,y,lane]);
  const st=(pg)=>ev(pg,()=>{const e=window.BaguncaDebug.partida.estado(); return {f:e.fase,p:e.jogadores.map(j=>j.pontos),r:e.restante,x:e.jogadores.map(j=>j.vai?j.vai.x:j.raia.x+j.corpo.x*j.raia.w)};});
  const covered=pg=>ev(pg,()=>{const c=document.getElementById('tvCanvas').getBoundingClientRect(), s=Desenho.stageSize(), box=Desenho.scoreBoxes().map(k=>({l:c.left+k.l*c.width/s.w,r:c.left+k.r*c.width/s.w,t:c.top+k.t*c.height/s.h,b:c.top+k.b*c.height/s.h}));
    return {n:box.length, hit:[...document.querySelectorAll('.bolinho-nav,#tvSom button,#localPausa,#localBoneco,#casaNav button')].filter(e=>e.offsetWidth).filter(e=>{const q=e.getBoundingClientRect(); return box.some(k=>q.left<k.r-1&&k.l<q.right-1&&q.top<k.b-1&&k.t<q.bottom-1);}).length, box};});
  // the podium is drawn in stage units over the whole canvas
  const podium=pg=>ev(pg,()=>{const c=document.getElementById('tvCanvas'), t=c.getContext('2d').getTransform(), k=c.width/Desenho.stageSize().w; return Math.abs(t.a-k)<0.01&&!t.e&&!t.f&&Desenho.podiumShown();});
  const jobs=[];
  const job=f=>jobs.push(f);

  for (const [w,h] of [[360,740],[412,915],[375,667]]) for (const m of ['bagunca','arrumar']) job(async()=>{ const pg=await open(w,h,false,m); const r=await rect(pg), c=await covered(pg), a=await seen(pg,600,655), z=await seen(pg,600,480);
    conf(r.pct>=85 && c.n===1 && !c.hit && !pg.hint, 'CA-14 '+w+'×'+h+' '+m+': tela cheia, pontos livres, sem aviso '+JSON.stringify({pct:r.pct,c}));
    conf((a.y-z.y)>=2*175*w/1280, 'CA-14 '+w+'×'+h+' '+m+': boneco com o dobro do tamanho ('+Math.round(a.y-z.y)+' px, antes '+Math.round(175*w/1280)+')');
    await pg.context().close(); });

  job(async()=>{ const pg=await open(360,740,false,'bagunca','quarto'), r=await rect(pg); await ev(pg,()=>{const p=window.BaguncaDebug.partida; p.dedo(0,0.2,0.9); p.dedo(0,null);}); await pg.waitForTimeout(2500);
    const want=(await st(pg)).x[0]+110, p=await seen(pg,want,640); await finger(pg,'pointerdown',5,p.x,p.y); await finger(pg,'pointerup',5,p.x,p.y); await pg.waitForTimeout(1800); const x=(await st(pg)).x[0];
    conf(Math.abs(x-want)<30,'CA-15: o boneco vai para o lugar embaixo do dedo ('+Math.round(x)+' de '+Math.round(want)+')');
    await finger(pg,'pointerdown',6,r.l+r.w-20,p.y); let out=0; for(let i=0;i<16;i++){ await pg.waitForTimeout(250); const s=await st(pg), q=await seen(pg,s.x[0],640); if(q.x<r.l+10||q.x>r.l+r.w-10) out++; } const end=(await st(pg)).x[0]; await finger(pg,'pointerup',6,r.l+r.w-20,p.y);
    conf(end>1180 && !out,'CA-15: segurando na beira ele atravessa o cômodo sem sumir da vista (chegou a '+Math.round(end)+', '+out+' vezes fora)'); await pg.context().close(); });

  job(async()=>{ const pg=await open(360,740,false,'arrumar','sala'), r=await rect(pg);
    const it=await ev(pg,()=>{ const M=window.BaguncaDebug.partida.estado().casa, o=M.obs.filter(o=>!o.extra&&!o.fora).sort((a,b)=>b.x0-a.x0)[0]; M.obs.forEach(q=>{ if(q!==o&&Math.hypot(q.x-260,q.y-300)<150) q.x+=300; }); o.x=260; o.y=300; o.vx=o.vy=o.va=0; o.dorme=true; o.guardado=false; window.testItem=o; Desenho.lookAt(260); return {x0:o.x0,y0:o.y0}; });
    await pg.waitForTimeout(80); let p=await seen(pg,260,300); await finger(pg,'pointerdown',7,p.x,p.y); await pg.waitForTimeout(200); await finger(pg,'pointermove',7,p.x+4,p.y+4); await pg.waitForTimeout(2200);
    const h=await seen(pg,it.x0,it.y0), o=await ev(pg,()=>({x:window.testItem.x,y:window.testItem.y,s:window.testItem.segurado})), q=await seen(pg,o.x,o.y);
    conf(h.x>r.l+10&&h.x<r.l+r.w-10&&o.s===1,'CA-16: a vista foi até o lugar ('+Math.round(h.x)+' px)'); conf(Math.hypot(q.x-p.x-4,q.y-p.y-4)<14,'CA-16: a coisa continua no dedo '+JSON.stringify([q,p]));
    await finger(pg,'pointermove',7,h.x,h.y); await pg.waitForTimeout(400); const h2=await seen(pg,it.x0,it.y0); await finger(pg,'pointermove',7,h2.x,h2.y); await finger(pg,'pointerup',7,h2.x,h2.y); await pg.waitForTimeout(200);
    const fit=await ev(pg,()=>({ok:Math.hypot(testItem.x-testItem.x0,testItem.y-testItem.y0)<2,s:testItem.segurado})); conf(fit.ok&&!fit.s,'CA-16: encaixa ao soltar '+JSON.stringify(fit)); await pg.context().close(); });

  job(async()=>{ const pg=await open(360,740,false,'arrumar','cozinha'), r=await rect(pg); await ev(pg,()=>{ const M=window.BaguncaDebug.partida.estado().casa; window.BaguncaDebug.partida.dicas(false); M.obs.forEach(o=>{ if(o.y<560&&o.x>480&&o.x<900) o.x=1000; }); Desenho.lookAt(640); }); await pg.waitForTimeout(100);
    const cam=()=>ev(pg,()=>Desenho.lookingAt()), c0=await cam(), spot=await ev(pg,()=>{ const M=window.BaguncaDebug.partida.estado().casa; for(let y=60;y<560;y+=20) for(let x=560;x<760;x+=20) if(!M.obs.some(o=>Math.hypot(o.x-x,o.y-y)<120)&&Math.hypot(760-x,420-y)>120) return {x,y}; return null; }), p=await seen(pg,spot.x,spot.y);
    await finger(pg,'pointerdown',8,p.x,p.y); for(let i=1;i<=10;i++){ await finger(pg,'pointermove',8,p.x-i*8,p.y); await pg.waitForTimeout(20);} await finger(pg,'pointerup',8,p.x-80,p.y); await pg.waitForTimeout(100); const c1=await cam();
    conf(c1-c0>60,'CA-17: arrastar no vazio passeia pelo cômodo ('+Math.round(c0)+' → '+Math.round(c1)+')');
    await ev(pg,()=>{ const M=window.BaguncaDebug.partida.estado().casa; Desenho.lookAt(0); const o=M.obs.filter(o=>!o.extra)[0]; o.x=1150; o.y=300; o.dorme=true; o.guardado=false; }); await pg.waitForTimeout(150); const e=await ev(pg,()=>Desenho.edgeArrows()), a=e.filter(k=>k.dir>0)[0];
    conf(!!a&&a.n>0,'CA-17: seta na beira com quantas faltam '+JSON.stringify(e)); if(a){ const s=await ev(pg,()=>Desenho.stageSize()), x=r.l+a.x*r.w/s.w, y=r.t+a.y*r.h/s.h; await finger(pg,'pointerdown',9,x,y); await finger(pg,'pointerup',9,x,y); await pg.waitForTimeout(1500); conf((await cam())>400,'CA-17: a seta leva até lá ('+Math.round(await cam())+')'); } await pg.context().close(); });

  for (const m of ['corta','pega','chuta','pula','bolas','mistura','bagunca','arrumar']) job(async()=>{ const pg=await open(m==='corta'?375:360,m==='corta'?667:740,true,m), r=await rect(pg), c=await covered(pg), s=await ev(pg,()=>Desenho.stageSize());
    conf(r.pct>=85 && s.h>s.w && !pg.hint && c.n===2 && !c.hit, 'CA-18 '+m+': duas metades cheias, sem botão nos pontos '+JSON.stringify({pct:r.pct,hit:c.hit}));
    conf(c.n===2 && c.box[0].b<r.t+r.h/2 && c.box[1].t>=r.t+r.h/2, 'CA-18 '+m+': pontos de cada criança na sua metade');
    await ev(pg,()=>{ const p=window.BaguncaDebug.partida; window.calls=[]; ['movimento','dedo','pegar'].forEach(k=>{ const f=p[k]; if(f) p[k]=function(){ window.calls.push(k==='pegar'?[k,arguments[1]]:[k,arguments[0],arguments[1]]); return f.apply(p,arguments); }; }); });
    await finger(pg,'pointerdown',1,r.l+r.w/2,r.t+r.h*0.3); const top=await ev(pg,()=>window.calls.splice(0)); await finger(pg,'pointerdown',2,r.l+r.w/2,r.t+r.h*0.8); const low=await ev(pg,()=>window.calls.splice(0)); await finger(pg,'pointermove',1,r.l+r.w/2,r.t+r.h*0.7); const cross=await ev(pg,()=>window.calls.splice(0)); await finger(pg,'pointerup',1,r.l+r.w/2,r.t+r.h*0.7); await finger(pg,'pointerup',2,r.l+r.w/2,r.t+r.h*0.8);
    conf(top.length&&top.every(k=>k[1]===0) && low.length&&low.every(k=>k[1]===1) && cross.every(k=>k[1]===0), 'CA-18 '+m+': cada metade mexe só com a sua criança '+JSON.stringify([top,low,cross]).slice(0,160));
    if(m==='bagunca'||m==='arrumar'){ const over=await ev(pg,()=>{const c=document.getElementById('tvCanvas').getBoundingClientRect(); return [...document.querySelectorAll('#casaNav button')].filter(e=>e.offsetWidth).filter(e=>{const q=e.getBoundingClientRect(); return q.top<c.bottom-1;}).length;}); conf(!over,'CA-18 '+m+': setas do cômodo fora da metade de baixo ('+over+' por cima)'); }
    if(m==='corta'){ const n=await ev(pg,()=>window.BaguncaApp.TVApp.tv.nomes[1]); conf(n==='Jogador 2','CA-18: a 2ª criança sem nome não é chamada de Direita ('+n+')'); await ev(pg,()=>window.BaguncaDebug.partida.terminar()); await pg.waitForTimeout(900); conf(await podium(pg),'CA-22 2 pessoas: o pódio ocupa a tela toda'); }
    await pg.context().close(); });

  for (const [two,m] of [[false,'bagunca'],[true,'bagunca'],[true,'corta']]) job(async()=>{ const pg=await open(360,740,two,m); await ev(pg,([m])=>{ const p=window.BaguncaDebug.partida; if(p.dedo){ p.dedo(0,0.5,0.9); } else for(let i=0;i<2;i++){ const c=p.lancar({fig:'melancia',x:300,y:400,j:0},0); p.movimento(0,[[c.x/640,c.y/720,100]],performance.now()); } },[m]); await pg.waitForTimeout(1500); const a=await st(pg);
    await pg.setViewportSize({width:740,height:360}); await pg.waitForTimeout(500); const w=await ev(pg,()=>Desenho.stageSize().w), r1=await rect(pg); await pg.setViewportSize({width:360,height:740}); await pg.waitForTimeout(500); const c=await st(pg), r2=await rect(pg);
    conf(w===1280 && Math.abs(r1.w/r1.h-16/9)<0.02 && r2.pct>=85 && c.p[0]>=a.p[0] && a.r-c.r<=3 && c.f==='jogando','CA-19 '+m+(two?' (2 pessoas)':'')+': girar e voltar mantém pontos e tempo '+JSON.stringify([a,c])); await pg.context().close(); });

  job(async()=>{ const pg=await open(360,740,false,'bagunca','quarto'), r=await rect(pg); await ev(pg,()=>{const p=window.BaguncaDebug.partida; p.dedo(0,0.08,0.9); p.dedo(0,null);}); await pg.waitForTimeout(2200); await ev(pg,()=>{ const p=window.BaguncaDebug.partida, M=p.estado().casa; M.mae={desde:0,k:1}; p.terminar(); }); await pg.waitForTimeout(2200);
    const q=await seen(pg,1080,355), f=await seen(pg,1080,560), top=await ev(pg,()=>document.getElementById('localModos').getBoundingClientRect().top); conf(q.x>r.l&&q.x<r.l+r.w&&q.y>r.t&&f.y<=top,'CA-20: a mamãe à vista no fim, acima dos botões '+JSON.stringify([q,f,top].map(k=>k.y?Math.round(k.y):Math.round(k))));
    await pg.waitForTimeout(2500); conf(await podium(pg),'CA-22 casa: depois da mamãe, o pódio ocupa a tela toda'); await pg.context().close(); });

  const left=jobs.slice(); await Promise.all([0,1,2].map(async()=>{ while(left.length) await left.shift()().catch(e=>conf(false,'erro: '+String(e.message).split('\n')[0])); }));
  // frame rate: one page at a time, nothing else running
  for (const [two,m] of [[false,'bagunca'],[false,'arrumar'],[true,'bolas'],[true,'bagunca']]) { const pg=await open(360,740,two,m), fps=await frames(pg), leve=await ev(pg,()=>Desenho.estaLeve()); conf(!leve && fps>=50, 'CA-21 '+m+(two?' (2 pessoas)':'')+': '+fps+' quadros por segundo, modo leve '+leve); await pg.context().close(); }
  conf(!errors.length,'sem erro de JavaScript '+errors.slice(0,3).join(' | '));
  await b.close(); server.close(); process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
