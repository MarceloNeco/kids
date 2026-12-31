/* Baby care: what the living baby does on the mat and on the changer (docs/specs/bebe-prova-viva.md): breathes, blinks, looks,
   laughs when rubbed, kicks, roots for milk, turns away. No page here: the caller says what is near him, this gives the pose.
   Seconds, except where said. Points are of the painting (770 x 1400). */
(function (root) {
  'use strict';
  var LAUGH = 1, ROOT = 4, to = function (v, goal, dt, speed) { return v + (goal - v) * (1 - Math.exp(-dt * speed)); }, clamp = function (v) { return Math.max(-1, Math.min(1, v)); };
  root.BabyAlive = { create: function (calm) {
    var pose = { breath: 0, turn: 0, nod: 0, tilt: 0, hands: [[0, 0], [0, 0]], feet: [[0, 0], [0, 0]], gaze: [0, 0], face: { open: 0, smile: 0, blink: 0, laugh: 0, yawn: 0 } };
    var now = 0, laughTill = 0, smileTill = 0, yawnTill = 0, blinkAt = 1.6, breathing = 0, moves = [], idle = { look: [0, 0], next: 2, kick: 0, foot: 0, hand: 0, amount: 0 };
    var me = { pose: pose, face: 'awake', blinks: 0, frozen: false, step: step, rub: rub, still: function () { moves = []; }, kick: kick,
      smile: function (s) { smileTill = now + s; }, yawn: function () { yawnTill = now + 1.3; laughTill = 0; }, blink: function () { blinkAt = now; } };
    function kick(foot, hand, amount) { idle.kick = 1; idle.foot = foot; idle.hand = hand; idle.amount = amount; }
    // rubbing = a long way that goes nowhere: back and forth or in circles, fast or slow; a straight line goes somewhere (screen points)
    function rub(x, y, d) {
      moves.push([now, d, x, y]); while (moves.length && now - moves[0][0] > .9) moves.shift();
      var way = moves.reduce(function (a, m) { return a + m[1]; }, 0), gone = Math.hypot(x - moves[0][2], y - moves[0][3]);
      if (way > 90 && way > gone * 1.5 || now < laughTill && way > 12) { laughTill = now + LAUGH; yawnTill = 0; }
    }
    function mood(s) {
      if (now < yawnTill) return 'yawn'; if (now < laughTill) return 'laugh'; if (s.offer === 'yes') return 'open'; if (now < smileTill) return 'smile';
      return s.hungry > ROOT && !s.see && (s.hungry - ROOT) % 3.4 < .8 ? 'open' : 'awake';
    }
    // s: see (what he looks at, or null), offer (something for the mouth is near: 'yes', 'no', or null), hungry and wet (seconds waiting, or 0), wrapped
    function step(dt, s) {
      now += dt; var f = mood(s), F = pose.face, q = 15, frozen = me.frozen; me.face = f;
      F.open = to(F.open, f === 'open' ? 1 : 0, dt, q); F.laugh = to(F.laugh, f === 'laugh' ? 1 : 0, dt, q); F.yawn = to(F.yawn, f === 'yawn' ? 1 : 0, dt, 9); F.smile = to(F.smile, f === 'smile' ? 1 : 0, dt, 10);
      var lid = 0, b = now - blinkAt; if (!frozen) { if (b > .3) { me.blinks++; blinkAt = now + 1.8 + Math.random() * 3.2; } else if (b > 0) lid = b < .07 ? b / .07 : b < .13 ? 1 : 1 - (b - .13) / .17; }
      F.blink = lid > 0 ? lid : to(F.blink, 0, dt, 12);
      var g, eye = root.BabyArt.MAP.look; if (s.see) g = [clamp((s.see[0] - eye[0]) / eye[2]), clamp((s.see[1] - eye[1]) / eye[2])];
      else { if (now > idle.next && !calm) { idle.next = now + 1.4 + Math.random() * 2.6; idle.look = Math.random() < .45 ? [0, 0] : [Math.random() * 1.5 - .75, Math.random() - .5]; } g = idle.look; }
      var turn = g[0] * .3, nod = g[1] * .25, tilt = 0;
      if (s.offer === 'no') { turn = s.see && s.see[0] < root.BabyArt.MAP.mouth[0] - 9 ? 1 : -1; nod = -.2; tilt = turn * .05; g = [turn * .95, -.25]; }
      else if (f === 'laugh') { tilt = Math.sin(now * 13) * .022; nod = -.25 + Math.sin(now * 13) * .2; } else if (f === 'yawn') nod = -.45;
      else if (s.hungry > ROOT && !s.see && !calm) turn = Math.sin((s.hungry - ROOT) * 1.85) * .55;
      if (frozen) { g = [0, 0]; turn = nod = tilt = 0; } if (s.wrapped) { turn *= .6; tilt = 0; }
      pose.gaze[0] = to(pose.gaze[0], g[0], dt, 13); pose.gaze[1] = to(pose.gaze[1], g[1], dt, 13);
      pose.turn = to(pose.turn, turn, dt, 7); pose.nod = to(pose.nod, nod, dt, f === 'laugh' ? 22 : 7); pose.tilt = to(pose.tilt, tilt, dt, f === 'laugh' ? 22 : 6);
      breathing += dt * (f === 'laugh' ? 9 : 2.7); pose.breath = frozen ? 0 : Math.sin(breathing) * (calm ? .8 : 1);
      if (!calm && idle.kick <= 0 && Math.random() < dt * (s.wet > ROOT ? 1.6 : .32)) kick(Math.random() < .5 ? 0 : 1, Math.random() < .5 ? 0 : 1, s.wet > ROOT ? .8 : .35 + Math.random() * .4);
      idle.kick = Math.max(0, idle.kick - dt * 1.5); var k = frozen || s.wrapped ? 0 : Math.sin((1 - idle.kick) * Math.PI) * idle.amount, wave = f === 'laugh' && !frozen && !s.wrapped ? 1 : 0, wants = s.offer === 'yes' ? 1 : 0;
      for (var i = 0; i < 2; i++) {
        var side = i ? 1 : -1, foot = (idle.foot === i ? k : 0) + wave * (.4 + .5 * Math.sin(now * 12 + i * 2.6)), hand = (idle.hand === i ? k * .7 : 0) + wave * (.4 + .4 * Math.sin(now * 14 + i * 2)) + wants * .9;
        if (calm) { foot *= .3; hand *= .3; } pose.feet[i][0] = to(pose.feet[i][0], side * 12 * foot, dt, 16); pose.feet[i][1] = to(pose.feet[i][1], (i ? 14 : 20) * foot, dt, 16);
        pose.hands[i][0] = to(pose.hands[i][0], side * 15 * hand, dt, 14); pose.hands[i][1] = to(pose.hands[i][1], -16 * hand, dt, 14);
      }
    }
    return me;
  } };
})(window);
