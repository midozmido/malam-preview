/* مَعْلَم — الأعمال في الرئيسية (الجولة 3). صاحب العلم واقف في نص الشاشة، يمشي لمكانه على أرض الكوكب ويثبت. بعدها المشاريع بتلف حوالين الكوكب:
   كل لوحة تيجي من الشمال، يلف لها، تعدّي وراه، وتقف قدامه، فيشرحها بكلام مكتوب عنها أصلًا، ويشاور للزائر يضغط.
   u = كام شاشة اتسكرولت من أول ما المسرح لزق. مكان كل حاجة محسوب من u بس، فالرجوع لفوق بيمشي نفس الطريق بالعكس.
   الشكل الثابت (تقليل الحركة، شاشة قصيرة، من غير جافاسكربت) كله في css/r2-home-works.css. */
(function () {
  'use strict';
  var M = window.MALAM, sec = document.getElementById('works'); if (!M || !M.feature || !sec || !sec.classList.contains('hw')) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || sec).querySelectorAll(s)); };
  var c01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, io = function (t) { t = c01(t); return t * t * (3 - 2 * t); }, mix = function (a, b, t) { return a + (b - a) * t; };
  var stroll = function (u) { var r = 0.2, v = 1 / (1 - r); return u <= 0 ? 0 : u >= 1 ? 1 : u < r ? v * u * u / (2 * r) : u > 1 - r ? 1 - v * (1 - u) * (1 - u) / (2 * r) : v * (u - r / 2); };
  var HX = window.HX;
  /* المواعيد: المشي، وبعده كل لوحة بتاخد GO شاشة وهي جاية وSTAY وهي واقفة */
  var W0 = -0.04, W1 = 0.52, FIRST = 0.36, GO = 0.5, STAY = 0.42, PER = GO + STAY;

  M.feature(function (env) {
    var c = env.c; if (c.reduce || c.short || !HX) return;
    var stage = $('.hw__stage'), head = $('.hw__head'), lead = $('.lead', head), man = $('.hw__man'), say = $('.hw-say'), hi = $('.hw-hi'), tips = $$('.hw-say__t'), nav = $('.hw__nav'), sun = $('.hw__sun'), trail = $('.hw__trail'), FLAT = 60000;   // أرض مستوية (MK 31/12): نفس الحسابات بنصف قطر كبير جدًا
    trail.innerHTML = '<line/><line/>'; var rings = $$('line', trail);
    var cards = $$('.hw-c').map(function (el) {
      var a = $('.hw-c__a', el), mk = function (cls, dad) { var e = document.createElement('i'); e.className = cls; e.setAttribute('aria-hidden', 'true'); dad.appendChild(e); return e; };
      return { el: el, a: a, sh: mk('hw-c__sh', el), dim: mk('hw-c__dim', a), img: $('.hw-c__img', el), pic: $('.hw-c__pic', el), box: $('.hw-c__objs', el), objs: $$('.hw-o', el).map(function (o) { var cs = o.style; return { el: o, x: +cs.getPropertyValue('--sx'), y: +cs.getPropertyValue('--sy'), r: +cs.getPropertyValue('--sr'), z: +cs.zIndex || 1 }; }) };
    });
    var N = cards.length, LAST = N - 1, HOLD = 4.8, made = [], G = {}, posed = '', on = -1, off = [];
    var listen = function (el, ev, fn, o) { el.addEventListener(ev, fn, o); off.push(function () { el.removeEventListener(ev, fn, o); }); };
    var put = function (el, t, o) { if (el._t !== t && t !== null) { el._t = t; el.style.transform = t; } if (o !== undefined) { o = o < 0.004 ? 0 : o > 0.996 ? 1 : Math.round(o * 1000) / 1000; if (el._o !== o) { el._o = o; el.style.opacity = o; } } };
    var flag = function (el, cls, v) { var k = '_' + cls; if (el[k] !== v) { el[k] = v; el.classList.toggle(cls, v); } };
    sec.classList.add('is-live'); sec.style.setProperty('--run', '0px');   // N9: من غير تثبيت. القسم بيشتغل بالوقت أول ما يبان

    /* الفهرس: أسامي المشاريع بالترتيب، والضغطة بتودّي لمكانه */
    nav.hidden = false;
    var tabs = cards.map(function (k, i) {
      var b = document.createElement('button'), nm = $('.hw-c__name', k.el); b.type = 'button'; b.textContent = (nm || $('.hw-c__go', k.el)).textContent.trim();
      listen(b, 'click', function () { travel(i); }); nav.appendChild(b); return b;
    });
    var travel = function (i) { aim(i); s.wait = -7; };       // اختار بنفسه: بنستنى عليه شوية وبعدها نكمّل
    tips.forEach(function (t, i) { listen(t, 'click', function () { cards[i].a.click(); }); });

    var measure = function () {
      var W = stage.clientWidth, H = stage.clientHeight, stack = W < 760 || W / H < 1, st = getComputedStyle(sec), gut = parseFloat(getComputedStyle(nav).getPropertyValue('padding-left')) || 20;
      flag(sec, 'is-stack', stack); lead.style.display = stack && H < 720 ? 'none' : '';
      G.W = W; G.H = H; G.stack = stack; G.body = parseFloat(st.getPropertyValue('--hx-body')) || 240;
      var pr = document.createElement('i'); pr.style.cssText = 'position:absolute;visibility:hidden;width:var(--hx-body);height:var(--hdr-h)'; stage.appendChild(pr); G.body = pr.offsetWidth; pr.remove();
      gut = parseFloat(getComputedStyle(head).paddingLeft);
      var b = G.body, half = (HX.stride('works') || b * 0.7186) / 2, top = head.offsetTop + head.offsetHeight, leg;
      if (stack) {
        G.fy = H - 66; leg = 12; G.gy = Math.round(G.fy - b * 1.03);
        G.cw = Math.min(W - 2 * Math.min(gut, 20) + 4, 660); G.ch = Math.min(G.gy - leg - top - 14, G.cw * (W < 760 ? 1.22 : 0.62)); G.cx = W / 2; G.R = FLAT; G.px = W / 2;
        G.reach = Math.max(1, Math.round((W / 2 - Math.max(W * 0.17, b * 0.4)) / half)) * half;
      } else {
        var ph = Math.max(104, Math.min(190, H * 0.17)); leg = Math.round(H * 0.022) + 4; G.gy = Math.round(H - ph); G.fy = G.gy + Math.round(H * 0.045);
        G.ch = Math.min(H * 0.475, G.gy - leg - top - H * 0.028); G.cw = Math.min(W * 0.56, G.ch * 1.86, 1080); G.ch = Math.min(G.ch, G.cw / 1.6);
        G.cx = W - gut - G.cw / 2; G.R = FLAT; G.px = W * 0.56;
        G.reach = Math.max(1, Math.round((W / 2 - Math.min(W * 0.285, G.cx - G.cw / 2 - b * 0.5)) / half)) * half;
      }
      G.leg = leg; G.man = W / 2 - G.reach; G.stride = half * 2;
      var set = function (k, v) { sec.style.setProperty(k, v); };
      set('--ph', H - G.gy + 'px'); set('--R', G.R + 'px'); set('--px', G.px + 'px'); set('--cw', G.cw.toFixed(1) + 'px'); set('--ch', G.ch.toFixed(1) + 'px'); set('--leg', leg + 'px');
      G.xl = W * 0.035 - G.cw * 0.33; G.xr = W * 0.965 + G.cw * 0.33; if (stack) { G.xl = -G.cw * 0.42; G.xr = W + G.cw * 0.42; }
      /* الكلام: فوق راسه على الديسكتوب، وجنبه على الموبايل */
      var sw, sx, sy, hd = G.man - b * 0.02;
      if (stack) { sx = G.man + b * 0.49; sw = Math.min(W - sx - 14, 380); sy = G.fy - b * 0.99; }
      else { sw = Math.min(350, G.cx - G.cw / 2 - 44); sx = Math.max(22, Math.min(hd - sw * 0.5, G.cx - G.cw / 2 - 18 - sw)); sy = G.fy - b * 1.075; }
      set('--sw', sw.toFixed(1) + 'px'); set('--so', (stack ? 0 : c01((hd - sx) / sw) * 100).toFixed(1) + '%'); put(say, 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0)');
      cards.forEach(function (o) { if (o.box) o.box.style.setProperty('--pic', o.pic.offsetHeight + 20 + 'px'); });
      if (hi) { G.hx = W / 2 + b * 0.16; G.hy = G.fy - b * 1.32; if (stack) { G.hx = Math.min(G.hx, W - hi.offsetWidth - 16); G.hy = G.fy - b * 1.36; } }
      rings.forEach(function (r) { r.setAttribute('x1', -W * 5); r.setAttribute('x2', W * 6); r.setAttribute('y1', G.gy + (stack ? 14 : 12)); r.setAttribute('y2', G.gy + (stack ? 14 : 12)); });

    };
    var fall = function (x) { var d = x - G.px; return d * d / (2 * G.R); };

    var s = { u: -0.3, us: null, mx: 0, my: 0, px: 0, py: 0, hold: 0, pos: -1, to: -1, wait: 0, tw: null, over: false };
    if (c.fine) { listen(stage, 'pointermove', function (e) { if (e.pointerType === 'mouse') { s.mx = e.clientX / G.W * 2 - 1; s.my = e.clientY / G.H * 2 - 1; } }); listen(stage, 'pointerleave', function () { s.mx = s.my = 0; }); }
    /* G5: المشاريع بتتبدّل لوحدها أول ما الزائر يوصل، وبتقف عند آخر واحد. الماوس على اللوحة أو الفوكس جواها بيوقّف العدّ */
    var aim = function (i) { if (s.to === i) return; s.to = i; s.wait = 0; if (s.tw) s.tw.kill(); s.tw = gsap.to(s, { pos: i, duration: i < 0 ? 0.6 : 1.25 + 0.2 * Math.min(3, Math.abs(i - s.pos)), ease: 'sine.inOut' }); };
    var place = function (shown) { var x = G.man + G.reach - shown; put(man, 'translate3d(' + x.toFixed(2) + 'px,' + (G.fy + fall(x)).toFixed(2) + 'px,0)'); };

    var draw = function () {
      var u = s.us, pos = s.pos;
      var near = Math.round(pos), k0 = Math.abs(pos - near), all = c01((pos + 1) / N);
      /* اللوحات */
      cards.forEach(function (o, i) {
        var d = i - pos, k = Math.abs(d), sg = d > 0 ? 1 : -1, vis = k < 1.02; flag(o.el, 'is-vis', vis); flag(o.el, 'is-on', k < 0.3); if (!vis) return;
        var e = Math.min(1, k), x = mix(G.cx, sg > 0 ? G.xl : G.xr, e), sc = 1 - 0.34 * e, act = 1 - e;
        put(o.el, 'translate3d(' + (x - G.cw / 2).toFixed(2) + 'px,' + (G.gy + fall(x) * 0.8 - G.leg - G.ch).toFixed(2) + 'px,0) perspective(1500px) rotateZ(' + ((x - G.px) / G.R * (24 + 26 * e)).toFixed(3) + 'deg) rotateY(' + (-sg * 44 * Math.sin(Math.min(1, e * 1.1) * Math.PI / 2) + s.px * 3.2 * act).toFixed(3) + 'deg) rotateX(' + (-s.py * 2 * act).toFixed(3) + 'deg) scale(' + sc.toFixed(4) + ')');
        put(o.dim, null, io(e * 1.05) * 0.74);
        if (o.img) put(o.img, 'translate3d(' + (d * -5).toFixed(2) + '%,0,0) scale(1.12)');
        o.objs.forEach(function (b) {   // المجسمات بتتجمّع في مكانها وهي داخلة، وبتتأخر سنة وهي خارجة
          var w = sg > 0 ? io(c01(k / 0.8)) : k * 0.22, pz = b.z * 3 * act;
          put(b.el, 'translate3d(' + (b.x * w * G.cw * 0.3 + d * G.cw * 0.02 * b.z + s.px * pz).toFixed(2) + 'px,' + (b.y * w * G.ch * 0.42 + s.py * pz * 0.6).toFixed(2) + 'px,0) rotate(' + (b.r * w).toFixed(2) + 'deg)');
        });
      });
      put(trail, 'translate3d(' + (pos * (G.cx - G.xl) * 0.9).toFixed(1) + 'px,0,0)');
      put(sun, 'translate3d(' + (G.man - G.body * 0.35).toFixed(1) + 'px,' + (G.gy - G.H * 0.02 + (1 - all) * G.H * 0.12).toFixed(1) + 'px,0) scale(' + (0.8 + all * 0.24).toFixed(3) + ')', 0.45 + all * 0.5);
      /* مين اللي واقف قدامه دلوقتي */
      var cur = near >= 0 && k0 < 0.3 ? near : -1;
      if (cur !== on) { on = cur; s.hold = 0; if (cur >= 0) HX.pulse('works'); }
      tabs.forEach(function (b, i) { var v = i === Math.max(0, near); if (b._v !== v) { b._v = v; b.classList.toggle('is-on', v && pos > -0.5); if (v) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); } else if (v) b.classList.toggle('is-on', pos > -0.5); });
      tips.forEach(function (t, i) { var a = c01((0.26 - Math.abs(i - pos)) / 0.16); flag(t, 'is-vis', a > 0); if (a > 0 || t._o) put(t, (G.stack ? 'translate3d(' + ((1 - a) * -10).toFixed(1) + 'px,0,0)' : 'translate3d(0,' + ((1 - a) * 12).toFixed(1) + 'px,0)') + ' scale(' + (0.9 + 0.1 * io(a)).toFixed(3) + ')', a); });
      if (hi) { var ha = io((u + 0.42) / 0.16) * (1 - io((u - 0.01) / 0.1)); put(hi, 'translate3d(' + G.hx.toFixed(1) + 'px,' + (G.hy + (1 - ha) * 10).toFixed(1) + 'px,0) scale(' + (0.86 + 0.14 * ha).toFixed(3) + ')', ha); }
      /* هو: يمشي من النص لمكانه، يبص للي جاي، يقدّمه، وبعدها يشاور «اضغط» */
      posed = cur < 0 ? 'look' : s.hold % 6.4 < 2.6 ? 'ask' : 'tap';
      var wk = (u - W0) / (W1 - W0), gd = stroll(wk) * G.reach;
      if (!(wk > 0 && wk < 1 ? HX.walk('works', gd, (gd - G.reach) / G.stride + 0.25, 'look') : HX.stand('works', posed, gd))) { HX.set('works', posed); place(gd); }
      HX.light('works', 0.4 + all * 0.35);
    };
    var tick = function (time, delta) {
      var dt = Math.min(120, delta || 16.7); var r = sec.getBoundingClientRect(), H = window.innerHeight;
      // N9: الساعة بتبدأ أول ما نص القسم يبان، ومالهاش علاقة بالسكرول. وبترجع للأول لما القسم يبعد خالص
      if (r.top > H * 0.98 || r.bottom < 0) { if (s.u > -0.3) { s.u = -0.3; s.us = null; aim(-1); } } else if (s.u > -0.3 || (r.top < H * 0.55 && r.bottom > H * 0.45)) s.u = Math.min(1, s.u + dt / 1000 * 0.36);
      if (s.us === null) s.us = s.u; s.us += (s.u - s.us) * (1 - Math.exp(-dt / (env.lenis ? 45 : 90))); if (Math.abs(s.u - s.us) < 0.0004) s.us = s.u;
      var ez = 1 - Math.exp(-dt / 240); s.px += (s.mx - s.px) * ez; s.py += (s.my - s.py) * ez; s.hold += dt / 1000;
      if (s.to < 0) { if (s.u >= 0.3) aim(0); }
      else if (!document.hidden && !s.over && r.top < H * 0.6 && r.bottom > H * 0.4 && !(stage.contains(document.activeElement) && document.activeElement.matches(':focus-visible'))) { s.wait += dt / 1000; if (s.wait > HOLD) aim(s.to < LAST ? s.to + 1 : 0); }
      draw();
    };
    var live = false, run = function (v) { if (v === live) return; live = v; sec.classList.toggle('is-near', v); if (v) { s.us = null; gsap.ticker.add(tick); } else gsap.ticker.remove(tick); };
    var fit = function (st) { G.y0 = st.start + stage.offsetHeight; measure(); s.us = null; tick(0, 0.01); };
    cards.forEach(function (o) { listen(o.a, 'pointerenter', function (e) { if (e.pointerType === 'mouse') s.over = true; }); listen(o.a, 'pointerleave', function () { s.over = false; }); });
    HX.start('works', 'look');
    HX.walker('works', { top: 'furl', place: place, ready: function () { if (live) { measure(); draw(); } } });
    var tr = ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: function (self) { run(self.isActive); }, onRefresh: function (self) { fit(self); if (self.isActive) run(true); } });
    fit(tr); run(tr.isActive);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (sec.classList.contains('is-live')) fit(tr); });

    return function () {
      run(false); if (s.tw) s.tw.kill(); off.forEach(function (f) { f(); }); HX.reset('works'); nav.textContent = ''; nav.hidden = true; lead.style.display = '';
      sec.classList.remove('is-live', 'is-near', 'is-stack'); sec._isstack = undefined; sec['_is-stack'] = undefined; sec.removeAttribute('style');
      var clean = function (el) { el.style.transform = ''; el.style.opacity = ''; el._t = el._o = undefined; };
      [man, say, sun, trail].concat(hi || [], tips).forEach(clean);
      tips.forEach(function (t) { t.classList.remove('is-vis'); t['_is-vis'] = undefined; });
      cards.forEach(function (o) { if (o.box) o.box.style.removeProperty('--pic'); [o.el].concat(o.img || [], o.objs.map(function (b) { return b.el; })).forEach(clean); o.el.classList.remove('is-vis', 'is-on'); o.el['_is-vis'] = o.el['_is-on'] = undefined; o.sh.remove(); o.dim.remove(); });
    };
  });
})();
