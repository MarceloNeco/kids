// Compiles the Java server of the host app and starts it over a folder (used by server.test.js and games.test.js).
const { execFileSync, spawn } = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
const SRC = path.join(__dirname, '../app/src/main/java/br/com/solverone/bolinho/host/HostServer.java');
exports.start = async function (folder) {
  const cls = fs.mkdtempSync(path.join(os.tmpdir(), 'host-classes-'));
  execFileSync('javac', ['-encoding', 'UTF-8', '--release', '8', '-Xlint:-options', '-d', cls, SRC, path.join(__dirname, 'Run.java')], { stdio: ['ignore', 'ignore', 'inherit'] });
  const p = spawn('java', ['-Dfile.encoding=UTF-8', '-cp', cls, 'Run', folder], { stdio: ['pipe', 'pipe', 'inherit'] });
  const port = await new Promise((ok, no) => { let t = ''; p.stdout.on('data', (d) => { t += d; const m = /PORT (\d+)/.exec(t); if (m) ok(+m[1]); }); p.on('exit', () => no(new Error('the server did not start'))); });
  return { port, stop: () => { p.stdin.write('x'); p.stdin.end(); fs.rmSync(cls, { recursive: true, force: true }); } };
};
