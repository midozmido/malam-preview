/* صاحب العلم 3D: تبديل أوضاعه. مفيش اعتماد على أي مكتبة.
   HX.start(key, pose)  المشهد بقى حي ويبدأ بالوضع ده (من غير حركة). بيتندَه لما الحركة تكون مسموحة بس.
   HX.set(key, pose)    بدّل للوضع ده. نفس الوضع مرتين = ولا حاجة، ومشهد مش موجود أو مش حي = ولا حاجة.
   HX.light(key, 0..1)  نور المشهد عليه (الهالة والضل الطويل).
   HX.pulse(key)        نفخة نور ونَفَس من غير تغيير الوضع (النور وصل له، غرس العلم).
   HX.reset(key)        يرجع للوضع الثابت اللي في الـHTML (تنضيف عند تغيير المقاس أو تقليل الحركة).

   المشي (بيتندَه لما الحركة مسموحة بس، ومن غيره الوضع الثابت زي ما هو):
   HX.walker(key, { top: 'flag' | 'furl', rest: 'stand' | 'step', place: fn(shown, extra) })   جهّز المشي للمشهد. المشهد هو اللي بيحط الشخصية أو الأرض في مكانها جوه place.
   HX.walk(key, d, t, pose)   الأرض اتحركت d بكسل تحته من أول المشهد. t دور الخطوة (1 = دورة كاملة). pose الوضع اللي يقف عليه لو السكرول وقف هنا.
   HX.stand(key, pose, d)     وصل محطة عند المسافة d: يكمّل خطوته ويقف على الوضع ده.
   HX.stride(key)             طول الدورة الكاملة (خطوتين) بالبكسل = 71.86% من طول جسمه.
   القاعدة: الفريم والأرض من نفس الرقم (shown)، فالقدم اللي على الأرض مابتتزحلقش. لما السكرول يقف في نص خطوة بيكمّلها ويقف، والفرق الصغير ده (extra) بيدوب أول ما يمشي تاني.
   الحياة وهو ماشي (نطّة الجسم، ميلة لقدام، رفرفة العلم، نفَس الضل) بتتضرب كلها في رقم بيوصل صفر بالظبط لما يقف، فالتبديل مع الوضع الثابت من غير نطّة. */
(function () {
  'use strict';
  var scenes = {}, GAP = 260;                                  // أقل وقت بين تبديلين: السكرول السريع بيعدّي على الأوضاع اللي في النص من غير زغللة
  function get(key) {
    if (scenes[key]) return scenes[key];
    var el = document.querySelector('[data-hx="' + key + '"]'); if (!el) return null;
    var poses = {}; Array.prototype.forEach.call(el.querySelectorAll('.hx__p'), function (i) { i.decoding = 'sync'; poses[i.getAttribute('data-pose')] = i; });   // sync: الصورة ونور الشروق اللي عليها يظهروا في نفس الفريم
    var first = el.querySelector('.hx__p.is-on');
    return (scenes[key] = { el: el, poses: poses, rest: first && first.getAttribute('data-pose'), cur: null, want: null, live: false, last: 0, tm: 0, sun: -1, fx: [],
      fig: el.querySelector('.hx__fig'), puff: el.querySelector('.hx__puff'), flash: el.querySelector('.hx__flash'), warm: el.querySelector('.hx__warm') });
  }
  // الصورة محمّلة ومفكوكة قبل ما تظهر، فمفيش فلاش في أول تبديل
  function ready(img, done) {
    // المتصفح ساعات بيسيب decode معلّق لو الصورة بتتبدّل لمقاس تاني في نفس اللحظة: بعد 800ms بنكمّل من غيره
    var once = function () { var d = done; done = function () {}; d(); };
    var dec = function () { if (img.decode) { img.decode().then(once, once); setTimeout(once, 800); } else once(); };
    if (img.complete && img.naturalWidth) dec(); else img.addEventListener('load', dec, { once: true });
  }
  // قناع الدفا بياخد نفس ملف الصورة اللي ظاهرة (متحمّل أصلًا، فمفيش طلب جديد)
  function mask(s, pose) {
    var img = s.poses[pose]; if (!s.warm || !img || !img.currentSrc) return;
    s.el.style.setProperty('--hx-mask', 'url("' + img.currentSrc + '")'); s.el.classList.add('has-mask');
  }
  function show(s, pose) {
    Object.keys(s.poses).forEach(function (p) { s.poses[p].classList.toggle('is-on', p === pose); });
    s.cur = pose; s.last = performance.now(); s.el.classList.add('is-ready'); mask(s, pose);
  }
  function react(s) {                                          // الخدمة بتنوّر في إيده: نفخة نور، وجسمه بياخد نَفَس صغير من عند رجليه
    s.fx.forEach(function (a) { a.cancel(); }); s.fx = [];
    if (!s.el.animate) return;
    var run = function (el, kf, ms) { if (el) s.fx.push(el.animate(kf, { duration: ms, easing: 'cubic-bezier(.22,.7,.2,1)' })); };
    run(s.puff, [{ transform: 'scale(.35)', opacity: 0 }, { transform: 'scale(.8)', opacity: 0.9, offset: 0.24 }, { transform: 'scale(1.25)', opacity: 0 }], 1150);
    run(s.flash, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(.9)', opacity: 0.8, offset: 0.26 }, { transform: 'scale(1.3)', opacity: 0 }], 720);
    run(s.fig, [{ transform: 'none' }, { transform: 'scale(1.006,.984)', offset: 0.26 }, { transform: 'scale(.998,1.006)', offset: 0.6 }, { transform: 'none' }], 820);
  }
  function go(s) {
    clearTimeout(s.tm); s.tm = 0;
    var pose = s.want, img = s.poses[pose]; if (!img || pose === s.cur) return;
    img.loading = 'eager';
    ready(img, function () {
      if (!s.live || s.want !== pose || s.cur === pose || (s.w && s.w.on)) return;
      var wait = GAP - (performance.now() - s.last);
      if (wait > 0) { clearTimeout(s.tm); s.tm = setTimeout(function () { go(s); }, wait); return; }
      show(s, pose); react(s);
    });
  }
  function cut(s, fn) { s.el.classList.add('is-cut'); fn(); void s.el.offsetWidth; s.el.classList.remove('is-cut'); }
  // المشهد الثابت (تقليل الحركة أو الشاشة القصيرة) بياخد دفا الشروق هو كمان
  function still(s) { ready(s.poses[s.rest], function () { if (!s.live) mask(s, s.rest); }); }
  Array.prototype.forEach.call(document.querySelectorAll('[data-hx]'), function (el) { var s = get(el.getAttribute('data-hx')); if (s && s.rest) still(s); });

  /* ───────── المشي ─────────
     طبقات على نفس اللوحة: نصه الفوقاني، والعلم المفرود شرايح ورا بعض (كل شريحة بتاخد نقطتها من موجة ماشية من العمود لآخر القماش)،
     والرجلين شيت 48 فريم في شباك مقصوص، والفريم بيتغير بـtransform على الشيت بس. وفوقهم نفس تدرّج الشروق بتاع الوضع الثابت (legs-warm نفس الشيت بلون التدرّج).
     (48 مش 12: عند 12 فريم الأرض كانت بتعدّي 17px تحت القدم قبل ما الفريم يتغير، يعني زحلقة. عند 48 الفرق حوالي ±2px)
     الرجلين واحدة للعلم المفرود والملفوف، فالشيت بيتحمّل مرة واحدة لكل المشاهد. */
  var LEGS = { n: 48, cols: 8, x: 375, y: 640, w: 375, h: 325, sole: 922.6, src: 'img/walk/legs' }, TOPS = { flag: 'img/walk/top-flag', furl: 'img/walk/top-furl' }, FLAG = { x: 615, y: 330, w: 210, h: 210, n: 9, src: 'img/walk/flag' };
  var FLAG_SWAY = true;   // رفرفة العلم المفرود وهو ماشي. false = العلم ثابت (نفس الطبقات من غير موجة)
  var STRIDE = 0.7186, IDLE = 150, TURN = 750, NUDGE = 0.05,   // السكرول وقف: بعد 150ms يكمّل خطوته، وبعد 750ms يلف للزائر (سكرول الماوس نقرة نقرة مايخلّيهوش يلف ويرجع)
     raf = 0, prev = 0, walkers = [];
  var now = function () { return performance.now(); }, ease = function (k) { return k * k * (3 - 2 * k); };
  function build(s, o) {
    // مقاس واحد لكل المشاهد (فملف واحد بيتحمّل): أكبر مشهد (الخدمات) عرض لوحته 57% من ارتفاع الشاشة
    var small = window.innerWidth < 700 || window.innerHeight * 0.57 * (window.devicePixelRatio || 1) <= 540 ? '-sm.webp' : '-lg.webp';
    var mk = function (tag, cls, dad) { var e = document.createElement(tag); e.className = cls; dad.appendChild(e); return e; };
    var box = document.createElement('div'); box.className = 'hx__walk'; s.el.querySelector('.hx__life').appendChild(box);
    var cast = mk('i', 'hx__cast', box), win = mk('div', 'hx__legs', box), hot = mk('div', 'hx__legs hx__legs--warm', box), top = mk('div', 'hx__top', box), flag = o.top === 'flag' ? mk('div', 'hx__flag', top) : null;
    // go: 0 واقف ← 1 ماشي. v: سرعته (دورة في الثانية). fl: قوة الرفرفة، ph: دور موجتها
    var w = s.w = { box: box, wins: [win, hot], top: top, cast: cast, flag: flag, strips: [], sheets: [], o: o, on: false, ready: false, d: 0, e: 0, t0: 0, s: null, dl: 0, mark: 0, seen: 0, dir: 1, goal: null, exact: false, pose: null, idx: -1, go: 0, v: 0, fl: 0, ph: 0, at: 0, stride: 1, cw: 0, ch: 0, k: 0, tm: 0 };
    walkers.push(s); size(s);
    w.ro = window.ResizeObserver ? new ResizeObserver(function () { size(s); if (w.on) draw(s); }) : null; if (w.ro) w.ro.observe(s.el);
    var load = function () {
      if (w.sheets.length) return;
      var pic = function (src, cls, dad) { var i = new Image(); i.className = cls; i.alt = ''; i.decoding = 'sync'; i.src = src + small; dad.appendChild(i); return i.decode ? i.decode() : new Promise(function (ok, no) { i.onload = ok; i.onerror = no; }); };
      var all = [pic(LEGS.src, 'hx__sheet', win), pic(LEGS.src + '-warm', 'hx__sheet', hot)]; w.sheets = [win.firstChild, hot.firstChild];
      if (flag) for (var i = 0; i < FLAG.n; i++) { var st = mk('div', 'hx__strip', flag); all.push(pic(o.mirror ? FLAG.src + '-m' : FLAG.src, '', st)); w.strips.push(st); }
      all.push(pic(TOPS[o.top], 'hx__half', top), pic(TOPS[o.top] + '-warm', 'hx__half hx__half--warm', top));
      // مابيظهرش غير لما كلهم يتفكّوا. لو واحد فيهم وقع: بيفضل على الوضع الثابت والمشهد كامل من غير مشي
      Promise.all(all).then(function () { if (s.w !== w) return; size(s); w.ready = true; if (o.ready) o.ready(); }, function () {});
    };
    w.io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { load(); w.io.disconnect(); } }); }, { rootMargin: '150% 0px' }); w.io.observe(s.el);
    w.near = new IntersectionObserver(function (es) { s.el.classList.toggle('is-near', es[es.length - 1].isIntersecting); }, { rootMargin: '25% 0px' }); w.near.observe(s.el);
  }
  // مقاس الخلية بكسل صحيح: الشيت بيتنقل بأرقام صحيحة، فكل الفريمات بنفس الحدّة
  // والشباك أقصر 4.5% من الخلية (آخرها فاضي بعد الضل): من غيرها خط من أول الصف اللي بعده كان بيبان تحت رجله على الموبايل
  function size(s) {
    var w = s.w, W = s.el.offsetWidth, k = W / 1100; if (!W) return;
    w.stride = W / 1.1 * 0.6 * STRIDE; w.cw = Math.round(LEGS.w * k); w.ch = Math.round(LEGS.h * k); w.idx = -1;
    var css = 'width:' + w.cw + 'px;height:' + Math.floor(w.ch * 0.955) + 'px;left:' + (LEGS.x * k + (LEGS.w * k - w.cw) / 2).toFixed(2) + 'px;top:' + (LEGS.sole * k - (LEGS.sole - LEGS.y) / LEGS.h * w.ch).toFixed(2) + 'px';
    w.wins.forEach(function (x) { x.style.cssText = css; }); w.k = k;
    w.sheets.forEach(function (x) { x.style.width = w.cw * LEGS.cols + 'px'; x.style.height = w.ch * LEGS.n / LEGS.cols + 'px'; });
    if (w.flag) {   // حدود الشرايح بكسل صحيح، وكل واحدة بتزيد 1px تحت اللي بعدها: من غير فواصل بينهم
      var fw = Math.round(FLAG.w * k), fh = FLAG.h * k; w.flag.style.cssText = 'left:' + (FLAG.x * k).toFixed(2) + 'px;top:' + (FLAG.y * k).toFixed(2) + 'px;width:' + fw + 'px;height:' + fh.toFixed(2) + 'px';
      w.strips.forEach(function (x, i) { var l = Math.round(fw * i / FLAG.n), r = Math.round(fw * (i + 1) / FLAG.n); x._l = l / fw; x._r = r / fw; x._w = r - l; x.style.left = l + 'px'; x.style.width = r - l + (i < FLAG.n - 1 ? 1 : 0) + 'px'; x.firstChild.style.cssText = 'left:' + -l + 'px;width:' + fw + 'px'; });
    }
  }
  function put(el, v) { if (el._t !== v) { el._t = v; el.style.transform = v; } }
  // موجة ماشية من العمود لآخر القماش، وبتكبر كل ما تبعد عنه (عند العمود صفر، فمربوط فيه)
  function wave(w, x) { return !FLAG_SWAY ? 0 : 13 * w.k * w.fl * Math.pow(x, 1.25) * Math.sin(2 * Math.PI * (x * 0.82 - w.ph)); }
  function draw(s) {
    var w = s.w, shown = w.d + w.e, t = w.t0 + shown / w.stride, i = ((Math.round(t * LEGS.n) % LEGS.n) + LEGS.n) % LEGS.n;
    if (i !== w.idx) { w.idx = i; var q = 'translate3d(' + -(i % LEGS.cols) * w.cw + 'px,' + -Math.floor(i / LEGS.cols) * w.ch + 'px,0)'; w.sheets.forEach(function (x) { x.style.transform = q; }); }
    var low = Math.cos(4 * Math.PI * (t - 0.083));   // 1 = أوطى نقطة (القدمين الاتنين على الأرض)، -1 = أعلى نقطة. مرتين في الدورة
    put(w.box, 'scaleY(' + (1 - 0.005 * (1 + low) * w.go).toFixed(4) + ')');   // جسمه بينزل 1% من عند نعله، فالقدم ماتتحركش
    put(w.top, 'rotate(' + (w.go * (0.35 * low - 0.8)).toFixed(3) + 'deg)');   // ميلة خفيفة لقدام، وبتهدى مع كل خطوة
    put(w.cast, 'scaleX(' + (1 + 0.09 * low * w.go).toFixed(4) + ')'); var op = (0.86 + 0.14 * low * w.go).toFixed(3); if (w.cast._o !== op) { w.cast._o = op; w.cast.style.opacity = op; }   // الضل بيتلم ويفتح مع نزوله وطلوعه
    w.strips.forEach(function (x) { var a = wave(w, x._l), b = wave(w, x._r); put(x, w.fl ? 'translateY(' + a.toFixed(2) + 'px) skewY(' + (Math.atan((b - a) / x._w) * 180 / Math.PI).toFixed(2) + 'deg)' : 'none'); });
    if (w.o.place) w.o.place(shown, w.e);
  }
  function kick() { if (!raf) { prev = now(); raf = requestAnimationFrame(tick); } }
  function enter(s) {
    var w = s.w; clearTimeout(w.tm); w.on = true; w.goal = null; w.landing = false; w.idx = -1; w.seen = now(); w.go = w.v = w.fl = 0; w.at = w.d + w.e;
    s.fx.forEach(function (a) { a.cancel(); }); s.fx = [];
    s.el.classList.add('is-step', 'is-walk'); draw(s);
  }
  function land(s) {
    var w = s.w, pose = s.poses[w.pose] ? w.pose : s.cur || s.rest, img = s.poses[pose]; if (w.landing) return;
    w.landing = true; img.loading = 'eager';
    ready(img, function () {
      if (s.w !== w || !w.landing || !s.live) return;
      w.landing = false; w.on = false; w.s = w.d + w.e; w.dl = w.d; s.want = pose;
      if (s.cur !== pose) show(s, pose); else s.last = now();
      s.el.classList.remove('is-walk'); w.tm = setTimeout(function () { s.el.classList.remove('is-step'); }, 260);
      if (w.exact) react(s);
    });
  }
  // بيشتغل بس لما حد ماشي أو بيكمّل خطوته، وبيقف لوحده
  function tick() {
    var n = now(), gap = n - prev, dt = Math.min(60, gap), busy = false; prev = n; raf = 0;
    if (gap > 60) walkers.forEach(function (s) { s.w.seen += gap; });   // الجهاز علّق لحظة: دي مش وقفة من الزائر
    walkers.forEach(function (s) {
      var w = s.w; if (!w.on || w.landing) return;
      var was = w.go + w.fl;
      if (w.exact || n - w.seen > IDLE) {
        if (w.goal === null) {
          w.goal = w.exact ? 0 : (Math.round((w.t0 + w.d / w.stride) * 2 + w.dir * 0.15) / 2 - w.t0) * w.stride - w.d;   // في نص الطريق: لحد ما القدمين الاتنين يبقوا على الأرض
          w.e0 = w.e; w.g0 = n; w.gt = Math.max(w.exact ? 60 : 1, Math.min(460, Math.abs(w.goal - w.e) / w.stride * 1100));
        }
        var k = Math.min(1, (n - w.g0) / w.gt); if (w.e !== w.goal) { w.e = w.e0 + (w.goal - w.e0) * ease(k); draw(s); }
        if (k < 1) busy = true; else if (w.exact) { if (w.go < 0.45) land(s); else busy = true; }   // بيهدى الأول وبعدها يقف
        else if (w.o.rest !== 'step') { if (n - w.seen > TURN) land(s); else busy = true; }
      } else { if (w.e) { w.e = Math.abs(w.e) < 0.15 ? 0 : w.e * Math.exp(-dt / 260); draw(s); } busy = true; }
      if (!w.on || w.landing) return;
      // قوة الحركة: بتطلع وتنزل بنعومة، وبتوصل صفر بالظبط لما يقف. الموجة سرعتها ليها سقف، فالسكرول السريع مابيخليش العلم يرعش
      var pos = w.d + w.e, moved = Math.abs(pos - w.at) / w.stride, go = w.exact ? 0 : n - w.seen <= IDLE || w.e !== (w.goal === null ? w.e : w.goal) ? 1 : 0; w.at = pos;
      if (dt > 0) {
        w.v += (Math.min(3, moved / dt * 1000) - w.v) * (1 - Math.exp(-dt / 160)); go *= Math.min(1, w.v / 0.4);   // بيبطّأ قبل المحطة: الميلة والنطّة بيهدوا معاه، فمابيستناش واقف على رجل واحدة
        w.go += (go - w.go) * (1 - Math.exp(-dt / 150)); w.fl += (go * Math.min(1, 0.2 + w.v / 0.9) - w.fl) * (1 - Math.exp(-dt / 280)); w.ph += Math.min(moved * 1.25, dt * 0.0017) + w.fl * dt * 0.00025;
        if (!go && w.go < 0.01) w.go = 0; if (!go && w.fl < 0.012) w.fl = 0;
      }
      if (w.go + w.fl || was) { busy = true; draw(s); }
    });
    if (busy) raf = requestAnimationFrame(tick);
  }
  // الرقم الجديد من السكرول. واقف وفي حدود نص شبر: بيفضل واقف، والأرض هي اللي بتستناه (أو هو بيتشال معاها)
  function feed(s, d, t, pose, exact) {
    var w = s.w, lim = w.stride * NUDGE, still = Math.abs(d - w.d) < 0.01;
    if (Math.abs(d - w.mark) > 1) { w.dir = d > w.mark ? 1 : -1; w.mark = d; if (!exact) { w.seen = now(); w.goal = null; w.landing = false; } }
    if (exact !== w.exact || (exact && Math.abs(d - w.d) > 0.5)) { w.exact = exact; w.goal = null; w.landing = false; }
    if (pose) w.pose = pose;
    if (t !== null) w.t0 = t - d / w.stride;
    w.d = d;
    if (w.s === null) w.s = d;
    if (!w.on) {
      if (Math.abs(w.s - d) > w.stride * 0.75) w.s = d;                     // قفزة بعيدة (لينك في الصفحة): يبدأ من مكانه الجديد
      if (exact ? Math.abs(w.s - d) <= lim : Math.abs(d - w.dl) <= lim && s.cur) { w.e = w.s - d; if (w.o.place) w.o.place(w.s, w.e); 
        // خارج من محطة لورا: وضع المحطة التانية مايظهرش لحظة قبل ما يمشي. بيتبدّل بس لو السكرول وقف هنا فعلًا
        var turn = function () { if (s.w === w && !w.on && w.pose === pose && s.want !== pose) { s.want = pose; go(s); } };
        clearTimeout(w.late); if (pose && s.want !== pose) { if (exact || still) turn(); else w.late = setTimeout(turn, 240); }
        return;
      }
      w.e = w.s - d; enter(s);
    } else draw(s);
    kick();
  }

  window.HX = {
    walker: function (key, o) { var s = get(key); if (s && s.live && !s.w && window.IntersectionObserver) build(s, o); },
    walk: function (key, d, t, pose) { var s = get(key); if (!s || !s.w || !s.w.ready) return false; feed(s, d, t, pose, false); return true; },
    stand: function (key, pose, d) { var s = get(key); if (!s || !s.w || !s.w.ready) return false; feed(s, d, null, pose, true); return true; },
    stride: function (key) { var s = get(key); return s && s.w ? s.w.stride : 0; },
    walks: function (key) { var s = get(key); return !!(s && s.w && s.w.ready); },
    start: function (key, pose) {
      var s = get(key); if (!s || !s.poses[pose]) return;
      var was = s.was; s.was = null; if (was || document.readyState === 'complete') s.poses[pose].loading = 'eager';
      s.live = true; s.want = pose; s.cur = null; s.el.classList.remove('is-ready'); s.el.classList.add('is-live');
      if (was) { cut(s, function () { show(s, was); }); go(s); return; }   // رجع بعد تغيير مقاس أو لف الشاشة: بيفضل ظاهر بآخر وضع لحد ما الوضع المطلوب يجهز (كان بيختفي لحظة)
      ready(s.poses[pose], function () { if (!s.live || s.cur) return; cut(s, function () { show(s, pose); }); if (s.want !== pose) go(s); });   // أول ظهور: أول صورة تجهز بتظهر على طول (حتى لو السكرول طلب وضع تاني لسه بيتحمّل)
    },
    set: function (key, pose) {
      var s = get(key); if (!s || !s.live || !s.poses[pose] || s.want === pose) return;
      s.want = pose; if (s.w && s.w.on) { s.w.pose = pose; return; } go(s);
    },
    light: function (key, v) {
      var s = get(key); if (!s || !s.live) return; v = Math.round(v * 50) / 50;
      if (v !== s.sun) { s.sun = v; s.el.style.setProperty('--hx-sun', v); }
    },
    pulse: function (key) { var s = get(key); if (s && s.live && s.cur) react(s); },
    reset: function (key) {
      var s = get(key); if (!s) return;
      if (s.w) { var w = s.w; s.w = null; walkers.splice(walkers.indexOf(s), 1); clearTimeout(w.tm); clearTimeout(w.late); w.io.disconnect(); w.near.disconnect(); if (w.ro) w.ro.disconnect(); w.box.remove(); s.el.classList.remove('is-walk', 'is-step', 'is-near'); }
      clearTimeout(s.tm); s.fx.forEach(function (a) { a.cancel(); }); s.fx = []; s.was = s.live ? s.cur || s.rest : null; s.live = false; s.want = null; s.sun = -1;
      cut(s, function () { show(s, s.rest); s.el.classList.remove('is-live', 'is-ready'); });
      s.cur = null; s.el.style.removeProperty('--hx-sun');
    }
  };
})();
