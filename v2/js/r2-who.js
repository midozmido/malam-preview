/* مَعْلَم — «مين حنا»: المنارة وحلقاتها بيلفوا طول الوقت وبيزيدوا مع السكرول، وكل تلت من المشوار بيجيب محطة قدام وبيطلّع كارتها الزجاج قدام وينوّره.
   الشكل الثابت كله في css/r2-who.css. الملف ده بيحط .is-live على القسم لما الحركة مسموحة، وبينضّف وراه لو المقاس أو التفضيل اتغير.
   الكارت والوضع والنقط بيتحسبوا من رقم المحطة بس، فالرجوع لورا بيمشي نفس الطريق بالعكس. */
(function () {
  'use strict';
  var M = window.MALAM, sec = document.getElementById('who'); if (!M || !M.feature || !sec) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || sec).querySelectorAll(s)); };
  var c01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, io = function (t) { t = c01(t); return t * t * (3 - 2 * t); }, RAD = Math.PI / 180;
  var STEPS = 3, TURN = 120, TILT = 73, ROLL = 7;             // نفس أرقام الحلقة في الـCSS
  var POSE = ['guide', 'look-up-flag', 'approve'];                   // يشاور عليها · يبص لها · «وأنت تاخذ القرار»

  M.feature(function (env) {
    var c = env.c; if (c.reduce || c.short) return;
    var HX = window.HX || { start: function () {}, set: function () {}, light: function () {}, pulse: function () {}, reset: function () {} };
    var stations = $$('.wb__st'), bits = $$('.wb__bit'), spins = $$('.wb__spin'), sweep = $('.wb__sweep i'), beams = $$('.wb__beams i');
    var turn = $('.wb__turn'), flare = $('.wb__flare'), mark = $('.wb__mark'), halo = $('.wb__halo'), pool = $('.wb__pool'), far = $('.wb__far'), near = $$('.wb__near i'), runs = $$('.wb__run'), wave = $('.wb__wave'), stage = $('.wb');
    var orbs = $$('.wb__orb:not(.wb__gyro)'), gyros = $$('.wb__gyro'), halves = $$('.wb__orb:not(.wb__gyro) .wb__half'), ghalves = $$('.wb__gyro .wb__half'), spins2 = $$('.wb__spin2');
    var sheen = $('.wb__sh');
    var offs = [], live = true;
    var on = function (el, ev, fn, o) { el.addEventListener(ev, fn, o); offs.push(function () { el.removeEventListener(ev, fn, o); }); };
    sec.classList.add('is-live');
    HX.start('who', 'wonder'); HX.light('who', 0.16);

    var shineT = 0;
    function shine(wait) {                                 // شريط نور بيعدّي على زجاج الكارت
      clearTimeout(shineT); shineT = setTimeout(function () { var s = sheen; if (s.animate) s.animate([{ transform: 'translateX(-75%)', opacity: 1 }, { transform: 'translateX(75%)', opacity: 1 }], { duration: 1500, easing: 'cubic-bezier(.45,.05,.4,1)' }); }, wait || 0);
    }

    /* المكان من السكرول: e دخول القسم، p المشوار وهو لازق */
    var stIn = ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'top top' });
    var stRun = ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom' });
    var av = 0, TURNS = 5.6;                                  // N7: بوكس واحد. المنارة بتكمّل محطاتها لوحدها ورا الكلام

    /* النقط: بتنزل من فوق وتقع على حروفها واحدة واحدة من أول السطر، أول ما القسم يوصل */
    var pts = $$('.wb__pt').sort(function (a, b) { return a.parentNode === b.parentNode ? parseFloat(b.style.left) - parseFloat(a.style.left) : a.compareDocumentPosition(b) & 4 ? -1 : 1; });
    var slots = $$('.wb__ln u'), lines = $$('.wb__ln svg'), drop = null, dropped = false, idx = -2, lit = false;
    var GAP = 0.13, LAND = 0.72;                              // بين كل نقطة والتانية، ووقت نزولها
    function buildDrop() {
      var was = drop ? drop.progress() : 0, back = drop && drop.reversed(); if (drop) { drop.kill(); gsap.set(pts, { clearProps: 'transform,opacity,visibility' }); }
      var top = stage.getBoundingClientRect().top;
      drop = gsap.timeline({ paused: true });
      pts.forEach(function (b, i) {
        var r = b.getBoundingClientRect(), at = i * GAP, h = r.height;
        drop.fromTo(b, { y: -(r.bottom - top + 30), rotation: -200, scale: 1.5 }, { y: 0, rotation: 0, scale: 1, duration: LAND, ease: 'power2.in' }, at)
          .fromTo(b, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1, ease: 'none' }, at)
          .to(b, { y: -h * 0.8, duration: 0.17, ease: 'power2.out' }, at + LAND).to(b, { y: 0, duration: 0.2, ease: 'power2.in' }, at + LAND + 0.17)
          .to(b, { y: -h * 0.2, duration: 0.09, ease: 'power2.out' }, at + LAND + 0.37).to(b, { y: 0, duration: 0.1, ease: 'power2.in' }, at + LAND + 0.46);
      });
      drop.progress(was); if (was > 0 && was < 1) { if (back) drop.reverse(); else drop.play(); }
    }
    function hit(i) {                                         // لحظة ما النقطة تلمس الحرف: وميض صغير حواليها
      var b = pts[i]; if (b.animate) b.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: 0.18 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 900, delay: 0, easing: 'ease-out', pseudoElement: '::before' });
      var l = b.parentNode.querySelector('svg'); if (l && l.animate) l.animate([{ transform: 'none' }, { transform: 'translateY(.035em)' }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });   // الحروف بتتهز سنة من الوقعة
    }
    var fired = -1;

    function setStep(k) {
      if (k === idx) return; var before = idx; idx = k; var a = Math.max(0, k);
      stations.forEach(function (s, i) { s.classList.toggle('is-on', i === a); });
      HX.set('who', k < 0 ? 'wonder' : POSE[k]);
      if (k >= 0) { shine(520); burst = before < 0 ? 0.6 : k > before ? 1 : -1; ripple(); flash(); }
    }
    function ripple() { if (wave.animate) wave.animate([{ transform: 'scale(.1)', opacity: 0 }, { transform: 'scale(.26)', opacity: 0.75, offset: 0.18 }, { transform: 'scale(.55)', opacity: 0.2, offset: 0.55 }, { transform: 'scale(.8)', opacity: 0 }], { duration: 2100, easing: 'cubic-bezier(.2,.6,.3,1)' }); }
    function flash() { if (halo.animate) { halo.animate([{ opacity: 1 }, { opacity: 0.55, offset: 0.2 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' }); } }

    /* كل فريم */
    var U = 0, R = 0, P = 0, e = 0, p = stRun.progress, phi = null, spin = 0, beam = -20, gem = -26, kick = 0, lastY = null, sunQ = -1, side = 0, burst = 0;
    function size() { var w = $('.wb__half').offsetWidth / 2; R = w * 0.952; U = w / 37; P = U * 150; }
    function T(el, v) { if (el._v !== v) { el._v = v; el.style.transform = v; } }
    function O(el, v) { v = v.toFixed(3); if (el._o !== v) { el._o = v; el.style.opacity = v; } }
    // نقطة على الحلقة بزاوية a (90 = قدام المشاهد): نفس perspective + rotateX بتاع نصين الحلقة
    function place(el, a, r, s0, tilt, roll, lift, rot) {
      var y = Math.sin(a * RAD) * r, z = y * Math.sin(tilt * RAD), k = P / (P - z), x = Math.cos(a * RAD) * r * k, d = Math.sin(a * RAD);
      T(el, 'translate3d(' + x.toFixed(2) + 'px,' + (y * Math.cos(tilt * RAD) * k + (lift || 0)).toFixed(2) + 'px,0) rotate(' + (rot || roll).toFixed(2) + 'deg) scale(' + (s0 * (0.8 + 0.2 * d)).toFixed(3) + ')');
      return d;
    }
    function frame(time, delta) {
      var dt = Math.min(0.05, delta / 1000), y = window.scrollY, dy = lastY === null ? 0 : y - lastY; lastY = y;
      var ease = 1 - Math.exp(-dt / 0.11), q0;
      e += (stIn.progress - e) * ease; p += (stRun.progress - p) * ease;
      kick += (Math.max(-90, Math.min(90, dy * 1.6)) - kick) * (1 - Math.exp(-dt / 0.25));   // السكرول بيزق اللفة، والزقة بتهدى لوحدها
      // المحطة: حدود التلت بهامش صغير، فالوقفة على الحد مابتزغللش
      if (e < 0.8) av = 0; else av = (av + dt / (TURNS * STEPS)) % 1;
      var q = av * STEPS, k = Math.max(0, Math.min(STEPS - 1, Math.floor(q))), cur = Math.max(0, idx);
      if (k !== cur && Math.abs(q - (k > cur ? k : k + 1)) < 0.05 && Math.abs(k - cur) === 1) k = cur;
      var isLit = e > 0.8; if (isLit !== lit) { lit = isLit; sec.classList.toggle('is-lit', lit); if (lit) HX.pulse('who'); }
      setStep(lit ? k : -1);
      if (e > 0.62 && !dropped) { dropped = true; if (drop.progress() === 0) buildDrop(); fired = -1; drop.timeScale(1).play(); } else if (e < 0.4 && dropped) { dropped = false; drop.timeScale(2).reverse(); }
      // الحلقة بتتبع السكرول شوية جوه كل محطة، وبتكمّل لوحدها لما الدور يتغير
      var want = TURN * (k + (c01(q - k) - 0.5) * 0.3) - (1 - io(e)) * 150; if (phi === null) phi = want;
      phi += (want - phi) * (1 - Math.exp(-dt / 0.42));
      burst *= Math.exp(-dt / 0.75); var ab = Math.abs(burst);                       // دفعة مع كل كارت: الحلقات بتجري والنقطة بتلف لفة زيادة وبتهدى
      spin += dt * 24 + kick * dt * 2.6 + burst * dt * 150; beam += dt * 27 + kick * dt * 1.5; gem += dt * 34 * (1 + 4 * Math.pow(Math.sin(gem * RAD), 6)) + kick * dt * 5 + burst * dt * 330;
      // الحلقة بتتمايل زي الجيروسكوب، وبتوسع سنة مع الدفعة
      var roll = ROLL + Math.sin(time * 0.55) * 6 + burst * 5, tilt = TILT + Math.sin(time * 0.42 + 1) * 5, hv = 'perspective(' + P.toFixed(1) + 'px) rotateX(' + tilt.toFixed(2) + 'deg)';
      var ov = 'translate3d(0,' + (Math.sin(time * 0.8 + 2) * U * 0.9).toFixed(2) + 'px,0) rotate(' + (-roll).toFixed(2) + 'deg) scale(' + (1 + ab * 0.07).toFixed(4) + ')';
      orbs.forEach(function (o) { T(o, ov); }); halves.forEach(function (h) { T(h, hv); });
      var bob = Math.sin(time * 1.1) * U * 1.1, gv = 'translate3d(0,' + bob.toFixed(2) + 'px,0) rotate(' + (24 + Math.sin(time * 0.47 + 2) * 13 - burst * 14).toFixed(2) + 'deg)', gh = 'perspective(' + P.toFixed(1) + 'px) rotateX(' + (67 + Math.sin(time * 0.6) * 7).toFixed(2) + 'deg)', g2 = 'rotate(' + ((spin * 1.9) % 360).toFixed(2) + 'deg)';
      gyros.forEach(function (o) { T(o, gv); }); ghalves.forEach(function (h) { T(h, gh); }); spins2.forEach(function (s) { T(s, g2); });
      runs.forEach(function (r, i) { var pr = (time * [0.075, 0.052, 0.061][i] + i * 0.37) % 1, an = (i % 2 ? 1 - pr : pr) * 64 - 32; T(r, 'rotate(' + an.toFixed(3) + 'deg)' + (i % 2 ? ' scaleX(-1)' : '')); O(r, lit ? io(Math.min(pr, 1 - pr) * 7) * 0.9 : 0); });
      stations.forEach(function (s, i) {
        var d = place(s, 90 + TURN * i - phi, R, 1, tilt, roll, 0), f = d > -0.1; O(s, 0.5 + 0.5 * io((d + 0.7) / 1.5));
        if (s._f !== f) { s._f = f; s.style.zIndex = f ? 2 : -1; }
      });
      bits.forEach(function (b, i) { var d = place(b, 72 * i + spin * 1.7 + 20, R * 0.78, 0.7 + (i % 3) * 0.32, tilt, roll, Math.sin(time * 0.9 + i * 2) * U * 0.9, 45 + roll); O(b, 0.3 + 0.6 * io((d + 1) / 2)); });
      var rs = 'rotate(' + (-(spin + phi * 0.6) % 360).toFixed(2) + 'deg)'; spins.forEach(function (s) { T(s, rs); });
      // الشعاع: زاوية حوالين المحور الرأسي (0 = يمين ناحية الكلام، 90 = في وش المشاهد)
      var b = beam % 360, bs = Math.sin(b * RAD), bc = Math.cos(b * RAD);
      T(beams[0], 'rotateY(' + (-b).toFixed(2) + 'deg) rotateZ(5deg)'); T(beams[1], 'rotateY(' + (180 - b).toFixed(2) + 'deg) rotateZ(5deg)'); T(sweep, 'rotate(' + b.toFixed(2) + 'deg)');
      O(flare, (0.5 + 0.5 * Math.pow(Math.abs(bs), 6)) * (0.25 + 0.75 * io((e - 0.55) / 0.35))); T(flare, 'scale(' + (0.86 + 0.5 * Math.pow(Math.abs(bs), 6)).toFixed(3) + ')');
      T(turn, 'translate3d(0,' + bob.toFixed(2) + 'px,0) rotateY(' + (gem % 360).toFixed(2) + 'deg)');
      // عدّى على الراجل والكارت: نوره بيزيد والزجاج بيلمع
      if (lit) {
        var s2 = Math.floor((b + 24) / 180); if (s2 !== side) { side = s2; if (idx >= 0) shine(120); }
        var sun = Math.round((0.5 + 0.42 * Math.pow(Math.abs(bc), 5)) * 10) / 10; if (sun !== sunQ) { sunQ = sun; HX.light('who', sun); }
      } else if (sunQ !== 0.16) { sunQ = 0.16; HX.light('who', 0.16); }
      // الدخول والعمق
      var en = io((e - 0.25) / 0.75); T(mark, 'translate3d(0,' + ((1 - en) * U * 9).toFixed(2) + 'px,0)'); O(halo, 0.06 + 0.94 * io((e - 0.6) / 0.38)); O(pool, 0.1 + 0.9 * io((e - 0.6) / 0.4));
      var w = e - 1 + p, H = window.innerHeight; T(far, 'translate3d(0,' + (-w * H * 0.05).toFixed(1) + 'px,0)');
      near.forEach(function (n, i) { T(n, 'translate3d(' + (Math.sin(time * 0.35 + i * 2.1) * 7).toFixed(1) + 'px,' + (-w * H * 0.27).toFixed(1) + 'px,0) rotate(' + (w * 30 + Math.sin(time * 0.3 + i) * 3).toFixed(1) + 'deg)'); });
      if (drop && !drop.reversed() && drop.isActive()) { var n = Math.min(pts.length - 1, Math.floor((drop.time() - LAND) / GAP)); while (fired < n) hit(++fired); }
    }

    /* شغال لما القسم يقرّب بس */
    var running = false, run = function (go) { if (go === running) return; running = go; sec.classList.toggle('is-near', go); if (go) { lastY = null; size(); gsap.ticker.add(tick); } else gsap.ticker.remove(tick); };
    function tick(t, d) { if (live) frame(t, d); }
    var ob = new IntersectionObserver(function (es) { run(es[es.length - 1].isIntersecting); }, { rootMargin: '12% 0px' }); ob.observe(sec);
    var fit = function () { size(); if (drop.progress() === 0 || !drop.isActive()) buildDrop(); };
    size(); setStep(-1); buildDrop();
    ScrollTrigger.addEventListener('refresh', fit); offs.push(function () { ScrollTrigger.removeEventListener('refresh', fit); });

    return function () {
      live = false; run(false); ob.disconnect(); clearTimeout(shineT); offs.forEach(function (f) { f(); }); drop.kill();
      [sheen, wave, halo].forEach(function (s) { if (s.getAnimations) s.getAnimations().forEach(function (a) { a.cancel(); }); });
      gsap.set(pts, { clearProps: 'transform,opacity,visibility' });
      stations.concat(bits, spins, beams, near, orbs, gyros, halves, ghalves, spins2, runs, [sweep, turn, flare, mark, halo, pool, far]).forEach(function (el) { el.style.transform = el.style.opacity = el.style.zIndex = ''; el._v = el._o = el._f = el._z = undefined; });
      stations.forEach(function (s, i) { s.classList.toggle('is-on', i === 0); });
      sec.classList.remove('is-live', 'is-lit', 'is-near'); HX.reset('who');
    };
  });
})();
