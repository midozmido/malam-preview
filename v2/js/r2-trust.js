/* مَعْلَم — الشركاء (الجولة 3). صاحب العلم بيقود القافلة: داخل قدّامها وهي مربوطة في إيده، ماشي بهدوء طول ما القسم قدام الزائر، والسكرول بيزوّد خطوته.
   رقم واحد (dist = كام بكسل مشيها) بيحرّك الرجلين والعجل والدرب والباترن، فالقدم مابتتزحلقش. وكل شوية يلف يطمّن عليهم وينده.
   (MK 31/12) اللوجوهات شريطين بالـCSS، وتحتهم القسم بيثبت والسكرول بيخليه يشد المجالات من آخر اليمين لآخر الشمال، وعلى كل مجال اسمه.
   الشكل الثابت (تقليل الحركة، من غير جافاسكربت) كله في css/r2-trust.css. */
(function () {
  'use strict';
  var M = window.MALAM, sec = document.getElementById('trust'); if (!M || !M.feature || !sec || !sec.classList.contains('tr')) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || sec).querySelectorAll(s)); };
  var c01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, io = function (t) { t = c01(t); return t * t * (3 - 2 * t); };
  var LEGS = { n: 48, cols: 8, x: 375, y: 640, w: 375, h: 325, sole: 922.6 }, STRIDE = 0.7186, CALM = 0.4, RR = 1200;   // دورة مشي كل 2.2 ثانية

  M.feature(function (env) {
    if (env.c.reduce) return;
    var cara = $('.tr-cara'), line = $('.tr-line'), rig = $('.tr-rig'), still = $('.tr-lead'), trail = $('.tr-trail'), pat = $('.tr-pat'), stds = $$('.tr-std'), wheels = $$('.tr-wh');
    var put = function (el, t, o) { if (t !== null && el._t !== t) { el._t = t; el.style.transform = t; } if (o !== undefined && el._o !== o) { el._o = o; el.style.opacity = o; } };
    var made = [], G = {}, dead = false;
    sec.classList.add('is-live');

    /* ── هو: نصه الفوقاني صورتين (قدامه / بيبص وراه)، والرجلين شيت المشي من غير عمود ── */
    var top = null, legs = null, sheet = null, ready = false;
    var build = function () {
      if (top) return; var sm = line.clientWidth * (window.innerWidth < 768 ? 0.8 : 0.286) * (window.devicePixelRatio || 1) <= 760 ? '-sm.webp' : '-lg.webp';
      var pic = function (src, dad) { var i = new Image(); i.alt = ''; i.decoding = 'async'; i.src = src + sm; dad.appendChild(i); return i.decode(); };
      legs = document.createElement('div'); legs.className = 'tr-legs'; top = document.createElement('div'); top.className = 'tr-top'; legs.style.visibility = top.style.visibility = 'hidden'; rig.appendChild(legs); rig.appendChild(top); made = [legs, top];
      Promise.all([pic('img/walk/rig2-legs', legs), pic('img/r2/trust-lead', top), pic('img/r2/trust-lead-back', top)]).then(function () {
        if (dead) return; sheet = legs.firstChild; size(); ready = true; draw(); legs.style.visibility = top.style.visibility = ''; still.style.visibility = 'hidden'; sec.classList.add('is-rig');
      }, function () {});   // لو صورة وقعت: الوضع الثابت بيفضل
    };
    var size = function () {
      G.C = line.clientWidth; var cs = getComputedStyle(cara), n = function (k) { return parseFloat(cs.getPropertyValue(k)); }; G.me = n('--me'); G.a = n('--a'); G.g = n('--g'); G.x0 = 0.62 - G.me; G.x1 = Math.min(0, 0.5 - n('--end') - (G.a + 8 * G.g)); line.style.transformOrigin = '50% ' + (line.offsetHeight - parseFloat(getComputedStyle($('.tr-me')).bottom) + RR / 100 * G.C).toFixed(0) + 'px'; var W = rig.offsetWidth, k = W / 1100; G.body = W / 1.1 * 0.6; G.stride = G.body * STRIDE; G.wr = Math.max(1, wheels[0].ownerSVGElement.getBoundingClientRect().width * 9 / 64);
      if (!sheet) return; G.cw = Math.round(LEGS.w * k); G.ch = Math.round(LEGS.h * k); G.idx = -1;
      legs.style.cssText = 'width:' + G.cw + 'px;height:' + Math.floor(G.ch * 0.955) + 'px;left:' + (LEGS.x * k + (LEGS.w * k - G.cw) / 2).toFixed(2) + 'px;top:' + (LEGS.sole * k - (LEGS.sole - LEGS.y) / LEGS.h * G.ch).toFixed(2) + 'px';
      sheet.style.width = G.cw * LEGS.cols + 'px'; sheet.style.height = G.ch * LEGS.n / LEGS.cols + 'px';
    };

    var s = { auto: 0, v: 1, y: null, inn: 0, call: 0, hot: -1 };
    var draw = function () {
      var xk = G.x0 + (G.x1 - G.x0) * s.inn, X = xk * G.C, dist = s.auto - X, t = dist / G.stride;   // الداخل من يمين: كل بكسل بيقرّبه = بكسل مشيه
      put(line, 'rotate(' + (xk * 100 / RR * 57.29578).toFixed(5) + 'deg)');
      put(trail, 'rotate(' + ((((s.auto / G.C * 100) % 36 + 36) % 36) / RR * 57.29578).toFixed(5) + 'deg)');
      put(pat, 'translate3d(' + (((s.auto * 0.32) % (G.C * (G.C < 768 ? 1.2 : 0.55)))).toFixed(1) + 'px,0,0)');
      var w = 'rotate(' + (-(dist / G.wr) * 57.2958 % 360).toFixed(1) + 'deg)'; wheels.forEach(function (x) { put(x, w); });
      var hot = s.inn > 0.06 ? Math.max(-1, Math.min(8, Math.round((-xk - G.a) / G.g))) : -1; if (hot !== s.hot) { if (stds[s.hot]) stds[s.hot].classList.remove('is-hot'); s.hot = hot; if (stds[hot]) stds[hot].classList.add('is-hot'); }   // اللي في نص الشاشة بينوّر
      if (!ready) return;
      var i = ((Math.round(t * LEGS.n) % LEGS.n) + LEGS.n) % LEGS.n, low = Math.cos(4 * Math.PI * (t - 0.083));
      if (i !== G.idx) { G.idx = i; sheet.style.transform = 'translate3d(' + -(i % LEGS.cols) * G.cw + 'px,' + -Math.floor(i / LEGS.cols) * G.ch + 'px,0)'; }
      put(rig, 'scaleY(' + (1 - 0.004 * (1 + low)).toFixed(4) + ')'); put(top, 'rotate(' + (0.32 * low - 0.4).toFixed(3) + 'deg)');
    };
    var tick = function (time, delta) {
      var dt = Math.min(80, delta || 16.7) / 1000, y = window.scrollY, dy = s.y === null ? 0 : y - s.y; s.y = y;
      s.v += (1 + Math.min(1.5, Math.abs(dy) / Math.max(dt, 0.001) / 900) - s.v) * (1 - Math.exp(-dt / 0.35));
      s.auto += CALM * G.stride * s.v * dt;
      if (ready && s.inn > 0.98) { s.call += dt; var on = s.call % 9 > 4.2 && s.call % 9 < 6.6; if (on !== s.on) { s.on = on; sec.classList.toggle('is-call', on); } } else if (s.on) { s.on = false; s.call = 0; sec.classList.remove('is-call'); }
      draw();
    };
    var live = false, run = function (v) { if (v === live) return; live = v; sec.classList.toggle('is-near', v); s.y = null; if (v) { build(); gsap.ticker.add(tick); } else gsap.ticker.remove(tick); };
    var fit = function () { size(); draw(); };
    fit();
    // N10: القافلة بتدخل بالوقت أول ما القسم يبان. لو كلها بتساعها الشاشة بتقف في مكانها، ولو لأ (الموبايل) بتعدّي وتلف من الأول
    var go = null, start = function () {
      if (go) return; var loop = G.x1 < -0.3, far = -(0.62 + G.a + 8 * G.g), end = loop ? (far - G.x0) / (G.x1 - G.x0) : 1;
      go = gsap.fromTo(s, { inn: loop ? 0.12 : 0 }, { inn: end, duration: loop ? (G.x0 - far) / 0.15 : 8, ease: loop ? 'none' : 'sine.out', repeat: loop ? -1 : 0, onUpdate: function () { if (!live) draw(); } });
    };
    var stT = ScrollTrigger.create({ trigger: cara, start: 'top 92%', end: 'bottom top', onToggle: function (t) { if (t.isActive) { start(); go.play(); } else if (go) go.pause(); } }); if (stT.isActive) start();
    var io1 = new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) { build(); io1.disconnect(); } }, { rootMargin: '120% 0px' }); io1.observe(cara);
    var tr = ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: function (self) { run(self.isActive); }, onRefresh: function (self) { fit(); if (self.isActive) run(true); } }); run(tr.isActive);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!dead) fit(); });

    return function () {
      dead = true; if (go) go.kill(); run(false); io1.disconnect(); made.forEach(function (e) { e.remove(); }); still.style.visibility = '';
      [line, trail, pat, rig].concat(wheels).forEach(function (e) { e.style.transform = ''; e._t = undefined; });
      stds.forEach(function (e) { e.classList.remove('is-hot'); }); sec.classList.remove('is-live', 'is-near', 'is-call', 'is-rig');
    };
  });
})();
