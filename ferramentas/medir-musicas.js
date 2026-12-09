// Measures every song in musicas/catalogo.json and writes the measured fields (spec docs/specs/catalogo-musicas.md):
// - id: fixed song code, ASCII lowercase; never changes nor gets reused, and does not depend on the folder
//   (two entries with the same id are the same song stored twice; the copy goes away when the files move);
// - durationS: length in seconds (ffprobe); loudnessLufs: integrated loudness in LUFS (ffmpeg ebur128).
// Measured, never typed. Needs ffmpeg/ffprobe. Run from the repository root after adding or changing a song:
//   node ferramentas/medir-musicas.js
const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const root = path.join(__dirname, '..');
const catFile = path.join(root, 'musicas/catalogo.json');
const cat = JSON.parse(fs.readFileSync(catFile, 'utf8'));

// the id comes from the file name; the Holizna copies in vruuum/ carry the author in front of the same song's name
const idOf = (file) => path.basename(file, '.mp3').replace(/^holizna-/, '');

function loudness(file) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', path.join(root, file), '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = r.stderr.match(/Integrated loudness:\s*\n\s*I:\s*(-?[\d.]+) LUFS/);
  if (!m) throw new Error('no loudness for ' + file);
  return parseFloat(m[1]);
}

cat.songs = cat.songs.map((s) => {
  const duration = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(root, s.file)], { encoding: 'utf8' }));
  const { file, ...rest } = s;
  delete rest.id; delete rest.durationS; delete rest.loudnessLufs;
  return { id: idOf(file), file, ...rest, durationS: Math.round(duration * 10) / 10, loudnessLufs: loudness(file) };
});
fs.writeFileSync(catFile, JSON.stringify(cat, null, 2) + '\n');
console.log(cat.songs.length + ' songs measured; ' + new Set(cat.songs.map((s) => s.id)).size + ' different songs');
