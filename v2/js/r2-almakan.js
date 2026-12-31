/* مَعْلَم — دراسة «المكان الجديد».
   trail(): كل .wk-st محطة على نفس القاعدة، وهو واقف على الأرض بيقدّمها، والسكرول بيبدّل بينهم (رايح وراجع).
   كل محطة ليها تايم لاين في BUILD: من 0 لـ1 وهي بتوصل، وبعدها ثانية لكل خطوة كلام (data-beats).
   gate(): مشهد البوابة في صفحة المشروع. */
(function () {
  'use strict';
  var M = window.MALAM, main = document.querySelector('main.wk'); if (!M || !main || !window.HX) return;
  var root = document.documentElement, $ = M.$, $$ = M.$$;
  var c01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, smooth = function (u) { u = c01(u); return u * u * (3 - 2 * u); }, stroll = function (u) { u = c01(u); return 0.45 * u + 0.55 * smooth(u); };
  var tall = window.matchMedia('(min-height: 580px)');
  if (root.classList.contains('mo') && window.gsap && window.ScrollTrigger && !M.reduce.matches && tall.matches) root.classList.add('wk-on');

  /* ───────── اللي بيحصل في كل محطة ───────── */
  function base(tl, el, b) {
    var cloth = $('.wk-show > .wk-flag .wk-cloth', el), three = $('.wk-3d', el), beam = $('.wk-beam', el), sheen = $('.wk-sheen', el), pan = $$('.wk-pan', el);
    // العلم بيتفرد من عند العمود أول ما يقرّب
    if (cloth) tl.fromTo(cloth, { scaleX: 0.06, skewY: 26 }, { scaleX: 1.04, skewY: -3, duration: 0.62, ease: 'power2.out' }, 0.38).to(cloth, { scaleX: 1, skewY: 0, duration: 0.4, ease: 'sine.inOut' }, 1).to(cloth, { skewY: 2.4, scaleX: 0.975, duration: b * 0.5, ease: 'sine.inOut' }, 1.4).to(cloth, { skewY: -1.2, scaleX: 1, duration: b * 0.4, ease: 'sine.inOut' }, 1.4 + b * 0.5);
    if (three) tl.fromTo(three, { y: function () { return three.offsetHeight * 0.34; }, scale: 0.8 }, { y: 0, scale: 1, duration: 0.85, ease: 'power3.out' }, 0.25);
    if (beam && three) tl.fromTo(beam, { opacity: 0, scaleY: 0.2, transformOrigin: '50% 100%' }, { opacity: 0.8, scaleY: 1, duration: 0.6, ease: 'power2.out' }, 0.3);
    if (sheen) tl.fromTo(sheen, { xPercent: 0 }, { xPercent: 700, duration: 1, ease: 'sine.inOut' }, 0.62);
    if (pan.length) tl.fromTo(pan, { xPercent: -5.5, yPercent: 4 }, { xPercent: 5.5, yPercent: -4, duration: 1 + b, ease: 'none' }, 0);
  }
  var BUILD = {
    paper: function (tl, el) {
      var s = {}; ['folder', 'letter', 'ribbon', 'cardb', 'card'].forEach(function (k) { s[k] = $('.ak-sheet--' + k, el); });
      var Z = { folder: 26, letter: 74, ribbon: 20, cardb: 46, card: 92 };
      tl.fromTo($('.ak-plane', el), { rotationX: 62, rotationZ: -46 }, { rotationX: 44, rotationZ: -20, duration: 2, ease: 'sine.inOut' }, 0);
      Object.keys(s).forEach(function (k, i) {
        tl.fromTo(s[k], { z: 420, xPercent: -30 + i * 14 }, { z: Z[k], xPercent: 0, duration: 0.8, ease: 'power3.out' }, 0.4 + i * 0.1).fromTo(s[k], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'none' }, 0.4 + i * 0.1)
          .to(s[k], { z: Z[k] * 1.35, duration: 0.8, ease: 'sine.inOut' }, 1.25)
          .fromTo($('i', s[k]), { opacity: 0.25 }, { opacity: 1, duration: 0.8, ease: 'power2.out' }, 0.4 + i * 0.1);
      });
    },
    // اللوحتين بيطلعوا من الصورة، والحيطة اللي وراهم بتفضى منهم في نفس اللحظة
    boards: function (tl, el) {
      tl.fromTo($('.wk-wall', el), { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'none' }, 0.68).fromTo($$('.ak-ad', el), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, ease: 'none' }, 0.56);
      $$('.ak-ad', el).forEach(function (a, i) { tl.fromTo(a, { z: 0, scale: 0.94 }, { z: 100, yPercent: -7, scale: 1.24, duration: 1.1, ease: 'power2.out' }, 0.6 + i * 0.2).fromTo($('i', a), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power1.in' }, 0.7 + i * 0.3); });
    },
    wear: function (tl, el) {
      tl.fromTo($('.ak-v2', el), { xPercent: -34, scale: 0.86, autoAlpha: 0 }, { xPercent: 0, scale: 1, autoAlpha: 1, duration: 0.9, ease: 'power3.out' }, 0.4).fromTo($('.ak-v1', el), { xPercent: 14, scale: 0.94 }, { xPercent: 0, scale: 1, duration: 1, ease: 'power3.out' }, 0.25)
        .fromTo($('.ak-badge', el), { yPercent: -190, rotation: -24 }, { yPercent: 0, rotation: 7, duration: 0.6, ease: 'power2.out' }, 0.8).to($('.ak-badge', el), { rotation: -5, duration: 0.3, ease: 'sine.inOut' }, 1.4).to($('.ak-badge', el), { rotation: 0, duration: 0.3, ease: 'sine.inOut' }, 1.7);
    },
    screen: function (tl, el) { tl.fromTo($('.ak-lap', el), { z: -10, yPercent: 26, scale: 0.72, autoAlpha: 0 }, { z: 96, yPercent: 0, scale: 1, autoAlpha: 1, duration: 0.95, ease: 'power3.out' }, 0.55).to($('.ak-lap', el), { yPercent: -5, duration: 0.5, ease: 'sine.inOut' }, 1.5); },
    // العيلة كلها بتتجمّع حوالين البوابة، وكل مخرج بينوّر اسمه لما قطعته تنزل
    gave: function (tl, el) {
      ['g', 'v', 'ad', 'l', 'b', 'c'].forEach(function (k, i) {
        var e = $('.ak-f--' + k, el), dir = { v: [-70, 20], ad: [70, 10], l: [-90, 40], b: [-60, 90], c: [60, 110], g: [0, 40] }[k];
        tl.from(e, { xPercent: dir[0], yPercent: dir[1], scale: 0.6, duration: 0.75, ease: 'power3.out' }, 0.5 + i * 0.24).fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'none' }, 0.5 + i * 0.24);
      });
    },
    next: function () {}
  };

  function trail(sec, env) {
    var c = env.c, desk = c.desk, key = sec.getAttribute('data-trail'), stage = $('.wk-stage', sec), all = $$('.wk-st', sec), me = $('.wk-me', sec), tag = $('.wk-tag', sec), word = $('span', tag);
    var world = $('.wk-world', sec), sun = $('.wk-sun', sec), dots = $$('.wk-dots', sec);
    var W = 1, L = 1, D = 0, P = { v: 0 }, st = [], SEG = [], TOT = 1, WALK = desk ? 0.62 : 0.6, BEAT = desk ? 0.5 : 0.62, at = -1, clean = [], said = '';
    all.forEach(function (el) {
      var b = parseFloat(el.getAttribute('data-beats')) || 0.6, show = $('.wk-show', el), k = el.getAttribute('data-build'), tl = gsap.timeline({ paused: true, defaults: { overwrite: false } });
      if (show && k) { base(tl, el, b); if (BUILD[k]) BUILD[k](tl, el, b); }
      tl.to({}, { duration: 0.001 }, 1 + b);
      el._s = { el: el, b: b, show: show, tl: tl, turn: $('.wk-turn', el), poses: el.getAttribute('data-poses').split(','), tag: el.getAttribute('data-tag'), bs: $$('.wk-b', el), pips: $$('.wk-pips b', el), chips: $$('.chips li', el), bar: $('.wk-bs', el), t: -1 };
    });
    function measure() { W = stage.offsetWidth; L = Math.round(W * (desk ? 1.08 : 1.2)); all.forEach(function (el) { var s = el._s; if (s.bar) { var h = 0; s.bs.forEach(function (b) { h = Math.max(h, b.offsetHeight); }); s.bar.style.setProperty('--bh', h); } }); }
    function plan() {
      st = all.filter(function (el) { return !el.hidden; }).map(function (el) { return el._s; }); SEG = []; var p = 0;
      st.forEach(function (s, i) {
        if (i) { SEG.push({ i: i - 1, walk: true, a: p, b: p + WALK }); p += WALK; }
        var h = s.b * BEAT, lead = i === 0 ? 0.4 : 0; s.from = p + lead; SEG.push({ i: i, a: p, b: p + lead + h }); p += lead + h; s.to = p;
      });
      TOT = p; sec.style.height = 'calc(100svh + ' + (TOT * 100).toFixed(1) + 'svh)';
      all.forEach(function (el) { if (el.hidden) el.classList.remove('is-near', 'is-here'); });
    }

    // من غير مشي: الأرض ثابتة تحت رجليه، والقطعة اللي خلصت بترجع لورا وتدوب والجاية بتطلع قدام على نفس المكان
    function place(d) {
      st.forEach(function (s, i) {
        var o = d / L - i, vis = Math.abs(o) < 0.62; if (vis !== s.vis) { s.vis = vis; s.el.classList.toggle('is-near', vis); } if (!vis || !s.show) return;
        var k = smooth(1 - Math.abs(o) / 0.6);
        s.show.style.transform = 'translate3d(' + (o * W * (desk ? 0.2 : 0.3)).toFixed(1) + 'px,' + ((1 - k) * 26).toFixed(1) + 'px,0) scale(' + (0.84 + 0.16 * k).toFixed(4) + ')'; s.show.style.opacity = k.toFixed(3);
        if (s.turn) s.turn.style.transform = 'rotateY(' + (17 - o * 60).toFixed(2) + 'deg)';
      });
    }
    function setBeat(s, k) {
      s.bs.forEach(function (b, j) { b.classList.toggle('is-now', j === k); b.classList.toggle('is-past', j < k); }); s.pips.forEach(function (b, j) { b.classList.toggle('is-now', j === k); });
    }
    function step() {
      var p = P.v * TOT, g = SEG[SEG.length - 1]; for (var j = 0; j < SEG.length; j++) if (p <= SEG[j].b) { g = SEG[j]; break; }
      var u = c01((p - g.a) / (g.b - g.a || 1)), i = g.i, nearest = g.walk ? (u < 0.5 ? i : i + 1) : i, s = st[nearest], d = (i + (g.walk ? stroll(u) : 0)) * L;
      
      // حلقات الكلام والوضع
      var n = s.poses.length, hold = g.walk ? (u < 0.5 ? 1 : 0) : u, bk = Math.min(n - 1, Math.floor(hold * n)), pose = s.poses[bk];
      HX.set(key, pose); place(d);
      // تايم لاين كل محطة: بتوصل في نص المشي التاني
      st.forEach(function (q, j) {
        var t = p < q.from ? c01(1 - (q.from - p) / (WALK * 0.62)) : 1 + c01((p - q.from) / (q.to - q.from || 1)) * q.b;
        if (Math.abs(t - q.t) > 0.0005) { q.t = t; q.tl.time(t); }
      });
      var here = g.walk ? (u < 0.2 ? i : u > 0.84 ? i + 1 : -1) : i;
      if (here !== at || st[here] !== st._h) { at = here; st._h = st[here]; st.forEach(function (q, j) { q.el.classList.toggle('is-here', j === here); }); }
      if (s.bs.length) { var m = s.bs.length, bb = Math.min(m - 1, Math.floor(hold * m)); if (bb !== s.bb) { s.bb = bb; setBeat(s, bb); } }
      if (s.chips.length) { var last = s.bs.length ? (s.bs.length - 1) / s.bs.length : 0, q0 = c01((hold - last) / ((1 - last) * 0.8)), on = !g.walk || u < 0.5 ? Math.ceil(q0 * s.chips.length + 0.001) : 0; if (on !== s.on) { s.on = on; s.chips.forEach(function (x, j) { x.classList.toggle('is-on', j < on); }); } }
      var talk = here >= 0 ? st[here].tag : ''; if (talk !== said) { said = talk; if (talk) word.textContent = talk; tag.classList.toggle('is-on', !!talk); }
      sun.style.opacity = (0.25 + 0.75 * c01(p / TOT)).toFixed(3); HX.light(key, 0.35 + 0.65 * c01(p / TOT));
    }
    HX.start(key, st.length ? st[0].poses[0] : all[0]._s.poses[0]); measure(); plan();
    var tw = gsap.fromTo(P, { v: 0 }, { v: 1, ease: 'none', onUpdate: step, scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: env.lenis ? true : 0.35, invalidateOnRefresh: true, onRefresh: function (t) { measure(); P.v = t.progress; step(); } } });
    P.v = tw.scrollTrigger ? tw.scrollTrigger.progress : 0; step();

    var go = function (s, smoothly) {
      var y = sec.getBoundingClientRect().top + window.scrollY + (s.from + 0.06) * window.innerHeight;
      if (env.lenis) env.lenis.scrollTo(y, smoothly ? { duration: 1.4 } : { immediate: true, force: true }); else window.scrollTo({ top: y, behavior: 'auto' });
    };
    // الكيبورد: لينك في محطة لسه ماجاتش بياخدك ليها
    var foc = function (e) {
      var el = e.target.closest && e.target.closest('.wk-st'); if (!el || el.classList.contains('is-here')) return; go(el._s);
    };
    sec.addEventListener('focusin', foc);
    // الشاشة بتميل ناحية الماوس
    if (desk && c.fine) {
      var tilts = $$('.wk-tilt', sec).map(function (t) { return [gsap.quickTo(t, 'rotationX', { duration: 0.9, ease: 'power3' }), gsap.quickTo(t, 'rotationY', { duration: 0.9, ease: 'power3' })]; });
      var mv = function (e) { var x = (e.clientX / W - 0.28) * 20, y = -(e.clientY / window.innerHeight - 0.5) * 16; tilts.forEach(function (t) { t[0](y); t[1](x); }); };
      sec.addEventListener('pointermove', mv, { passive: true }); clean.push(function () { sec.removeEventListener('pointermove', mv); });
    }
    return function () {
      clean.forEach(function (f) { f(); }); sec.removeEventListener('focusin', foc); sec.style.height = '';
      HX.reset(key);
      [sun].forEach(function (e) { if (e) { e.style.transform = ''; e.style.opacity = ''; } });
      all.forEach(function (el) { var s = el._s; s.tl.revert && s.tl.revert(); s.tl.kill(); if (s.show) { s.show.style.transform = ''; s.show.style.opacity = ''; } if (s.turn) s.turn.style.transform = ''; if (s.bar) s.bar.style.removeProperty('--bh'); el.classList.remove('is-near', 'is-here'); s.bs.concat(s.pips, s.chips).forEach(function (x) { x.classList.remove('is-now', 'is-past', 'is-on'); }); });
      tag.classList.remove('is-on'); word.textContent = '';
    };
  }

  /* ───────── البوابة: كاملة ← تتفك وترجع طين (السؤال) ← تتركّب بترتيب الكلام وتتلوّن (القرار) ← تلف وقوسها يبقى نمط (ليش) ───────── */
  function gate(A, env) {
    var c = env.c, desk = c.desk, T = 9.6, H = function () { return window.innerHeight; }, g = function (k) { return $('.ak-g--' + k, A); }, K = ['gate', 'arch', 'side', 'stone'], txt = $$('.ak-t', A), words = $$('.ak-t3 b', A), tag = $('.wk-tag', A), word = $('span', tag);
    var whole = $('.ak-whole', A), parts = $('.ak-parts', A), spin = $('.ak-spin', A), sheet = $('i', spin), arcs = $('.ak-arcs', A), light = $('.ak-light', A), clean = [];
    A.style.setProperty('--len', desk ? 620 : 600);
    var tl = gsap.timeline({ defaults: { ease: 'power2.inOut', duration: 1 }, scrollTrigger: { trigger: A, start: 'top top', end: 'bottom bottom', scrub: env.lenis ? 0.5 : 0.6, invalidateOnRefresh: true, onUpdate: function () { act(tl.time()); } } });
    var out = function (e, t) { tl.to(e, { y: -34, opacity: 0, duration: 0.45, ease: 'power2.in' }, t); }, inn = function (e, t) { tl.fromTo(e, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, t); };
    var away = { gate: [0.16, -0.24, 14, 0.88], arch: [-0.2, -0.06, -24, 0.84], side: [0.36, 0.08, 20, 0.84], stone: [-0.2, 0.1, -12, 0.95] };
    tl.set(parts, { visibility: 'visible' }, 0.62).to(whole, { autoAlpha: 0, duration: 0.12, ease: 'none' }, 0.66);
    K.forEach(function (k, i) {
      var a = away[k], e = g(k), p = $('.ak-p', e);
      tl.to(p, { opacity: 0, duration: 0.6, ease: 'none' }, 0.8 + i * 0.08)
        .to(e, { x: function () { return H() * a[0] * (desk ? 0.62 : 0.36); }, y: function () { return H() * a[1] * (desk ? 0.62 : 0.36); }, rotation: a[2], scale: a[3], duration: 1.2 }, 0.8 + i * 0.05)
        .to(e, { y: '+=' + (i % 2 ? 14 : -14), rotation: a[2] * 0.72, duration: 1.4, ease: 'sine.inOut' }, 2.1);
    });
    // القرار: البوابة، القوس (ومعاه الجوانب)، الحجر. وبعدهم اللون
    var IN = { gate: 4.2, arch: 4.85, side: 5.0, stone: 5.55 };
    K.forEach(function (k) { tl.to(g(k), { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.7, ease: 'power3.inOut' }, IN[k]); });
    K.forEach(function (k, i) { tl.to($('.ak-p', g(k)), { opacity: 1, duration: 0.45, ease: 'none' }, 6.35 + i * 0.09); });
    tl.to(light, { opacity: 0.28, scale: 0.8, duration: 1 }, 0.9).to(light, { opacity: 1, scale: 1.08, duration: 0.8 }, 6.3)
      .to('.ak-ground', { opacity: 0.3, duration: 1 }, 0.9).to('.ak-ground', { opacity: 1, duration: 0.8 }, 6.3)
      .to(arcs, { opacity: 0, scale: 0.8, duration: 0.8 }, 0.8).fromTo(arcs, { rotation: 0 }, { rotation: 0, opacity: 0.95, scale: 1.12, duration: 2, ease: 'sine.out' }, 7.3).to(arcs, { xPercent: 5, duration: 2, ease: 'none' }, 7.4);
    tl.set(spin, { visibility: 'visible' }, 7.05).to(parts, { autoAlpha: 0, duration: 0.12, ease: 'none' }, 7.08).set(parts, { visibility: 'hidden' }, 7.21);
    out(txt[0], 0.75); inn(txt[1], 1.35); out(txt[1], 3.55); inn(txt[2], 4); out(txt[2], 7.05); inn(txt[3], 7.65); tl.to({}, { duration: 0.01 }, T);
    var pose = '', said = -1, SAY = ['هذي البوابة اللي وصلنا لها', 'من هنا بدأ السؤال', 'نركبها حجر حجر', 'تعرفها من القوس'], fr = -1, W8 = [4.45, 5.1, 5.8, 6.5];
    HX.start('ak-a', 'show');
    function act(t) {
      var p = t < 0.85 ? 'show' : t < 3.8 ? 'think' : t < 5.9 ? 'design' : t < 7.3 ? 'guide' : 'ok'; if (p !== pose) { pose = p; HX.set('ak-a', p); }
      HX.light('ak-a', t < 6.3 ? 0.4 : 0.4 + 0.6 * c01(t - 6.3));
      var k = t < 0.7 ? 0 : t > 1.5 && t < 3.6 ? 1 : t > 4.1 && t < 6.9 ? 2 : t > 7.7 ? 3 : -1; if (k !== said) { said = k; if (k >= 0) word.textContent = SAY[k]; tag.classList.toggle('is-on', k >= 0); }
      words.forEach(function (w, i) { w.classList.toggle('is-on', t > W8[i]); });
      var f = Math.round(18 * smooth((t - 7.15) / 2.3)); if (f !== fr) { fr = f; sheet.style.transform = 'translate3d(' + -(f % 8) * 12.5 + '%,' + -Math.floor(f / 8) * 33.3333 + '%,0)'; }
      txt.forEach(function (x, i) { x.style.pointerEvents = i === 0 && t < 0.9 ? 'auto' : 'none'; });
    }
    act(0);
    // شيت اللفة بيتحمّل بعد ما الصفحة تخلص: مش محتاجينه غير في آخر المشهد
    var ld = setTimeout(function () { sheet.style.backgroundImage = 'url(img/r2/almakan-spin' + (window.innerWidth < 768 ? '-sm' : '') + '.webp)'; }, 1800); clean.push(function () { clearTimeout(ld); });
    if (desk && c.fine) {
      var tilt = $('.ak-tilt', A), rx = gsap.quickTo(tilt, 'rotationX', { duration: 1, ease: 'power3' }), ry = gsap.quickTo(tilt, 'rotationY', { duration: 1, ease: 'power3' });
      var mv = function (e) { ry((e.clientX / root.clientWidth - 0.3) * 18); rx(-(e.clientY / H() - 0.5) * 12); }; A.addEventListener('pointermove', mv, { passive: true }); clean.push(function () { A.removeEventListener('pointermove', mv); });
    }
    return function () { clean.forEach(function (f) { f(); }); HX.reset('ak-a'); A.style.removeProperty('--len'); tag.classList.remove('is-on'); word.textContent = ''; sheet.style.transform = ''; words.forEach(function (w) { w.classList.remove('is-on'); }); txt.forEach(function (x) { x.style.pointerEvents = ''; }); };
  }

  M.feature(function (env) {
    if (env.c.reduce || env.c.short) { root.classList.remove('wk-on'); return; }
    root.classList.add('wk-on'); var A = $('.ak-a'), off = [];
    if (A) off.push(gate(A, env));
    $$('.wk-trail').forEach(function (s) { off.push(trail(s, env)); });
    return function () { off.forEach(function (f) { f(); }); root.classList.remove('wk-on'); };
  });
})();
