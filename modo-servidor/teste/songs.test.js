// Every game with songs really sounds for a guest of the host (spec docs/specs/modo-servidor.md, RN-3, CA-9).
// The guest's browser says there is a network, so the games try their recorded songs: at least one of each must be in the package.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), { open, cards } = require('./guest-util.js');
const all = JSON.parse(fs.readFileSync(path.join(__dirname, '../../musicas/catalogo.json'), 'utf8')), list = Array.isArray(all) ? all : all.musicas || all.songs;
// the 3D versions play the songs of the game they come from
const WITH = new Set(list.filter((m) => m.use !== 'retired').flatMap((m) => m.games || []).concat('vruuum-3d', 'meu-amiguinho-3d'));
let H; test.before(async () => { H = await open(['--autoplay-policy=no-user-gesture-required']); }); test.after(async () => { if (H) await H.close(); });
async function sounds(url) {
  const ctx = await H.guest(), pg = await ctx.newPage();
  // a song that moves: its clock goes on, and it is one of the folder of songs (not a short effect)
  await pg.addInitScript(() => { window.__songs = []; const p = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (!window.__songs.includes(this)) window.__songs.push(this); return p.call(this); }; });
  await pg.goto(url); await pg.waitForTimeout(1200);
  const ok = async () => pg.evaluate(() => window.__songs.some((a) => !a.paused && a.currentTime > 0.3 && a.duration > 20));
  for (let i = 0; i < 24; i++) { if (await ok()) { await ctx.close(); return true; } if (i === 1 || i === 6) await pg.mouse.click(192, 5); await pg.waitForTimeout(500); }
  await ctx.close(); return false;
}
test('CA-9 every game with songs, and the radio of the shelf, play a recorded song for a guest', async () => {
  const ctx = await H.guest(), games = (await cards(await ctx.newPage(), H.base)).filter((g) => WITH.has(g.id)).map((g) => ({ id: g.id, url: new URL(g.url, H.base + '/kids/').href })); await ctx.close();
  assert.ok(games.length >= 18, 'games with songs: ' + games.map((g) => g.id)); games.push({ id: 'shelf', url: H.base + '/kids/' }); const silent = [];
  for (let i = 0; i < games.length; i += 4) await Promise.all(games.slice(i, i + 4).map(async (g) => { if (!(await sounds(g.url))) silent.push(g.id); }));
  assert.deepStrictEqual(silent, []);
});
