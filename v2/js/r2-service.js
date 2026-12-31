/* مَعْلَم — صفحات الخدمات (الجولة 4).
   1) دخلة كل مشهد (is-in) رايح وراجع. 2) سلايدر «وش تاخذ»: كارت واحد قدام، أسهم ونقط وسحب وكيبورد.
   3) كيف نبدأ: كارت واحد فيه التلات خطوات.
   من غير حركة أو جافاسكربت: كل حاجة ثابتة ومقروءة من الـHTML. */
(function () {
  'use strict';
  var M = window.MALAM, main = document.querySelector('[data-sv]'); if (!M || !main) return;
  var root = document.documentElement, $ = M.$, $$ = M.$$;
  var c01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var ok = function () { return root.classList.contains('mo') && window.gsap && window.ScrollTrigger && !M.reduce.matches && window.matchMedia('(min-height: 580px)').matches; };
  if (ok()) root.classList.add('sv-on');
  // نور الشروق على صورة المشهد: القناع هو نفس الصورة اللي المتصفح اختارها
  $$('.sv-man > img').forEach(function (i) { var lit = function () { var m = i.parentNode; m.style.setProperty('--m', 'url("' + i.currentSrc + '")'); m.classList.add('is-lit'); }; if (i.complete && i.naturalWidth) lit(); i.addEventListener('load', lit); });

  M.feature(function (env) {
    var c = env.c; if (c.reduce || c.short) { root.classList.remove('sv-on'); return; }
    root.classList.add('sv-on');
    var offs = [], on = function (el, ev, fn, o) { el.addEventListener(ev, fn, o); offs.push(function () { el.removeEventListener(ev, fn, o); }); };

    /* ───────── الدخلات ───────── */
    $$('.sv-sc,.sv-fin').forEach(function (s) {
      var hero = s.classList.contains('sv-sc--hero'), go = function () { s.classList.add('is-in'); };
      if (hero) { if (M.introDone) go(); else M.onIntro(go); return; }
      ScrollTrigger.create({ trigger: s, start: 'top 72%', onEnter: go, onLeaveBack: function () { s.classList.remove('is-in'); } });
    });

    /* ───────── السلايدر ───────── */
    (function () {
      var box = $('.sv-sl'), track = $('.sv-sl__t'), cards = $$('.sv-card'), dots = $$('.sv-sl__d button'), prev = $('.sv-ar--p'), next = $('.sv-ar--n'), n = cards.length, at = 0, S = { v: 0 }, W = 1;
      var draw = function () {
        cards.forEach(function (k, i) {
          var d = i - S.v, a = Math.abs(d), x, s, r = 0, o;
          // اللي جاي: ورا الكارت وحرفه باين من الشمال. اللي راح: بيخرج يمين ويختفي
          if (d >= 0) { x = -Math.min(d, 2) * 26; s = 1 - Math.min(d, 2) * 0.07; o = d <= 1 ? 1 - d * 0.42 : c01(1.6 - d) * 0.58 / 0.6; r = 0; }
          else { x = a * W * 0.62; s = 1 - a * 0.06; o = c01(1 - a * 1.25); r = a * 9; }
          k.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0) scale(' + s.toFixed(4) + ') rotateY(' + r.toFixed(2) + 'deg)'; k.style.opacity = o.toFixed(3); k.style.zIndex = 20 - Math.round(Math.max(0, d) * 2) + (d < 0 ? 5 : 0); k.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        });
      };
      var go = function (i, still) {
        i = Math.max(0, Math.min(n - 1, i)); var moved = i !== at; at = i;
        dots.forEach(function (d, j) { if (j === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
        prev.setAttribute('aria-disabled', i === 0); next.setAttribute('aria-disabled', i === n - 1);
        cards.forEach(function (k, j) { if (j === i) k.removeAttribute('aria-hidden'); else k.setAttribute('aria-hidden', 'true'); });
        gsap.to(S, { v: i, duration: still ? 0 : 0.75, ease: 'power3.out', overwrite: true, onUpdate: draw, onComplete: draw });
        if (moved) gsap.fromTo($('.sv-card__s', cards[i]), { xPercent: -150, skewX: -20 }, { xPercent: 320, skewX: -20, duration: 1.1, delay: 0.25, ease: 'sine.inOut', overwrite: true });
      };
      // ارتفاع واحد يكفي أطول كارت على الموبايل، فمفيش نطّة وقت التبديل
      var size = function () { W = track.offsetWidth || 1; if (!c.desk) { track.style.setProperty('--sh', 'auto'); var h = 0; cards.forEach(function (k) { k.style.position = 'relative'; h = Math.max(h, k.firstElementChild.scrollHeight); k.style.position = ''; }); track.style.setProperty('--sh', Math.max(300, h + 96) + 'px'); } draw(); };
      on(prev, 'click', function () { go(at - 1); }); on(next, 'click', function () { go(at + 1); }); dots.forEach(function (d, i) { on(d, 'click', function () { go(i); }); });
      on(box, 'keydown', function (e) { if (e.key === 'ArrowLeft') { go(at + 1); e.preventDefault(); } else if (e.key === 'ArrowRight') { go(at - 1); e.preventDefault(); } });
      var x0 = null, v0 = 0, y0 = 0, lock = false;
      on(track, 'pointerdown', function (e) { if (e.button) return; x0 = e.clientX; y0 = e.clientY; v0 = S.v; lock = false; });
      on(window, 'pointermove', function (e) { if (x0 === null) return; var dx = e.clientX - x0; if (!lock) { if (Math.abs(dx) < 8) return; if (Math.abs(e.clientY - y0) > Math.abs(dx)) { x0 = null; return; } lock = true; gsap.killTweensOf(S); } S.v = Math.max(-0.18, Math.min(n - 0.82, v0 + dx / (W * 0.62))); draw(); }, { passive: true });
      var up = function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (lock) go(Math.abs(dx) > 44 ? Math.round(v0) + (dx > 0 ? 1 : -1) : Math.round(v0)); };
      on(window, 'pointerup', up); on(window, 'pointercancel', function () { if (x0 !== null) { x0 = null; if (lock) go(Math.round(v0)); } });
      size(); go(0, true); ScrollTrigger.addEventListener('refresh', size);
      // J8 + N11: كارت كل 4 ثواني لوحده طول ما القسم قدام العين. الماوس أو الفوكس بيوقفه، وأي لمسة بتأجله 6 ثواني
      var seen = false, hold = false, next2 = null, beat = function (t) { if (next2) next2.kill(); next2 = seen && !hold ? gsap.delayedCall(t || 4, function () { if (x0 === null && !document.hidden) go(at === n - 1 ? 0 : at + 1); beat(); }) : null; };
      var eye = new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; beat(); }, { threshold: 0.45 }); eye.observe(track);
      if (c.fine) { on(box, 'pointerenter', function () { hold = true; beat(); }); on(box, 'pointerleave', function () { hold = false; beat(); }); }
      on(box, 'focusin', function (e) { if (e.target.matches(':focus-visible')) { hold = true; beat(); } }); on(box, 'focusout', function () { hold = false; beat(); }); on(box, 'click', function () { beat(6); }); on(track, 'pointerdown', function () { beat(6); });
      offs.push(function () { eye.disconnect(); if (next2) next2.kill(); });
      offs.push(function () { ScrollTrigger.removeEventListener('refresh', size); gsap.killTweensOf(S); track.style.removeProperty('--sh'); cards.forEach(function (k) { k.style.cssText = k.style.cssText.replace(/(transform|opacity|z-index|visibility):[^;]+;?/g, ''); k.removeAttribute('aria-hidden'); }); });
    })();

    /* ───────── كيف نبدأ: كارت واحد، والأرقام بتنوّر ورا بعض بسرعة أول ما يبان ───────── */
    $$('.sv-how').forEach(function (h) { ScrollTrigger.create({ trigger: h, start: 'top 82%', onEnter: function () { h.classList.add('is-in'); }, onLeaveBack: function () { h.classList.remove('is-in'); } }); offs.push(function () { h.classList.remove('is-in'); }); });

    return function () { offs.forEach(function (f) { f(); }); $$('.sv-sc.is-in,.sv-fin.is-in').forEach(function (e) { e.classList.remove('is-in'); }); root.classList.remove('sv-on'); };
  });
})();
