// Shared by the Dança na Sala watchers: a static server, a fake YouTube API and a TV page with a controllable clock.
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
// Served in place of https://www.youtube.com/iframe_api: counts what the game asks the player for; the test says
// which state the player is in and which video is playing.
const FAKE_YT = `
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
// Opens the TV side (?teste: no room server), with the fake player ready and the page clock under the test's control.
async function tvPage(run, opts) {
  const { chromium } = require('playwright');
  const srv = server();
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const b = await chromium.launch();
  try {
    const pg = await b.newPage(Object.assign({ locale: 'pt-BR' }, opts || {}));
    const errors = []; pg.on('pageerror', (e) => errors.push(e.message));
    // the test owns the page clock from before the page loads, so every timer the game starts obeys clock.runFor
    await pg.clock.install();
    await pg.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await pg.route('https://www.youtube.com/iframe_api', (r) => r.fulfill({ contentType: 'text/javascript', body: FAKE_YT }));
    await pg.goto('http://127.0.0.1:' + srv.address().port + '/kids/danca-na-sala/?teste&tv=auto');
    await pg.waitForFunction(() => /^[A-HJ-NP-Z]{6}$/.test(document.getElementById('tvCodigo').textContent));
    await pg.waitForFunction(() => window.__yt && window.__yt.events);
    // freeze the page clock: from here on time only moves when the test says so (clock.runFor)
    await pg.clock.pauseAt(new Date(Date.now() + 60000));
    await run(pg);
    return errors;
  } finally { await b.close(); srv.close(); }
}
module.exports = { root, server, FAKE_YT, tvPage };
