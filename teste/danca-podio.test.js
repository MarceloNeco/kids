// Dança na Sala: the podium between playlist songs never pauses YouTube. Spec: docs/specs/danca-podio-sem-pausa.md.
// Run from the repository root: node --test teste/danca-podio.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const root = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
function server() {
  return http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]).replace(/^\/kids/, '');
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
  });
}
// A fake YouTube API, served in place of https://www.youtube.com/iframe_api: counts what the game asks the player for;
// the test says which state the player is in and which video is playing.
const FAKE = `
window.__yt = { pauses: 0, plays: 0, video: 'a1', state: -1, events: null };
window.YT = { PlayerState: { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 },
  Player: function (id, o) {
    window.__yt.events = o.events;
    this.pauseVideo = function () { window.__yt.pauses++; }; this.playVideo = function () { window.__yt.plays++; };
    this.loadVideoById = function () {}; this.loadPlaylist = function () {}; this.setVolume = function () {};
    this.getPlayerState = function () { return window.__yt.state; }; this.getPlaylist = function () { return ['a1', 'b2']; };
    this.getPlaylistIndex = function () { return 0; }; this.getVideoLoadedFraction = function () { return 1; };
    this.getVideoData = function () { return { video_id: window.__yt.video, title: 'Song ' + window.__yt.video }; };
  } };
window.__state = function (s, video) { if (video) window.__yt.video = video; window.__yt.state = s; window.__yt.events.onStateChange({ data: s }); };
if (window.onYouTubeIframeAPIReady) window.onYouTubeIframeAPIReady();
`;
async function tvPage(run) {
  const { chromium } = require('playwright');
  const srv = server();
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const b = await chromium.launch();
  try {
    const pg = await b.newPage();
    const errors = []; pg.on('pageerror', (e) => errors.push(e.message));
    await pg.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await pg.route('https://www.youtube.com/iframe_api', (r) => r.fulfill({ contentType: 'text/javascript', body: FAKE }));
    await pg.goto('http://127.0.0.1:' + srv.address().port + '/kids/danca-na-sala/?teste&tv=auto');
    await pg.waitForFunction(() => /^[A-HJ-NP-Z]{6}$/.test(document.getElementById('tvCodigo').textContent));
    await pg.waitForFunction(() => window.__yt && window.__yt.events);
    await pg.clock.install();
    await pg.evaluate(() => window.__state(1, 'a1'));          // first song playing
    await run(pg);
    assert.deepEqual(errors, []);
  } finally { await b.close(); srv.close(); }
}
const podium = (pg) => pg.evaluate(() => document.getElementById('tvFim').classList.contains('ativa'));
const pauses = (pg) => pg.evaluate(() => window.__yt.pauses);

test('CA-1: next song starts during the podium: no pause, podium hides by itself after 6 s', async () => {
  await tvPage(async (pg) => {
    await pg.evaluate(() => window.__state(0));               // song ended
    assert.equal(await podium(pg), true, 'podium shows when the song ends');
    await pg.clock.runFor(2000);
    await pg.evaluate(() => window.__state(1, 'b2'));          // YouTube moved on to the next song by itself
    assert.equal(await pauses(pg), 0, 'the game must not pause YouTube for the podium');
    assert.equal(await podium(pg), true, 'podium still showing 2 s after the end');
    await pg.clock.runFor(3500);
    assert.equal(await podium(pg), true, 'podium still showing 5.5 s after the end');
    await pg.clock.runFor(1000);
    assert.equal(await podium(pg), false, 'podium gone 6.5 s after the end');
    assert.equal(await pauses(pg), 0);
    assert.equal(await pg.evaluate(() => window.__yt.plays), 0, 'nothing to resume: the song was never paused');
  });
});

test('CA-2: next song starts after the podium time: podium hides at once, no pause', async () => {
  await tvPage(async (pg) => {
    await pg.evaluate(() => window.__state(0));
    await pg.clock.runFor(9000);
    assert.equal(await podium(pg), true, 'podium waits for the next song');
    await pg.evaluate(() => window.__state(1, 'b2'));
    assert.equal(await podium(pg), false, 'podium hides when the late song starts');
    assert.equal(await pauses(pg), 0);
  });
});

test('CA-3: last song: the podium stays', async () => {
  await tvPage(async (pg) => {
    await pg.evaluate(() => window.__state(0));
    await pg.clock.runFor(30000);
    assert.equal(await podium(pg), true);
    assert.equal(await pauses(pg), 0);
  });
});

test('CA-4: the YouTube state handler has no pause call', () => {
  const src = fs.readFileSync(path.join(root, 'danca-na-sala/app.js'), 'utf8');
  const a = src.indexOf('function tvYouTubeEstado'), z = src.indexOf('\nfunction ', a + 10);
  assert.ok(a > 0 && z > a);
  assert.ok(!/pauseVideo/.test(src.slice(a, z)), 'tvYouTubeEstado must never call pauseVideo');
});
