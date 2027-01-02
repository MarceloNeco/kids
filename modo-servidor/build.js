// Builds the host app (APK) with the free tools of the Ubuntu repositories and no Android Studio, then checks it (CA-8).
//   apt-get install aapt apksigner zipalign dalvik-exchange
//   android.jar: the classes and resources of Android 14 (org.robolectric:android-all 14-robolectric-10818077, Maven Central)
// Usage: node modo-servidor/build.js <android.jar> <copy of motor-pixel> <new work folder> <keystore> ; the password comes in HOST_KEY_PASS.
// The work folder must not exist yet: this program deletes nothing. The keystore is a secret: it never enters this repository.
'use strict';
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const [jar, pixel, work, key] = process.argv.slice(2).map((p) => path.resolve(p));
// The public fingerprint of the signature of the app: a version signed by another key does not install over the earlier one.
const SIGNED_BY = '08940bde1e7ab9fc07a0e5f7b85a57785646f448c433f2b5c7ffdd887f5d3655';
const app = path.join(__dirname, 'app/src/main'), root = path.join(__dirname, '..'), at = (...p) => path.join(work, ...p);
const run = (c, a, o) => execFileSync(c, a, Object.assign({ stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 64e6 }, o)).toString();

fs.mkdirSync(work); // stops here when the folder exists
for (const d of ['assets', 'gen', 'classes', 'res/drawable']) fs.mkdirSync(at(d), { recursive: true });
console.log(run('node', [path.join(__dirname, 'bundle.js'), pixel, at('assets')]).trim());
fs.cpSync(path.join(app, 'assets'), at('assets'), { recursive: true });
fs.copyFileSync(path.join(root, 'libs/qrcode.js'), at('assets/host/qrcode.js'));
fs.cpSync(path.join(app, 'res'), at('res'), { recursive: true });
fs.copyFileSync(path.join(root, 'icone-192.png'), at('res/drawable/icon.png'));

const manifest = path.join(app, 'AndroidManifest.xml'), java = path.join(app, 'java/br/com/solverone/bolinho/host');
run('aapt', ['package', '-f', '-m', '-J', at('gen'), '-M', manifest, '-S', at('res'), '-A', at('assets'), '-I', jar, '-0', 'arsc', '-F', at('bare.apk')]);
run('javac', ['-encoding', 'UTF-8', '--release', '8', '-Xlint:-options', '-cp', jar, '-d', at('classes'), ...fs.readdirSync(java).map((f) => path.join(java, f)), at('gen/br/com/solverone/bolinho/host/R.java')]);
run('dalvik-exchange', ['--dex', '--min-sdk-version=26', '--output=' + at('classes.dex'), at('classes')]);
run('aapt', ['add', at('bare.apk'), 'classes.dex'], { cwd: work });
run('zipalign', ['-p', '4', at('bare.apk'), at('aligned.apk')]);
run('apksigner', ['sign', '--ks', key, '--ks-pass', 'env:HOST_KEY_PASS', '--min-sdk-version', '26', '--out', at('host.apk'), at('aligned.apk')]);

// CA-8: what came out is what was asked
const inside = new Set(run('unzip', ['-Z1', at('host.apk')]).split('\n')), fail = [];
for (const l of fs.readFileSync(at('assets/files.txt'), 'utf8').split('\n')) { const f = 'assets/www' + l.slice(l.indexOf(' ') + 1); if (!inside.has(f)) fail.push('missing: ' + f); }
for (const f of ['classes.dex', 'assets/files.txt', 'assets/host/index.html', 'assets/host/host.js', 'assets/host/wifi.js', 'assets/host/qrcode.js']) if (!inside.has(f)) fail.push('missing: ' + f);
const asked = [...run('aapt', ['dump', 'permissions', at('host.apk')]).matchAll(/uses-permission: name='android\.permission\.([^']+)'/g)].map((m) => m[1]).sort();
const allowed = ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION', 'ACCESS_WIFI_STATE', 'CHANGE_WIFI_STATE', 'FOREGROUND_SERVICE', 'FOREGROUND_SERVICE_CONNECTED_DEVICE', 'INTERNET', 'NEARBY_WIFI_DEVICES', 'POST_NOTIFICATIONS', 'WAKE_LOCK'];
if (String(asked) !== String(allowed)) fail.push('permissions: ' + asked);
run('zipalign', ['-c', '-p', '4', at('host.apk')]);
if (!run('apksigner', ['verify', '--min-sdk-version', '26', '--print-certs', at('host.apk')]).includes(SIGNED_BY)) fail.push('signed by another key');
if (fail.length) { console.error(fail.slice(0, 20).join('\n')); process.exit(1); }
console.log(run('aapt', ['dump', 'badging', at('host.apk')]).split('\n').filter((l) => /^(package|sdkVersion|targetSdk|launchable|application-label:)/.test(l)).join('\n'));
console.log('ok: ' + (fs.statSync(at('host.apk')).size / 1e6).toFixed(1) + ' MB');
