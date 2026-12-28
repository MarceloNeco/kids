// Haircut module of the Peluqueria, first playable slice: the face pieces stay in their place (spec docs/specs/estudio-fatia-1.md, CA-21).
// Run: node --test peluqueria/teste/estudio-rosto.test.js (from the root of the kids repository)
// The owner's rule for characters built from parts: every combination is drawn and the pixels are checked.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..'), dir = path.join(root, 'peluqueria', 'estudio');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
let server, browser, base;
test.before(async () => {
  server = http.createServer((req, res) => {
    const f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, r));
  base = 'http://localhost:' + server.address().port + '/peluqueria/estudio/';
  browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

const FACE = [330, 240, 710, 600];   // the inside of a face, in points of the painting: brows to chin, cheek to cheek
const EDGE = 8;                      // points a piece may touch outside the skin: rounding of the copies at the outline

test('CA-21: blink, startled face and smile of every client sit inside the face and paint only over the skin of the client', async () => {
  assert.ok(fs.existsSync(path.join(dir, 'clients.js')), 'missing peluqueria/estudio/clients.js');
  const box = {}; new Function('window', fs.readFileSync(path.join(dir, 'clients.js'), 'utf8'))(box);
  const pg = await browser.newPage();
  await pg.goto(base + 'client-girl-short.png');
  let pieces = 0;
  for (const c of box.StudioData.clients) for (const ext of ['.webp', '.png']) for (const key of ['blink', 'oh', 'smile']) {
    const r = await pg.evaluate(async ([body, piece, FACE]) => {
      const pic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('cannot open ' + src)); i.src = src; });
      const data = async src => { const c = document.createElement('canvas'); c.width = 1040; c.height = 1400; const x = c.getContext('2d'); x.drawImage(await pic(src), 0, 0, 1040, 1400); return x.getImageData(0, 0, 1040, 1400).data; };
      const b = await data(body), p = await data(piece);
      let out = 0, off = 0, ink = 0, edge = 0;
      for (let y = 0; y < 1400; y++) for (let x = 0; x < 1040; x++) {
        const a = p[(y * 1040 + x) * 4 + 3]; if (a <= 24) continue;
        ink++;
        if (x < FACE[0] || x >= FACE[2] || y < FACE[1] || y >= FACE[3]) out++;
        if (b[(y * 1040 + x) * 4 + 3] < 128) off++;
        if (a > 200 && (x === 0 || p[(y * 1040 + x - 1) * 4 + 3] === 0)) edge++;
      }
      return { out, off, ink, edge };
    }, [c.body + ext, c[key] + ext, FACE]);
    pieces++;
    const what = c.id + ' ' + key + ext;
    assert.ok(r.ink > 3000, what + ': the piece is empty');
    assert.equal(r.out, 0, what + ': paints outside the face');
    assert.ok(r.off <= EDGE, what + ': paints beside the skin, ' + r.off + ' points');
    if (ext === '.webp') assert.ok(r.edge < 40, what + ': hard edge (' + r.edge + ' points)');
  }
  assert.ok(pieces >= 12);
  await pg.close();
});

// A face of one client on the head of another sits inside the face and over skin too: what tells them apart is the painting itself.
test('CA-21: every face piece is the one of its own client: it is closer to the painting of that client than to any other', async () => {
  const box = {}; new Function('window', fs.readFileSync(path.join(dir, 'clients.js'), 'utf8'))(box);
  const list = box.StudioData.clients, pg = await browser.newPage();
  await pg.goto(base + 'client-girl-short.png');
  for (const c of list) for (const key of ['blink', 'oh', 'smile']) {
    const far = await pg.evaluate(async ([piece, bodies]) => {
      const pic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('cannot open ' + src)); i.src = src; });
      const data = async src => { const c = document.createElement('canvas'); c.width = 1040; c.height = 1400; const x = c.getContext('2d'); x.drawImage(await pic(src), 0, 0, 1040, 1400); return x.getImageData(0, 0, 1040, 1400).data; };
      const p = await data(piece), out = [];
      for (const body of bodies) {                         // the middle difference of colour, where both are painted
        const b = await data(body), d = [];
        for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 200 && b[i + 3] > 200) d.push(Math.max(Math.abs(p[i] - b[i]), Math.abs(p[i + 1] - b[i + 1]), Math.abs(p[i + 2] - b[i + 2])));
        d.sort((a, z) => a - z); out.push(d.length ? d[d.length >> 1] : 255);
      }
      return out;
    }, [c[key] + '.webp', list.map(o => o.body + '.webp')]);
    const own = far[list.indexOf(c)];
    list.forEach((o, i) => { if (o !== c && o.body !== c.body) assert.ok(own < far[i], c.id + ' ' + key + ': looks more like ' + o.id + ' (' + far[i] + ') than like ' + c.id + ' (' + own + ')'); });
  }
  await pg.close();
});
