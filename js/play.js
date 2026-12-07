/* Little games for the blog: rock-paper-scissors at the end of posts, a punchable face on About.
 * The hands are the ones from Throw Down. No dependencies. */
(function () {
  var INK = '#1E1E24';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var uidN = 0;

  /* ---------- Hands (ported from Throw Down's Hand.tsx) ---------- */
  var SHAPES = {
    rockBody: '<path d="M32 100 H88 V160 H32 Z"/><path d="M18 68 Q18 48 38 48 H82 Q102 48 102 68 V88 Q102 108 88 114 H32 Q18 108 18 88 Z"/><rect x="20" y="24" width="21" height="40" rx="10.5"/><rect x="41" y="17" width="21" height="40" rx="10.5"/><rect x="62" y="19" width="21" height="40" rx="10.5"/><rect x="82" y="30" width="20" height="44" rx="10"/>',
    rockThumb: '<path d="M18 58 H71 A11 11 0 0 1 71 80 H18 Z"/>',
    paperBody: '<path d="M32 100 H88 V160 H32 Z"/><rect x="14" y="56" width="21" height="46" rx="10.5" transform="rotate(-18 30 100)"/><path d="M24 62 H96 V96 Q96 116 80 118 H40 Q24 116 24 96 Z"/><rect x="24" y="24" width="18" height="58" rx="9"/><rect x="42" y="8" width="18" height="70" rx="9"/><rect x="60" y="14" width="18" height="64" rx="9"/><rect x="78" y="32" width="18" height="50" rx="9"/>',
    scissorsBody: '<path d="M32 100 H88 V160 H32 Z"/><path d="M18 68 Q18 48 38 48 H82 Q102 48 102 68 V88 Q102 108 88 114 H32 Q18 108 18 88 Z"/><rect x="22" y="4" width="21" height="68" rx="10.5" transform="rotate(-11 32 68)"/><rect x="46" y="2" width="21" height="70" rx="10.5" transform="rotate(11 56 68)"/>',
    scissorsCurled: '<rect x="64" y="40" width="20" height="36" rx="10"/><rect x="83" y="46" width="19" height="34" rx="9.5"/>',
    scissorsThumb: '<path d="M18 64 H73 A11 11 0 0 1 73 86 H18 Z"/>'
  };

  function hand(kind, cuffColor) {
    var u = 'pl' + (uidN++);
    var body = kind === 'rock' ? SHAPES.rockBody : kind === 'paper' ? SHAPES.paperBody : SHAPES.scissorsBody;
    var second = kind === 'rock' ? SHAPES.rockThumb : kind === 'scissors' ? SHAPES.scissorsCurled : '';
    var third = kind === 'scissors' ? SHAPES.scissorsThumb : '';
    function outlined(sh) { return '<g fill="' + INK + '" stroke="' + INK + '" stroke-width="10" stroke-linejoin="round">' + sh + '</g><g fill="#fff">' + sh + '</g>'; }
    function shaded(id) { return '<rect x="-10" y="0" width="140" height="160" fill="url(#' + u + 'd)" mask="url(#' + u + 'm)" clip-path="url(#' + id + ')"/>'; }
    function lines(arr) { return '<g fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round">' + arr.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</g>'; }
    function cuff(x) { return '<rect x="' + x + '" y="112" width="66" height="44" rx="6" style="fill:' + cuffColor + '" stroke="' + INK + '" stroke-width="5"/>'; }
    var defs = '<defs><pattern id="' + u + 'd" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.05" fill="' + INK + '"/><circle cx="4.5" cy="4.5" r="1.05" fill="' + INK + '"/></pattern>' +
      '<linearGradient id="' + u + 'g" x1="0" y1="0" x2="1" y2="0.35"><stop offset="0.45" stop-color="#fff" stop-opacity="0"/><stop offset="0.72" stop-color="#fff" stop-opacity="0.45"/><stop offset="1" stop-color="#fff"/></linearGradient>' +
      '<mask id="' + u + 'm" maskUnits="userSpaceOnUse" x="-10" y="0" width="140" height="160"><rect x="-10" y="0" width="140" height="160" fill="url(#' + u + 'g)"/></mask>' +
      '<clipPath id="' + u + 'c0">' + body + '</clipPath><clipPath id="' + u + 'c1">' + second + '</clipPath><clipPath id="' + u + 'c2">' + third + '</clipPath></defs>';
    var art;
    if (kind === 'rock') art = outlined(body) + shaded(u + 'c0') + lines(['M41 36 V58', 'M62 34 V58', 'M82 44 V62']) + outlined(second) + shaded(u + 'c1') + lines(['M60 80 V90']) + cuff(27);
    else if (kind === 'paper') art = '<g transform="translate(7 0)">' + outlined(body) + shaded(u + 'c0') + lines(['M42 34 V66', 'M60 28 V66', 'M78 44 V68', 'M40 80 Q52 92 44 106']) + cuff(20) + '</g>';
    else art = outlined(body) + shaded(u + 'c0') + outlined(second) + shaded(u + 'c1') + lines(['M83 54 V70']) + outlined(third) + shaded(u + 'c2') + lines(['M62 86 V96']) + cuff(27);
    return '<svg class="hand-svg" viewBox="0 0 120 140" role="img" aria-label="' + kind + '">' + defs + art + '</svg>';
  }

  /* ---------- Helpers ---------- */
  function store(key, val) {
    try { if (val === undefined) return JSON.parse(localStorage.getItem(key)); localStorage.setItem(key, JSON.stringify(val)); } catch (e) { return null; }
  }
  function screenFlash() {
    if (reduced) return;
    document.documentElement.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
  }
  function fire(strength) { if (window.doomFire && !reduced) window.doomFire.burst(strength); }
  function restart(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  // Shared count: GET/POST <api>?k=<key>. Without an api it quietly stays local.
  function Counter(api, key) {
    var url = api ? api.replace(/\/$/, '') + '/?k=' + encodeURIComponent(key) : null;
    return {
      load: function (cb) {
        if (!url) return;
        fetch(url).then(function (r) { return r.json(); }).then(function (d) { if (typeof d.count === 'number') cb(d.count); }).catch(function () {});
      },
      hit: function (cb, n) {
        if (!url) return;
        fetch(url + (n > 1 ? '&n=' + n : ''), { method: 'POST' }).then(function (r) { return r.json(); }).then(function (d) { if (typeof d.count === 'number') cb(d.count); }).catch(function () {});
      }
    };
  }

  /* ---------- Rock, paper, scissors ---------- */
  function initThrow(root) {
    var kinds = ['rock', 'paper', 'scissors'];
    var beats = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
    var you = root.querySelector('.throw-you'), blog = root.querySelector('.throw-blog');
    var call = root.querySelector('.throw-call'), tallyEl = root.querySelector('.throw-tally'), sharedEl = root.querySelector('.throw-shared');
    var arena = root.querySelector('.throw-arena'), picks = root.querySelectorAll('.throw-pick');
    var counter = Counter(root.getAttribute('data-api'), 'throw/' + root.getAttribute('data-key'));
    var tally = store('throw:tally') || { w: 0, l: 0, d: 0 };
    var busy = false, timers = [];

    function setHands(a, b) { you.innerHTML = hand(a, 'var(--mint)'); blog.innerHTML = hand(b, 'var(--cuff-b)'); }
    function showTally() { tallyEl.textContent = 'You ' + tally.w + ' · Blog ' + tally.l + ' · Draws ' + tally.d; }
    function say(text, cls) { call.textContent = text; call.className = 'throw-call ' + (cls || ''); restart(call, 'slam'); }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

    function play(choice) {
      if (busy) return;
      busy = true;
      picks.forEach(function (b) { b.disabled = true; b.classList.toggle('chosen', b.dataset.kind === choice); });
      var mine = choice, theirs = kinds[Math.floor(Math.random() * 3)];
      arena.classList.remove('revealed', 'win', 'lose', 'draw', 'impact');
      setHands('rock', 'rock');
      var step = reduced ? 150 : 380;
      arena.classList.add('shaking');
      say('Rock…'); later(function () { say('Paper…'); }, step); later(function () { say('Scissors…'); }, step * 2);
      later(function () {
        arena.classList.remove('shaking');
        setHands(mine, theirs);
        var result = mine === theirs ? 'draw' : beats[mine] === theirs ? 'win' : 'lose';
        arena.classList.add('revealed', result);
        restart(arena, 'impact');
        screenFlash();
        say(result === 'win' ? 'You win!' : result === 'lose' ? 'Blog wins!' : 'Draw!', result);
        fire(result === 'win' ? 3 : result === 'lose' ? 1 : 2);
        if (result === 'win') tally.w++; else if (result === 'lose') tally.l++; else tally.d++;
        store('throw:tally', tally); showTally();
        counter.hit(function (n) { sharedEl.textContent = n + (n === 1 ? ' throw' : ' throws') + ' so far, by everyone'; });
        later(function () { busy = false; picks.forEach(function (b) { b.disabled = false; b.classList.remove('chosen'); }); }, reduced ? 100 : 900);
      }, step * 3);
    }

    picks.forEach(function (b) {
      b.innerHTML = '<span class="pick-hand">' + hand(b.dataset.kind, 'var(--mint)') + '</span><span class="pick-label">' + b.dataset.kind + '</span>';
      b.addEventListener('click', function () { play(b.dataset.kind); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      var t = e.target && e.target.tagName; if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return;
      var k = { r: 'rock', p: 'paper', s: 'scissors' }[e.key.toLowerCase()];
      if (k) play(k);
    });
    setHands('rock', 'rock'); showTally();
    counter.load(function (n) { sharedEl.textContent = n + (n === 1 ? ' throw' : ' throws') + ' so far, by everyone'; });
  }

  /* ---------- Punchable face (original pixel art, Doom-status-bar style) ---------- */
  var SKIN = '#d9a07a', SKIN_D = '#b97c58', HAIR = '#4a2c17', BLOOD = '#a8161a';
  function rect(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>'; }

  // state: 'idle' | 'ouch' | 'dead'; look: -1, 0, 1; level 0..4 (damage); grin: bool
  function face(state, look, level, grin) {
    var s = '';
    s += rect(3, 4, 18, 22, SKIN);                 // head
    s += rect(4, 26, 16, 2, SKIN_D);               // chin shade
    s += rect(2, 2, 20, 4, HAIR) + rect(2, 6, 3, 6, HAIR) + rect(19, 6, 3, 6, HAIR) + rect(5, 6, 14, 1, HAIR); // hair + sideburns
    s += rect(11, 14, 2, 5, SKIN_D) + rect(10, 18, 4, 1, SKIN_D);                 // nose
    s += rect(15, 18, 1, 1, '#4a2a16');                                           // square mole, right of the nose base
    var angry = state === 'ouch' ? 1 : 0;
    s += rect(5, 8 + angry, 5, 1, HAIR) + rect(14, 8 + angry, 5, 1, HAIR);        // brows
    if (state === 'dead') {
      [[6, 10], [15, 10]].forEach(function (p) { s += rect(p[0], p[1], 1, 1, HAIR) + rect(p[0] + 3, p[1], 1, 1, HAIR) + rect(p[0] + 1, p[1] + 1, 2, 1, HAIR) + rect(p[0], p[1] + 2, 1, 1, HAIR) + rect(p[0] + 3, p[1] + 2, 1, 1, HAIR); });
    } else if (state === 'ouch') {
      s += rect(6, 11, 4, 1, HAIR) + rect(14, 11, 4, 1, HAIR);                   // squeezed eyes
    } else {
      s += rect(6, 10, 4, 2, '#fff') + rect(14, 10, 4, 2, '#fff');              // whites
      s += rect(7 + look, 10, 2, 2, '#6b3a1a') + rect(15 + look, 10, 2, 2, '#6b3a1a'); // brown eyes
    }
    if (state === 'dead') s += rect(8, 21, 8, 1, HAIR) + rect(7, 22, 1, 1, HAIR) + rect(16, 22, 1, 1, HAIR);
    else if (state === 'ouch') s += rect(8, 20, 8, 4, '#3a0d0d') + rect(9, 20, 6, 1, '#fff');
    else if (grin) s += rect(7, 20, 10, 3, '#3a0d0d') + rect(8, 20, 8, 1, '#fff');
    else s += rect(8, 21, 8, 1, '#7a2f22');
    // damage
    if (level >= 1) s += rect(6, 5, 1, 4, BLOOD) + rect(7, 8, 1, 2, BLOOD);
    if (level >= 2) s += rect(15, 15, 4, 1, BLOOD) + rect(17, 16, 2, 3, BLOOD);
    if (level >= 3) s += rect(4, 12, 2, 8, BLOOD) + rect(13, 5, 3, 2, BLOOD) + rect(10, 24, 5, 2, BLOOD);
    if (level >= 4) s += rect(8, 14, 3, 1, BLOOD) + rect(5, 18, 4, 4, BLOOD) + rect(14, 21, 3, 5, BLOOD);
    return '<svg class="face-svg" viewBox="0 0 24 30" shape-rendering="crispEdges" role="img" aria-label="A grumpy pixel-art face">' + s + '</svg>';
  }

  /* Sounds, synthesised with Web Audio (no files). Starts on the first punch, a user gesture. */
  var audio = (function () {
    var ctx = null, noiseBuf = null;
    function ready() {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
        ctx = new AC();
        noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.12), ctx.sampleRate);
        var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    function tone(type, f0, f1, dur, vol, delay) {
      var t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
    }
    function noise(dur, vol, delay) {
      var t = ctx.currentTime + (delay || 0), n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      n.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = 1500;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      n.connect(f); f.connect(g); g.connect(ctx.destination); n.start(t); n.stop(t + dur);
    }
    return {
      punch: function () { if (!ready()) return; tone('sine', 190, 45, 0.14, 0.55); noise(0.09, 0.4); },   // thump + smack
      hurt: function () { if (!ready()) return; tone('square', 230 + Math.random() * 90, 95, 0.16, 0.09, 0.03); }, // grunt
      dead: function () { if (!ready()) return; tone('sawtooth', 320, 50, 0.7, 0.12, 0.05); noise(0.25, 0.25, 0.05); },
      revive: function () { if (!ready()) return; tone('square', 330, 660, 0.12, 0.07); tone('square', 495, 990, 0.12, 0.07, 0.12); }
    };
  })();

  function initFace(root) {
    var stage = root.querySelector('.face-stage'), faceEl = root.querySelector('.face-face'), fist = root.querySelector('.face-fist');
    var health = root.querySelector('.face-health'), bar = root.querySelector('.face-bar i'), punchesEl = root.querySelector('.face-punches'), sharedEl = root.querySelector('.face-shared');
    var soundBtn = root.querySelector('.face-sound');
    var counter = Counter(root.getAttribute('data-api'), 'face');
    var hp = 100, level = 0, look = 0, punches = store('face:punches') || 0, dead = false, lastPunch = 0, calmTimer = null, pending = 0, flushTimer = null;
    var soundOn = store('face:sound') !== false;
    fist.innerHTML = hand('rock', 'var(--mint)');

    function draw(state, grin) { faceEl.innerHTML = face(state || 'idle', look, level, grin); }
    function showStats() {
      health.textContent = 'Health ' + hp + '%'; bar.style.width = hp + '%';
      punchesEl.textContent = punches + (punches === 1 ? ' punch' : ' punches') + ' thrown';
    }
    function showSound() { soundBtn.textContent = 'Sound: ' + (soundOn ? 'on' : 'off'); soundBtn.setAttribute('aria-pressed', String(soundOn)); }
    setInterval(function () {
      if (dead || calmTimer) return;
      look = [-1, 0, 1][Math.floor(Math.random() * 3)]; draw('idle', hp === 100 && Math.random() < 0.2);
    }, 1100);

    // Every punch comes from a different direction: left, right, above, below and the diagonals,
    // with a little random jitter. 0 deg is the right, angles go clockwise (screen coordinates).
    var DIRS = [180, 0, 225, 315, 135, 45, 90, 270], lastDir = -1;
    function aim() {
      var i; do { i = Math.floor(Math.random() * DIRS.length); } while (i === lastDir);
      lastDir = i;
      var phi = (DIRS[i] + (Math.random() * 24 - 12)) * Math.PI / 180;
      var u = parseFloat(getComputedStyle(document.documentElement).fontSize) || 18;
      var c = Math.cos(phi), n = Math.sin(phi);
      function px(v) { return Math.round(v) + 'px'; }
      var st = stage.style;
      st.setProperty('--sx', px(c * 12 * u)); st.setProperty('--sy', px(n * 12 * u));        // start, off the face
      st.setProperty('--ix', px(c * 5.6 * u)); st.setProperty('--iy', px(n * 5.6 * u));      // where it lands
      st.setProperty('--rot', (phi * 180 / Math.PI - 90).toFixed(1) + 'deg');                  // fingers point at the face
      st.setProperty('--fx', px(c * 3 * u)); st.setProperty('--fy', px(n * 3 * u));          // impact flash
      st.setProperty('--kx', px(-c * 18)); st.setProperty('--ky', px(-n * 18)); st.setProperty('--kr', (c > 0 ? -6 : 6) + 'deg'); // recoil, away from the fist
    }

    // Punches can come as fast as you can click: each one restarts the animation, at most one per 90 ms.
    function punch() {
      var now = Date.now();
      if (dead || now - lastPunch < 90) return;
      lastPunch = now;
      punches++; store('face:punches', punches);
      pending++; clearTimeout(flushTimer);
      flushTimer = setTimeout(function () { var n = pending; pending = 0; counter.hit(function (c) { sharedEl.textContent = c + (c === 1 ? ' punch' : ' punches') + ' by everyone'; }, n); }, 800);
      aim();
      restart(stage, 'punching');
      if (soundOn) audio.punch();
      setTimeout(function () {                       // the moment of impact
        hp = Math.max(0, hp - 5); level = Math.min(4, Math.round((100 - hp) / 25));
        dead = hp === 0;
        draw(dead ? 'dead' : 'ouch');
        restart(faceEl, 'hit'); if (!reduced) fire(dead ? 3 : 1); showStats();
        if (soundOn) { if (dead) audio.dead(); else audio.hurt(); }
        if (dead) { setTimeout(revive, reduced ? 800 : 1800); screenFlash(); }
      }, reduced ? 0 : 90);
      clearTimeout(calmTimer);
      calmTimer = setTimeout(function () { calmTimer = null; if (!dead) { look = 0; draw('idle', false); } }, 450);
    }
    function revive() { hp = 100; level = 0; dead = false; look = 0; draw('idle', true); showStats(); if (soundOn) audio.revive(); }

    stage.addEventListener('pointerdown', function (e) { e.preventDefault(); punch(); });
    stage.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); punch(); } });
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.key.toLowerCase() === 'f') punch();
    });
    soundBtn.addEventListener('click', function () { soundOn = !soundOn; store('face:sound', soundOn); showSound(); });
    draw('idle', true); showStats(); showSound();
    counter.load(function (n) { sharedEl.textContent = n + (n === 1 ? ' punch' : ' punches') + ' by everyone'; });
  }

  document.querySelectorAll('.throw').forEach(initThrow);
  document.querySelectorAll('.face-box').forEach(initFace);
})();
