// The screen during a match (Chromium, Playwright): node baguncolandia/teste/tela-jogo.test.js
// Spec: docs/specs/baguncolandia-tela-de-jogo.md (CA-1 to CA-5, CA-8)
const { chromium } = require('playwright');
const path=require('path'),http=require('http'),fs=require('fs');
const raiz=path.resolve(__dirname,'..','..');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(raiz,p);if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);});
let falhas=0; const conf=(c,m)=>{console.log((c?'✓ ':'✗ ')+m); if(!c) falhas++;};
(async()=>{
  await new Promise(r=>server.listen(0,r)); const base='http://127.0.0.1:'+server.address().port+'/baguncolandia/?teste';
  const b=await chromium.launch(); const erros=[];
  async function open(w,h,idioma){ const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:3,locale:'pt-BR',isMobile:true,hasTouch:true}); const pg=await c.newPage(); pg.on('pageerror',e=>erros.push(e.message));
    if(idioma) await pg.addInitScript(l=>localStorage.setItem('bolinho:idioma',l),idioma);
    await pg.goto(base); await pg.waitForTimeout(500); await enter(pg); return pg; }
  async function enter(pg){ await pg.tap('#btPassoCel'); await pg.tap('#btToque'); await pg.fill('#nome','Lara'); await pg.tap('#btEntrar'); await pg.waitForFunction(()=>window.BaguncaApp.TVApp.tv.fase==='lobby',null,{timeout:20000}); }
  async function play(pg,modo){ await pg.tap('#localModos button[data-v="'+modo+'"]'); await pg.tap('#localComecar'); await pg.waitForFunction(()=>window.BaguncaApp.TVApp.tv.fase==='jogando',null,{timeout:20000}); await pg.waitForTimeout(700); }
  const measure=pg=>pg.evaluate(()=>{ const q=e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height};}, cv=document.getElementById('tvCanvas'), s=q(cv), over=(a,b)=>a.l<b.r-1&&b.l<a.r-1&&a.t<b.b-1&&b.t<a.b-1;
    const btns=[document.querySelector('.bolinho-nav'),...document.querySelectorAll('#tvSom button,#localPausa,#localBoneco')].filter(e=>e.offsetWidth).map(q), nav=btns[0], st=window.BaguncaDebug.partida.estado().stage||{};
    const boxes=(Desenho.scoreBoxes?Desenho.scoreBoxes():[]).map(k=>({l:s.l+k.l*s.w/st.w,r:s.l+k.r*s.w/st.w,t:s.t+k.t*s.h/st.h,b:s.t+k.b*s.h/st.h}));
    return {pct:Math.round(100*s.w*s.h/(innerWidth*innerHeight)), ratio:s.w/s.h, stageRatio:st.w/st.h, btnOver:btns.filter(x=>over(x,s)).length, scoreHidden:!boxes.length||boxes.some(k=>over(k,nav)), scoreInside:boxes.every(k=>k.l>=s.l-1&&k.r<=s.r+1&&k.t>=s.t-1), leve:Desenho.estaLeve(), boneco:window.BaguncaApp.TVApp.tv.mostrarBoneco}; });
  const hint=pg=>pg.evaluate(()=>{const e=document.getElementById('dicaGire'); return e.offsetHeight>0;});

  await Promise.all([[360,740],[412,915]].map(async([w,h])=>{ for (const m of ['corta','pega','chuta','pula','bolas','mistura']) { const pg=await open(w,h); await pg.tap('#localModos button[data-v="'+m+'"]'); const d=await hint(pg); await play(pg,m); const r=await measure(pg);
    conf(r.pct>=85 && r.btnOver===0 && Math.abs(r.ratio/r.stageRatio-1)<0.02 && !d, 'CA-1 '+w+'×'+h+' '+m+': tela cheia abaixo dos botões '+JSON.stringify(r));
    conf(!r.scoreHidden && r.scoreInside && r.boneco===true, 'CA-1/CA-4 '+w+'×'+h+' '+m+': placar e boneco à vista'); await pg.context().close(); } }));

  await Promise.all(['bagunca','arrumar','dois'].map(async m=>{ const pg=await open(360,740); if(m==='dois') await pg.tap('#localPessoas'); await pg.tap('#localModos button[data-v="'+(m==='dois'?'bolas':m)+'"]'); const d=await hint(pg); await play(pg,m==='dois'?'bolas':m); const r=await measure(pg).catch(()=>null);
    const ratio=await pg.evaluate(()=>{const c=document.getElementById('tvCanvas').getBoundingClientRect();return c.width/c.height;}); conf(Math.abs(ratio-16/9)<0.02 && d, 'CA-2 '+m+': continua 16:9 e avisa para deitar'); await pg.context().close(); }));

  await Promise.all([[800,360],[915,412],[1024,768]].map(async([w,h])=>{ const pg=await open(w,h); await play(pg,'pega'); const r=await measure(pg); conf(!r.scoreHidden && r.scoreInside, 'CA-3 '+w+'×'+h+': pontos e corações fora da barra '+JSON.stringify(r)); await pg.context().close(); }));

  { const pg=await open(360,740); conf(await pg.evaluate(()=>window.BaguncaApp.TVApp.tv.mostrarBoneco)===true,'CA-4: primeira vez, boneco à vista'); await pg.tap('#localBoneco'); await pg.reload(); await pg.waitForTimeout(500); await enter(pg);
    conf(await pg.evaluate(()=>window.BaguncaApp.TVApp.tv.mostrarBoneco)===false,'CA-4: escondido pelo 🧍 continua escondido'); await pg.context().close(); }

  { const pg=await open(360,740); await play(pg,'corta'); const pts=()=>pg.evaluate(()=>{const e=window.BaguncaDebug.partida.estado();return {p:e.jogadores[0].pontos,r:e.restante,w:e.stage&&e.stage.w};});
    await pg.evaluate(()=>{const p=window.BaguncaDebug.partida; for(let i=0;i<2;i++){const c=p.lancar({fig:'melancia',x:300,y:400,j:0},0); p.movimento(0,[[c.x/p.estado().stage.w,c.y/p.estado().stage.h,100]],performance.now());}}); const a=await pts();
    await pg.setViewportSize({width:740,height:360}); await pg.waitForTimeout(500); const d=await pts(), md=await measure(pg); await pg.setViewportSize({width:360,height:740}); await pg.waitForTimeout(500); const c=await pts(), mc=await measure(pg);
    conf(a.p>0 && d.p>=a.p && c.p>=d.p && a.r-c.r<=3 && d.w===1280 && c.w===720 && Math.abs(md.ratio-16/9)<0.02 && mc.pct>=85, 'CA-5: girar e voltar mantém pontos e tempo '+JSON.stringify([a,d,c]));
    await pg.context().close(); }

  await Promise.all(['pt','en','es'].map(async l=>{ const pg=await open(360,740,l); await play(pg,'corta'); await pg.evaluate(()=>{window.said=[]; const f=CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText=function(t){window.said.push(String(t)); return f.apply(this,arguments);}; const p=window.BaguncaDebug.partida,s=p.estado().stage||{w:1280,h:720},c=p.lancar({fig:'pimentao',x:300,y:400,j:0},0)||p.lancar({fig:Figuras.lista().filter(f=>f.papel==='vilao')[0],x:300,y:400,j:0},0); p.movimento(0,[[c.x/s.w,c.y/s.h,100]],performance.now());}); await pg.waitForTimeout(300);
    const said=await pg.evaluate(()=>[...new Set(window.said)]); conf(said.some(t=>/^(Ai!|Ouch!|¡Ay!)$/.test(t)) && !said.some(t=>/vida|life/i.test(t)), 'CA-8 '+l+': só "Ai!" ('+said.filter(t=>/Ai|Ouch|Ay/.test(t)).join()+')'); await pg.context().close(); }));

  const vis=(pg,sel)=>pg.evaluate(s=>{const e=document.querySelector(s); return !!e&&e.offsetHeight>0;},sel);
  const spy=pg=>pg.evaluate(()=>{window.said=[]; const f=CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText=function(t,x,y){window.said.push([String(t),y]); return f.apply(this,arguments);};});
  const finish=async pg=>{ await pg.evaluate(()=>window.BaguncaDebug.partida.terminar()); await pg.waitForTimeout(3000); };
  await Promise.all([['bagunca',false],['arrumar',false],['corta',true]].map(async([m,two])=>{ const pg=await open(360,740); if(two) await pg.tap('#localPessoas'); await pg.tap('#localModos button[data-v="'+m+'"]'); await play(pg,m); const during=await hint(pg); await finish(pg);
    conf(!during && !(await hint(pg)), 'CA-9 '+m+(two?' (2 pessoas)':'')+': aviso de deitar some no jogo e no fim'); await pg.context().close(); }));
  { const pg=await open(800,360); await pg.tap('#localPessoas'); await play(pg,'corta'); await finish(pg); await spy(pg); await pg.waitForTimeout(200); const said=await pg.evaluate(()=>[...new Set(window.said.map(t=>t[0]))]);
    conf(said.filter(t=>t.startsWith('🥇')).length===2 && !said.some(t=>t.startsWith('🥈')),'CA-13: empate dá ouro para as duas crianças '+JSON.stringify(said)); await pg.context().close(); }
  const AGAIN={pt:'Jogar de novo',en:'Play again',es:'Jugar otra vez'};
  await Promise.all([[360,740,'pt','pega'],[360,740,'en','corta'],[800,360,'es','pega'],[915,412,'pt','bagunca']].map(async([w,h,l,m])=>{ const pg=await open(w,h,l); await play(pg,m); await finish(pg); await spy(pg); await pg.waitForTimeout(300);
    const r=await pg.evaluate(()=>{ const st=Desenho.stageSize(), c=document.getElementById('tvCanvas').getBoundingClientRect(), top=document.getElementById('localModos').getBoundingClientRect().top, said=window.said, low=Math.max(...said.filter(t=>/^🏆$|  \d+$/.test(t[0])).map(t=>c.top+(t[1]+36)*c.height/st.h)); return {texts:[...new Set(said.map(t=>t[0]))], low, top, btn:document.getElementById('localComecar').textContent}; });
    conf(!r.texts.some(t=>/controle|remote|mando|TV|celular|phone|móvil/i.test(t)) && r.low<=r.top && r.btn.includes(AGAIN[l]), 'CA-10 '+w+'×'+h+' '+l+' '+m+': fim limpo '+JSON.stringify(r));
    await pg.tap('#localComecar'); const again=await pg.waitForFunction(()=>window.BaguncaApp.TVApp.tv.fase==='jogando',null,{timeout:12000}).then(()=>true,()=>false); conf(again,'CA-10 '+l+': o botão começa outra partida'); await pg.context().close(); }));
  { const c=await b.newContext({viewport:{width:360,height:740},isMobile:true,hasTouch:true,locale:'pt-BR'}), pg=await c.newPage(); await pg.goto(base); await pg.waitForTimeout(500); await pg.tap('#btPassoCel'); await pg.tap('#btToque'); const h1=()=>pg.evaluate(()=>document.querySelector('#entrar h1').innerText);
    conf(/Quem vai jogar\?/.test(await h1()) && !(await vis(pg,'#entrarCam')),'CA-11: no dedo, "Quem vai jogar?" sem falar de câmera'); await pg.goto(base); await pg.waitForTimeout(500); await pg.evaluate(()=>document.getElementById('btCel').click());
    conf(/Entrar na sala/.test(await h1()) && await vis(pg,'#entrarCam'),'CA-11: com a TV continua "Entrar na sala"'); await c.close(); }

  conf(!erros.length,'sem erro de JavaScript '+erros.slice(0,3).join(' | '));
  await b.close(); server.close(); process.exit(falhas?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
