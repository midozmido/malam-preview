/* مَعْلَم — الطريقة (الجولة 3): صاحب العلم نازل الدرب محطة محطة مع السكرول. الشكل الثابت كله في css/r2-method.css.
   كل حاجة بتتحسب من مكان السكرول، فالرجوع لفوق بيرجّع كل حاجة، وهو نفسه بيلف ويطلع الدرب ماشي لقدام مش لورا.
   صاحب العلم نسختين فوق بعض: mtA وشّه شمال و mtB معكوسة وشّها يمين. واحدة بس ظاهرة، والتبديل بينهم دوبان وهو واقف (الموبايل: وهو ورا الكارت). */
(function () {
  'use strict';
  var M = window.MALAM, HX = window.HX; if (!M || !M.feature) return;
  var sec = document.querySelector('.mt'); if (!sec) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || sec).querySelectorAll(s)); };
  var c01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  // بداية ونهاية ناعمة والنص بسرعة ثابتة
  var stroll = function (u) { var r = 0.24, v = 1 / (1 - r); u = c01(u); return u < r ? v * u * u / (2 * r) : u > 1 - r ? 1 - v * (1 - u) * (1 - u) / (2 * r) : v * (u - r / 2); };
  var stage = $('.mt__stage'), stops = $$('.mt__s'), meas = $$('.mt__m'), lit = $('.mt__lit'), litIn = lit && lit.firstElementChild, roads = $$('.mt__road');
  var A = { key: 'mtA', dir: -1, el: $('.mt__me--mtA') }, B = { key: 'mtB', dir: 1, el: $('.mt__me--mtB') };

  /* الأوضاع: بيبص على المحطة الأول، وبعدها يشرحها. الموبايل الكارت تحته، فبيشاور لتحت */
  var POSE = {
    desk: [['guide', 'present', 'point-down'], ['look-up-flag', 'present'], ['look-up-flag', 'guide'], ['look-up-flag', 'approve'], ['scope', 'present'], ['invite']],
    stack: [['present', 'point-down'], ['look-up-flag', 'point-down'], ['present', 'point-down'], ['point-down', 'approve'], ['scope', 'point-down'], ['invite']]
  };

  /* ── القياس: الدرب نقط (x, y, مسافة) من أماكن المحطات الفعلية، في أي مقاس ── */
  var G = null;
  function measure(live) {
    var R = stage.getBoundingClientRect(), W = R.width, H = R.height, desk = window.innerWidth >= 1024, i, k, n = 40;
    var pts = stops.map(function (s, j) {
      var q = $('.mt__spot', s).getBoundingClientRect(), card = $('.mt__c,.mt__ms', s), b = card && card.getBoundingClientRect(), row = $('.mt__row', s).getBoundingClientRect();
      return { x: q.left - R.left, y: q.top - R.top, k: parseFloat(getComputedStyle(s).getPropertyValue('--k')) || 1, top: b ? b.top - R.top : 0, bot: b ? b.bottom - R.top : 0, row: row.top - R.top, h: row.height };
    });
    pts.forEach(function (p, j) { p.face = desk ? (j === 1 || j === 3 ? 1 : -1) : (j % 2 ? 1 : -1); });   // وشّه ناحية الكارت
    var path = [], legs = [];
    for (i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], seg = [];
      if (desk) for (k = 0; k <= n; k++) { var u = k / n; seg.push([a.x + (b.x - a.x) * (0.5 - 0.5 * Math.cos(Math.PI * u)), a.y + (b.y - a.y) * u]); }
      else {
        // بيكمّل ناحية وشّه وينزل ورا الكارت، ويطلع من تحته من الحرف اللي هيمشي منه للمحطة الجاية
        var e1 = a.x + a.face * W * 0.19, x2 = b.face > 0 ? W * 0.05 : W * 0.95, y2 = b.y - b.h * 0.3, K = [[a.x, a.y], [e1, a.y + 34], [(e1 + x2) / 2 + a.face * W * 0.06, (a.y + 34 + y2) / 2], [x2, y2], [b.x, b.y]], P = [K[0]].concat(K, [K[4]]);
        for (var s = 1; s < 5; s++) for (k = s > 1 ? 1 : 0; k <= 12; k++) seg.push([0, 1].map(function (c) { var t = k / 12, p0 = P[s - 1][c], p1 = P[s][c], p2 = P[s + 1][c], p3 = P[s + 2][c]; return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t); }));
        for (k = 1; k < seg.length; k++) seg[k][1] = Math.max(seg[k][1], seg[k - 1][1]);
        var body = parseFloat(getComputedStyle(sec).getPropertyValue('--hx-body')) || 180, pad = 20 + body * 0.3 * Math.max(a.k, b.k);   // جسمه وإيده جوه الشاشة طول المشوار
        for (k = 1; k < seg.length - 1; k++) seg[k][0] = Math.max(Math.min(pad, a.x, b.x), Math.min(Math.max(W - pad, a.x, b.x), seg[k][0]));
      }
      legs.push({ pts: seg, swap: desk ? null : a.bot - 10 });
    }
    // الرسمة نفسها (البكسل الفعلي)
    var d = ''; legs.forEach(function (l) { l.pts.forEach(function (p) { d += (d ? ' ' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }); });
    roads.forEach(function (r) { r.setAttribute('viewBox', '0 0 ' + W.toFixed(1) + ' ' + H.toFixed(1)); r.firstElementChild.setAttribute('d', d); }); sec.classList.add('has-road');
    G = { W: W, H: H, desk: desk, st: pts, legs: legs }; if (!live) return;
    // المسافة اللي بيمشيها: طول الدرب ÷ حجمه في المكان ده، متظبطة على عدد خطوات صحيح لكل مشوار (فبيقف ورجليه جنب بعض)
    var half = (HX.stride('mtA') || 1) / 2, D = 0;
    legs.forEach(function (l, j) {
      var a = pts[j], b = pts[j + 1], L = [0], len = 0;
      for (k = 1; k < l.pts.length; k++) { var q = l.pts[k], o = l.pts[k - 1], z = a.k + (b.k - a.k) * k / l.pts.length; len += Math.hypot(q[0] - o[0], q[1] - o[1]) / z; L.push(len); }
      var steps = Math.max(2, Math.round(len / half)), f = steps * half / len; l.L = L.map(function (v) { return v * f; }); l.D0 = D; l.len = steps * half; D += l.len;
      if (l.swap !== null) { for (k = 0; k < l.pts.length - 1 && l.pts[k][1] < l.swap; k++); l.sw = l.L[k] / l.len; }
    });
    pts.forEach(function (p, j) { p.D = j < legs.length ? legs[j].D0 : D; });
    G.half = half; G.total = D;
    [A, B].forEach(function (m) { var o = m.el.offsetParent.getBoundingClientRect(); m.ox = o.left - R.left; m.oy = o.top - R.top; });
    // محطات السكرول: رجليه على ارتفاع F من الشاشة
    var top = R.top + window.scrollY, vh = window.innerHeight, F = desk ? 0.68 : vh < 740 ? 0.44 : 0.47, p = pts[2].y - pts[1].y;
    pts.forEach(function (q, j) { var c = top + q.y - F * vh; q.c = c; q.a = j ? c - p * (desk ? 0.1 : 0.05) : -1e9; q.b = j === pts.length - 1 ? 1e9 : c + (j ? p * (desk ? 0.16 : 0.2) : desk ? vh * 0.2 : pts[0].bot - pts[0].top - 60); q.in0 = j ? q.a : c - vh * 0.34; });
  }
  function at(D) {   // المكان على الدرب عند المسافة D
    var i = 0; while (i < G.legs.length - 1 && D > G.legs[i + 1].D0) i++;
    var l = G.legs[i], v = Math.max(0, Math.min(l.len, D - l.D0)), lo = 0, hi = l.L.length - 1;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (l.L[m] <= v) lo = m; else hi = m; }
    var t = (v - l.L[lo]) / Math.max(1e-6, l.L[hi] - l.L[lo]), p = l.pts[lo], q = l.pts[hi], u = v / l.len, a = G.st[i], b = G.st[i + 1];
    return { x: p[0] + (q[0] - p[0]) * t, y: p[1] + (q[1] - p[1]) * t, k: a.k + (b.k - a.k) * u, tilt: 5.5 * Math.sin(Math.PI * u) * (b.x > a.x ? 1 : -1) * (G.desk ? 1 : 0) };
  }

  M.feature(function (env) {
    if (env.c.reduce || !HX) { measure(false); var re = function () { measure(false); }; ScrollTrigger.addEventListener('refresh', re); return function () { ScrollTrigger.removeEventListener('refresh', re); }; }
    sec.classList.add('is-live');
    var cur = null, sign = { mtA: 1, mtB: 1 }, near = false, pos = null, last = 0, way = 1, acc = 0, now = -2, mark = '', flipT = 0, off = [];
    /* N20: توجيه دايم فوق راس صاحب العلم، جملة لكل محطة، وآخرها على «شوف كيف نشتغل». اللمس «اسحب» والماوس «مرّر» */
    var W1 = window.matchMedia('(hover:none)').matches ? 'اسحب' : 'مرّر';
    var SAY = [W1 + ' أكثر، ونبدأ الدرب', 'هنا نسمع منك. ' + W1 + ' أكثر', 'انزل أكثر عشان تعرف أكثر', W1 + ' أكثر، باقي خطوة', 'قرّبنا نوصل، كمّل', env.c.desk ? 'اضغط هنا، وشوف كيف نشتغل' : 'اضغط تحت، وشوف شغلنا'];
    var tip = document.createElement('div'), tipIn = document.createElement('span'), tipAt = -1, tipW = 200, tipUp = 200, tipT = 0; tip.className = 'mt__tip'; tip.setAttribute('aria-hidden', 'true'); tip.appendChild(tipIn); stage.appendChild(tip);
    var tipFit = function () { tipW = tipIn.offsetWidth; var pr = document.createElement('i'); pr.style.cssText = 'position:absolute;visibility:hidden;height:var(--hx-body)'; stage.appendChild(pr); tipUp = (pr.offsetHeight || 180) * 1.12 + 10; pr.remove(); };
    var talk = function (i) { if (i === tipAt) return; tipAt = i; clearTimeout(tipT); tip.classList.remove('is-on'); tipT = setTimeout(function () { tipIn.textContent = SAY[i]; tipFit(); tip._v = ''; tip.classList.add('is-on'); step(); }, 180); };
    var on = function (el, ev, fn) { el.addEventListener(ev, fn); off.push(function () { el.removeEventListener(ev, fn); }); };
    var put = function (m, D) {
      var q = at(D), v = 'translate3d(' + (q.x - m.ox).toFixed(2) + 'px,' + (q.y - m.oy).toFixed(2) + 'px,0) skewY(' + q.tilt.toFixed(2) + 'deg) scale(' + q.k.toFixed(4) + ')';
      if (m.v !== v) { m.v = v; m.el.style.transform = v; }
      if (m === cur && tip) { // الموبايل: الجملة جنب راسه ناحية إيده (عكس العلم)، عشان فوقه كارت المحطة اللي قبلها
        var half = tipW / 2, tx = G.desk ? q.x : q.x + (m === A ? -1 : 1) * (half + tipUp * 0.17), tv = 'translate3d(' + Math.max(half + 14, Math.min(G.W - half - 14, tx)).toFixed(1) + 'px,' + (q.y - tipUp * q.k * (G.desk ? 1 : 0.57)).toFixed(1) + 'px,0)'; if (tip._v !== tv) { tip._v = tv; tip.style.transform = tv; } }
      if (m === cur) { var y = (q.y - G.H).toFixed(1); if (lit._y !== y) { lit._y = y; lit.style.transform = 'translate3d(0,' + y + 'px,0)'; litIn.style.transform = 'translate3d(0,' + (-y) + 'px,0)'; } }
    };
    var use = function (m) { if (cur === m) return; cur = m; A.el.classList.toggle('is-off', m !== A); B.el.classList.toggle('is-off', m !== B); };
    var walking = function (m) { return m.hx.classList.contains('is-walk'); };
    [A, B].forEach(function (m) {
      m.hx = $('.hx', m.el); HX.start(m.key, m === A ? 'guide' : 'present'); HX.light(m.key, 0.5);
      HX.walker(m.key, { top: 'flag', mirror: m === B, ready: function () { measure(true); step(true); }, place: function (shown) { if (G && G.total) put(m, shown * sign[m.key]); } });
    });
    var stand = function (m, pose, D) { if (!HX.stand(m.key, pose, D * sign[m.key])) { HX.set(m.key, pose); put(m, D); } };
    var setNow = function (i, reach) {
      var k = i + ':' + reach; if (k === mark) return; mark = k;
      stops.forEach(function (s, j) { s.classList.toggle('is-now', j === i); s.classList.toggle('is-on', j <= reach); });
      talk(reach);
      if (i >= 0 && i !== now && cur) HX.pulse(cur.key); now = i;
    };
    var step = function (force) {
      if (!G || !G.total) return;
      var st = G.st, i = 0, sc = pos; while (i < st.length - 1 && sc >= st[i + 1].a) i++;
      var a = st[i], b = st[i + 1], poses = POSE[G.desk ? 'desk' : 'stack'][i];
      if (!b || sc <= a.b) {                                       // واقف في المحطة
        var u = c01((sc - a.in0) / (Math.min(a.b, a.c + 400) - a.in0)), pose = poses[Math.min(poses.length - 1, Math.floor(u * poses.length * 0.999 + (i ? 0.14 : 0)))], m = a.face < 0 ? A : B;
        if (!cur || force === 'cut') use(m);
        if (cur !== m && walking(cur)) stand(cur, 'look-up-flag', a.D);   // بيكمّل خطوته ويقف الأول، وبعدها يلف للكارت
        else { if (cur !== m) { sign[m.key] = 1; m.flip = true; stand(m, pose, a.D); use(m); } else stand(m, pose, a.D); }
        if (!i) { var z = Math.floor(u * 3.2 - 0.12); meas.forEach(function (e, j) { e.classList.toggle('is-lit', j === Math.min(2, z)); }); }
        setNow(i, i); HX.light(cur.key, 0.7); return;
      }
      var l = G.legs[i], w = stroll((sc - a.b) / (b.a - a.b)), D = l.D0 + l.len * w, left;
      // اتجاه المشي على الشاشة في الحتة دي من الدرب (الموبايل بيتقلب ورا الكارت)
      left = G.desk ? (b.x < a.x ? -1 : 1) : (w < l.sw ? a.face : b.face); var me = left * way < 0 ? A : B;
      if (cur !== me) { use(me); }
      if (sign[me.key] !== way) sign[me.key] = way;
      if (!HX.walk(me.key, D * way, 0.25 + D * way / (G.half * 2), w < 0.5 ? 'look-up-flag' : 'present')) put(me, D);
      if (!i) meas.forEach(function (e) { e.classList.remove('is-lit'); });
      setNow(-1, w > (G.desk ? 0.8 : 0.42) ? i + 1 : i); HX.light(me.key, 0.42);
    };
    var tick = function (t, dt) {
      if (!near || !G) return;
      var y = window.scrollY; if (pos === null || Math.abs(y - pos) > window.innerHeight * 2) pos = y;
      var d = env.lenis ? y - pos : (y - pos) * (1 - Math.exp(-Math.min(60, dt || 16) / 95)); if (Math.abs(y - pos) < 0.3) d = y - pos; pos += d;
      // لف وطلع الدرب: بعد 26px سكرول في الاتجاه التاني، مش من أول هزّة
      if (d) { acc = acc * d < 0 ? d : acc + d; if (Math.abs(acc) > 26) way = acc > 0 ? 1 : -1; }
      step();
    };
    var refit = function () { measure(true); if (near) { pos = window.scrollY; step('cut'); } };
    var io = new IntersectionObserver(function (es) { near = es[es.length - 1].isIntersecting; sec.classList.toggle('is-near', near); if (near) { pos = null; } }, { rootMargin: '30% 0px' });
    measure(true); pos = window.scrollY; step(); io.observe(sec);
    gsap.ticker.add(tick); ScrollTrigger.addEventListener('refresh', refit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (G) refit(); });
    return function () {
      clearTimeout(tipT); tip.remove(); gsap.ticker.remove(tick); ScrollTrigger.removeEventListener('refresh', refit); io.disconnect(); off.forEach(function (f) { f(); });
      [A, B].forEach(function (m) { HX.reset(m.key); m.el.style.transform = ''; m.v = ''; m.el.classList.remove('is-off'); });
      lit.style.transform = litIn.style.transform = ''; lit._y = null; cur = null; mark = '';
      stops.concat(meas).forEach(function (s) { s.classList.remove('is-on', 'is-now', 'is-lit'); }); sec.classList.remove('is-live', 'is-near');
    };
  });
})();
