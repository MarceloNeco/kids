// Which address the guests open (spec docs/specs/modo-servidor.md, RN-11, CA-7). No browser.
const test = require('node:test'), assert = require('node:assert'), { execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const SRC = path.join(__dirname, '../app/src/main/java/br/com/solverone/bolinho/host/Address.java');
test('CA-7 the address of the network that has just appeared; else one of a local network; never mobile data', () => {
  const cls = fs.mkdtempSync(path.join(os.tmpdir(), 'host-address-'));
  try {
    execFileSync('javac', ['--release', '8', '-Xlint:-options', '-d', cls, SRC, path.join(__dirname, 'PickAddress.java')], { stdio: ['ignore', 'ignore', 'inherit'] });
    const cases = [
      ['rmnet0=10.20.30.40', 'rmnet0=10.20.30.40,swlan0=192.168.43.1', '192.168.43.1'],          // mobile data on, the network of the app appears
      ['wlan0=192.168.0.7', 'wlan0=192.168.0.7,ap0=192.168.153.1', '192.168.153.1'],              // at home on Wi-Fi, and the network of the app
      ['-', 'wlan1=10.215.3.1', '10.215.3.1'],                                                    // some phones use 10.x for it
      ['rmnet0=10.20.30.40,swlan0=192.168.43.1', 'rmnet0=10.20.30.40,swlan0=192.168.43.1', '192.168.43.1'],   // the hotspot of the phone was already on
      ['rmnet0=10.20.30.40,wlan0=192.168.0.7', 'rmnet0=10.20.30.40,wlan0=192.168.0.7', '192.168.0.7'],        // only the Wi-Fi of the house
      ['wlan0=192.168.0.7,ap0=192.168.43.1', 'wlan0=192.168.0.7,ap0=192.168.43.1', '192.168.43.1'],           // both: the network the phone gives
      ['rmnet0=10.20.30.40', 'rmnet0=10.20.30.40', 'null'], ['rmnet0=10.1.1.1', 'rmnet0=10.1.1.1,ccmni1=10.9.9.9,tun0=10.8.0.2,lo=127.0.0.1', 'null'], ['-', '-', 'null'],
      // mobile data of other chips, which may come at the same moment as the network of the app
      ['seth_lte0=10.20.30.40,wlan0=192.168.0.7', 'seth_lte0=10.20.30.40,wlan0=192.168.0.7', '192.168.0.7'], ['sipa_eth0=10.9.9.9', 'sipa_eth0=10.9.9.9', 'null'], ['wlan0=192.168.0.7', 'seth_lte0=10.20.30.40,ap0=192.168.49.1', '192.168.49.1'],
      ['-', 'usb_rmnet0=10.1.1.1,pdp0=10.1.1.2,ppp0=10.1.1.3,wwan0=10.1.1.4', 'null'],
      // a name never seen comes too: the network that phones offer goes first
      ['-', 'odd0=10.1.1.1,ap0=192.168.49.1', '192.168.49.1']];
    const out = execFileSync('java', ['-cp', cls, 'PickAddress', ...cases.flatMap((c) => c.slice(0, 2))]).toString().trim().split(/\r?\n/);
    cases.forEach((c, i) => assert.strictEqual(out[i].split(' ')[0], c[2], c[0] + ' → ' + c[1]));
    // the network of the house left and the one of the app came: as many as before, and still the new one is seen; the one of the house is never taken for it
    const line = (b, a) => execFileSync('java', ['-cp', cls, 'PickAddress', b, a]).toString().trim();
    assert.strictEqual(line('wlan0=192.168.0.7', 'swlan0=192.168.43.1'), '192.168.43.1 192.168.43.1 192.168.43.1');
    assert.strictEqual(line('wlan0=192.168.0.7', 'wlan0=192.168.0.7'), '192.168.0.7 null null');
  } finally { fs.rmSync(cls, { recursive: true, force: true }); }
});
