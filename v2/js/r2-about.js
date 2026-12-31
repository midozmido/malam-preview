/* مَعْلَم — «من نحن»: مشهد واحد لازق على كوكب مَعْلَم. الكاميرا بتتحرك من الافتتاح لمكان الكروت، والكروت الستة كاروسيل بيتحرك بالأرقام أو بالسحب بس. وقت الوقوف مفيش حاجة في الخلفية بتتحرك (نقطة المَعْلَم بس بتلف بهدوء). */
(function () {
  'use strict';
  var M = window.MALAM; if (!M || !M.feature) return;
  var sec = document.querySelector('.ab'); if (!sec) return;
  var $ = function (s) { return sec.querySelector(s); }, $$ = function (s) { return [].slice.call(sec.querySelectorAll(s)); };
  var c01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, io = function (t) { t = c01(t); return t * t * (3 - 2 * t); }, out = function (t) { t = 1 - c01(t); return 1 - t * t * t; };

  M.feature(function (env) {
    var c = env.c; if (c.reduce || c.short) return;
    var HX = window.HX || { start: function () {}, set: function () {}, light: function () {}, pulse: function () {}, reset: function () {} };
    var world = $('.ab__world'), set = $('.ab__set'), sun = $('.ab__sun'), turn = $('.bk__turn'), hero = $('.ab__hero'), deck = $('.ab__deck'), cards = $$('.ab-c'), shades = $$('.ab-c__sh'), N = cards.length, poses = cards.map(function (e) { return e.getAttribute('data-pose-on'); });
    // N15: الكروت مالهاش أي علاقة بالسكرول. أول كارت بيظهر مرة واحدة بعد الافتتاح، وبعدها مابتتغيرش غير بالأرقام أو السحب. S.v = رقم الكارت اللي قدام (0 = الافتتاح)
    var vh = 1, vw = 1, dw = 1, S = { v: 0 }, at = 0, tw = null, tm = null, tp = null, cur = -9, gem = 0, dead = false, offs = [];
    var on = function (el, ev, fn, o) { el.addEventListener(ev, fn, o); offs.push(function () { el.removeEventListener(ev, fn, o); }); };
    var put = function (el, v) { if (el._v !== v) { el._v = v; el.style.transform = v; } }, op = function (el, v) { v = v.toFixed(3); if (el._o !== v) { el._o = v; el.style.opacity = v; } };
    sec.classList.add('is-live'); sec.style.setProperty('--run', '0svh'); HX.start('ab', 'nf-gaze'); HX.light('ab', 0.45);
    var nav = document.createElement('nav'), btns; nav.className = 'ab__nav'; nav.setAttribute('aria-label', 'بطاقات من نحن');
    cards.forEach(function (e, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = i + 1; b.setAttribute('aria-label', (i + 1) + ': ' + e.querySelector('h2').textContent.trim()); nav.appendChild(b); on(b, 'click', function () { go(i + 1); }); }); $('.ab__tx').appendChild(nav); btns = [].slice.call(nav.querySelectorAll('button'));
    var tip = document.createElement('p'); tip.className = 'ab__tip'; tip.textContent = 'اختر من هنا، اعرف مَعْلَم أكثر'; nav.appendChild(tip);
    var size = function () { vh = $('.ab__pin').offsetHeight; vw = sec.offsetWidth; dw = deck.offsetWidth || 1; };

    function draw() {
      var v = S.v, k = v > 0.45 ? Math.min(N, Math.max(1, Math.round(v))) - 1 : -1, cam = io(v);   // cam: الكاميرا من الافتتاح للكروت
      cards.forEach(function (el, i) {   // كاروسيل: اللي جاي حرفه باين من الشمال، واللي راح بيخرج يمين ويدوب
        var d = i + 1 - v, a = Math.abs(d), n = Math.min(d, 2), show = v < 1 ? io((v - 0.35) / 0.65) : 1;
        put(el, d >= 0 ? 'translate3d(' + (-n * (c.desk ? 30 : 9)).toFixed(1) + 'px,' + ((1 - show) * 60).toFixed(1) + 'px,0) scale(' + (1 - n * 0.055).toFixed(4) + ')' : 'translate3d(' + (a * dw * 0.6).toFixed(1) + 'px,0,0) scale(' + (1 - a * 0.05).toFixed(4) + ')');
        op(el, (d >= 0 ? c01(2.6 - d) : c01(1 - a * 1.35)) * show); op(shades[i], d > 0 ? Math.min(0.72, d * 0.42) : 0); var z = d >= 0 ? 20 - Math.round(n * 4) : 24; if (el._z !== z) { el._z = z; el.style.zIndex = z; }
      });
      put(world, 'translate3d(' + (cam * vw * (c.desk ? 0.1 : 0.05)).toFixed(1) + 'px,0,0)'); put(set, 'translate3d(' + (cam * vw * (c.desk ? 0.24 : 0.1)).toFixed(1) + 'px,0,0)');
      put(hero, 'translate3d(0,' + (-cam * vh * 0.1).toFixed(1) + 'px,0)'); op(hero, 1 - c01(v / 0.5)); hero.style.visibility = v > 0.55 ? 'hidden' : ''; op(sun, 0.4 + 0.5 * c01(v / N));
      if (k !== cur) { cur = k; cards.forEach(function (el, i) { el.classList.toggle('is-top', i === k); el.classList.toggle('is-next', i > k); }); btns.forEach(function (b, i) { if (i === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); HX.set('ab', k < 0 ? 'nf-gaze' : poses[k]); if (tp) tp.kill(); tp = k < 0 ? null : gsap.delayedCall(k ? 3 : 0.01, function () { HX.set('ab', 'tabs'); }); HX.light('ab', 0.45 + 0.09 * (k + 1)); if (k >= 0) HX.pulse('ab'); }
    }
    function go(n) { if (tm) { tm.kill(); tm = null; } at = Math.max(1, Math.min(N, n)); if (tw) tw.kill(); tw = gsap.to(S, { v: at, duration: 0.8 + 0.12 * Math.max(0, Math.abs(at - S.v) - 1), ease: 'power2.inOut', onUpdate: draw, onComplete: draw }); }
    function frame(t, delta) { if (dead) return; gem += Math.min(0.05, delta / 1000) * 26; put(turn, 'rotateY(' + (gem % 360).toFixed(2) + 'deg)'); }
    on(nav, 'keydown', function (e) { var d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0, i = btns.indexOf(document.activeElement); if (!d || i < 0) return; e.preventDefault(); i = Math.max(0, Math.min(N - 1, i + d)); btns[i].focus(); go(i + 1); });
    // السحب بالصباع أو بالماوس: الكارت ماشي مع الإيد. يمين = اللي بعده
    var x0 = null, y0 = 0, v0 = 0, lock = false; deck.style.touchAction = 'pan-y';
    on(deck, 'pointerdown', function (e) { if (e.button || at < 1) return; x0 = e.clientX; y0 = e.clientY; v0 = at; lock = false; });
    on(window, 'pointermove', function (e) { if (x0 === null) return; var dx = e.clientX - x0; if (!lock) { if (Math.abs(dx) < 8) return; if (Math.abs(e.clientY - y0) > Math.abs(dx)) { x0 = null; return; } lock = true; if (tw) tw.kill(); if (window.getSelection) getSelection().removeAllRanges(); } S.v = Math.max(1, Math.min(N, v0 + dx / (dw * 0.7))); draw(); }, { passive: true });
    var up = function (e) { if (x0 === null) return; var dx = e.type === 'pointercancel' ? 0 : e.clientX - x0; x0 = null; if (lock) go(v0 + (Math.abs(dx) > 44 ? (dx > 0 ? 1 : -1) : 0)); }; on(window, 'pointerup', up); on(window, 'pointercancel', up); on(deck, 'dragstart', function (e) { e.preventDefault(); });
    // لينك مباشر لكارت (#method)
    var byHash = function () { var i = cards.findIndex(function (e) { return '#' + e.id === location.hash; }); if (i < 0) return; go(i + 1); if (env.lenis) env.lenis.scrollTo(0, { duration: 0.8, force: true }); else window.scrollTo(0, 0); };
    on(window, 'hashchange', byHash); if (location.hash) setTimeout(byHash, 900);
    var run = false, tick = function (g) { if (g === run) return; run = g; if (g) { size(); gsap.ticker.add(frame); } else gsap.ticker.remove(frame); };
    var ob = new IntersectionObserver(function (es) { tick(es[es.length - 1].isIntersecting); }), WF = document.querySelector('[data-hx="wf"]');
    var start = function () { if (dead) return; ob.observe(sec); if (at < 1) tm = gsap.delayedCall(2.4, function () { go(1); }); }; if (M.introDone) start(); else M.onIntro(start);
    if (WF) HX.start('wf', 'nf-point');
    var redo = function () { size(); draw(); }; redo(); ScrollTrigger.addEventListener('refresh', redo);
    return function () {
      dead = true; tick(false); ob.disconnect(); offs.forEach(function (f) { f(); }); ScrollTrigger.removeEventListener('refresh', redo); if (tw) tw.kill(); if (tm) tm.kill(); if (tp) tp.kill(); if (WF) HX.reset('wf'); nav.remove(); hero.style.visibility = ''; HX.reset('ab');
      sec.classList.remove('is-live'); sec.style.removeProperty('--run'); cards.forEach(function (e) { e.classList.remove('is-top', 'is-next'); });
      [world, set, sun, turn, hero].concat(cards, shades).forEach(function (el) { el.style.transform = el.style.opacity = el.style.zIndex = ''; el._z = undefined; el._v = el._o = undefined; });
    };
  });
})();
