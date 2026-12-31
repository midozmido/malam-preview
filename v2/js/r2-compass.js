/* مَعْلَم — بوصلة القرار.
   1) الفورم: شغال من غير أي مكتبة. كل ضغطة بتختار وبتنقل للخطوة اللي بعدها: الحيرة ← وضعكم اليوم ← قرار واحد ورقم واتساب وزرار واحد.
      الحيرة بتحدد النتيجة (r1..r6)، ووضع اليوم بيغيّر السطر ورسالة الواتساب. الاختيارات في الرابط بس (#q=1&s=2)، والروابط القديمة اللي فيها حيرتين (#q=1,3&s=2) لسه شغالة.
   2) البوصلة: مقفولة في قاعدتها، وبتتعدل وبتلاتها الستة بتتفتح أول ما الزائر يوصل (أو أول ضغطة). الإبرة بفيزيا حقيقية (عزم + قصور + تهدئة)، كل إجابة بتشدّها، وعند القرار بتلف لفة كبيرة وتستقر.
   مع تقليل الحركة: نفس المنطق بالظبط، والبوصلة مفتوحة، والإبرة بتنط على مكانها من غير لوب. */
(function () {
  'use strict';
  var M = window.MALAM, cp = document.querySelector('.cp'); if (!M || !cp) return;
  var $ = M.$, $$ = M.$$;
  var WA = 'https://wa.me/966551706099', SHORT = ['', 'الحملات', 'الموقع', 'الهوية', 'السوشيال', 'التصوير', 'الاستشارات'];
  var live = false, opened = false, cx = null;     // cx: محرك البوصلة (بيتبني لما الحركة تكون مسموحة)
  var canAnim = function () { return typeof gsap !== 'undefined' && live; };
  var refresh = function () { if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh(); };

  /* ───────── الفورم ───────── */
  var form = $('.cp__q'), sheet = $('.cp__sheet'), steps = $$('.cp__step', form), count = $('.cp__count', form), out = $('.cp__out', form), end = $('.cp__end', form), bank = $('.cp__bank'), said = $('[data-live]', form);
  var i1 = $$('[data-q]', form), i2 = $$('[data-p]', form), nav = $$('.cp__steps button', form), rail = $('.cp__steps', form), tel = $('#cp-tel'), telBox = $('.cp__tel'), telErr = $('.cp__err');
  var q = [], s = 0, step = 1, phase = 'ask', goT = 0;   // phase: ask ← done
  var text = function (b) { return b ? $('span', b).textContent.trim() : ''; };
  var by = function (list, k, v) { return list.filter(function (b) { return +b.getAttribute('data-' + k) === v; })[0]; };
  var res = function () { return document.getElementById('r' + q[0]); };
  var order = function () { var r = res(); return r ? r.getAttribute('data-order').split(',').map(Number) : []; };
  var names = function () { return $$('.cr__order b', res()).map(function (x) { return x.textContent; }); };

  // C4: رجوع والتالي. C5: الأعمال حسب الحيرة. C1: الإيميل برسالة فيها الاختيارات
  var bk = $('.cp__bk'), nx = $('.cp__nx'), cw = $('.cw'), byB = $$('.cp__by button', form), pns = $$('.cp__pn', form), msgBox = $('#cp-msg'), err2 = $('#cp-err2'), via = 'wa', typed = false;
  var ready = function () { return step === 1 ? !!q.length : step === 2 ? !!s : false; };
  function foot() {
    bk.hidden = step === 1; nx.hidden = step === 3; nx.setAttribute('aria-disabled', ready() ? 'false' : 'true');
    var on = step === 3 && phase === 'done', was = cw.hidden; cw.hidden = !on; $$('.cw__g', cw).forEach(function (g) { g.hidden = +g.getAttribute('data-q') !== q[0]; });
    if (on) note(); if (was !== cw.hidden) refresh();
  }
  // J19: رسالة الإيميل بتتكتب لوحدها من الاختيارات، ولو الزائر عدّلها بنسيبها زي ما كتبها
  function note() { if (!typed) msgBox.value = message(); }
  msgBox.addEventListener('input', function () { typed = true; });
  byB.forEach(function (b) { b.addEventListener('click', function () {
    via = b.getAttribute('data-by'); byB.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    pns.forEach(function (p) { p.hidden = p.getAttribute('data-pn') !== via; }); if (via === 'em' && res()) note(); refresh();
    var p = pns.filter(function (x) { return !x.hidden; })[0]; $('input', p).focus({ preventScroll: true });
    if (canAnim()) gsap.fromTo(p.children, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' });
  }); });
  bk.addEventListener('click', function () { if (step > 1) go(step - 1); });
  nx.addEventListener('click', function () {
    if (ready()) { go(step + 1); return; }
    said.textContent = ''; setTimeout(function () { said.textContent = 'اختر وحدة عشان نكمل.'; }, 60);
    var b = $('.cp__opt', steps[step - 1]); b.focus({ preventScroll: false }); if (canAnim()) gsap.fromTo(steps[step - 1].querySelectorAll('.cp__opt'), { x: 0 }, { x: -6, duration: 0.08, repeat: 3, yoyo: true, stagger: 0.02, clearProps: 'transform' });
  });

  function paint() {
    i1.forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-q') === q[0] ? 'true' : 'false'); });
    // N17: سطر تحت كل اختيار بيوضّحه على حسب الحيرة
    var qb = by(i1, 'q', q[0]), now = qb ? qb.getAttribute('data-now').split('|') : []; i2.forEach(function (b, i) { $('.cp__now', b).textContent = now[i] || ''; });
    i2.forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-p') === s ? 'true' : 'false'); });
    marks();
  }
  // القطاعات على المينا: وقت الأسئلة الحيرة منوّرة، وعند القرار ترتيب الخدمات التلاتة بأرقامه
  function marks() {
    var o = phase === 'done' ? order() : q.slice(0, 1);
    $$('.cp__stage [data-s]').forEach(function (el) {
      var k = o.indexOf(+el.getAttribute('data-s')) + 1, no = el.classList.contains('cx__no');
      [1, 2, 3].forEach(function (n) { el.classList.toggle('is-' + n, n === k && (!no || phase === 'done')); });
    });
    cp.classList.toggle('is-done', phase === 'done'); cp.classList.toggle('is-res', step === 3);
    nav.forEach(function (b, i) {
      var n = i + 1; b.classList.toggle('is-on', n <= step); b.disabled = n === 2 ? !q.length : n === 3 ? !(q.length && s) : false;
      if (n === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    rail.style.setProperty('--v', (step - 1) / 2); foot();
  }
  function fill() {
    var old = $('.cr', out), r = res(), o2 = by(i2, 'p', s); if (old && old !== r) bank.appendChild(old);
    if (!r) return;
    $('.cr__line', r).textContent = o2 ? o2.getAttribute('data-line') : '';
    $('.cr__two', r).textContent = q[1] ? 'واخترت بعد «' + text(by(i1, 'q', q[1])) + '». نحطها في نفس الجلسة عشان ما تنحل وحدة على حساب الثانية.' : '';
    out.appendChild(r);
  }
  function message() {
    return res().getAttribute('data-msg').replace('[خيار الخطوة 2].', text(by(i2, 'p', s)) + '. قرار البوصلة: ' + names().join('، ثم ') + '.' + (digits(tel.value) ? ' رقم واتسابي: ' + digits(tel.value) + '.' : ''));
  }
  function parts() { var r = res(); return $$('.cr__name,.cr__say,.cr__line,.cr__two,.cr__order', r).filter(function (x) { return x.textContent; }); }
  function go(n, quiet) {
    clearTimeout(goT); wake();
    step = n; phase = n === 3 ? 'done' : 'ask';   // J18: القرار بيظهر فورا، والإبرة بتلف وتستقر براحتها جنبه
    if (n === 3) fill();
    steps.forEach(function (st, i) { st.hidden = i !== n - 1; });
    count.textContent = n + ' من 3';
    try { if (!quiet || n === 3) history.replaceState(null, '', n === 3 ? '#q=' + q.join(',') + '&s=' + s : location.pathname + location.search); } catch (err) {}
    paint();
    var st = steps[n - 1], h = $('h2', st), late = n === 3 ? parts().concat(end) : [];
    refresh();
    if (!quiet) {
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
      if (canAnim()) {
        var kids = n === 3 ? [h].concat(late) : [h].concat($$('.cp__opt', st), $$('.cp__txt', st));
        gsap.fromTo(kids, { x: -34, opacity: 0 }, { x: 0, opacity: 1, duration: n === 3 ? 0.4 : 0.6, stagger: n === 3 ? 0.03 : 0.05, ease: 'power3.out', overwrite: true, clearProps: 'transform,opacity' });
      }
      if (window.scrollY > 40) { if (M.lenis) M.lenis.scrollTo(0, { duration: 1 }); else window.scrollTo({ top: 0, behavior: live ? 'smooth' : 'auto' }); }
    }
    if (n === 3 && live && !quiet && cx) cx.spin(function () {});
    else if (cx) cx.aim(true);
    if (phase === 'done' && !quiet) tell();
    cue();
  }
  function tell() { said.textContent = ''; setTimeout(function () { said.textContent = 'النتيجة: ابدأ بـ' + names().join('، وبعدها ') + '.'; }, 60); }
  // الضغطة بتبان على الاختيار والإبرة بتتحرك، و«التالي» بينوّر. الزائر هو اللي بينقل (C4)
  function pick(b, set, next) {
    b.addEventListener('click', function () {
      set(); wake(); paint(); if (cx) { cx.aim(); cx.nudge(next === 2 ? q[0] : 0); } cue();
      clearTimeout(goT); var r = nx.getBoundingClientRect(); if (r.bottom > window.innerHeight - 12) nx.scrollIntoView({ block: 'end', behavior: live ? 'smooth' : 'auto' });
    });
  }
  i1.forEach(function (b) { pick(b, function () { q = [+b.getAttribute('data-q')]; $$('.cw__g[data-q="' + q[0] + '"] img', cw).forEach(function (m) { m.loading = 'eager'; }); }, 2); });
  i2.forEach(function (b) { pick(b, function () { s = +b.getAttribute('data-p'); }, 3); });
  $$('[data-goto]', form).forEach(function (b) { b.addEventListener('click', function () { var n = +b.getAttribute('data-goto'); if (n !== step) go(n); }); });
  // لمحة: القطاع بينوّر خفيف وانت واقف على الاختيار
  i1.forEach(function (b) {
    var peek = function (on) { return function () { $$('.cp__stage [data-s="' + b.getAttribute('data-q') + '"]:not(.cx__no)').forEach(function (e) { e.classList.toggle('is-peek', on); }); }; };
    b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') peek(true)(); }); b.addEventListener('pointerleave', peek(false));
    b.addEventListener('focus', peek(true)); b.addEventListener('blur', peek(false));
  });

  // الرقم: نفس فحص صفحة التواصل. الإرسال بيفتح واتساب برسالة جاهزة فيها القرار والرقم (مفيش سيرفر، فمفيش حاجة بتتبعت غير لما هو يدوس إرسال هناك)
  function digits(v) { return v.replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[\s\-()]/g, ''); }
  function check() {
    var v = digits(tel.value), msg = !v ? tel.getAttribute('data-empty') : !/^(\+?966|00966|0)5\d{8}$/.test(v) ? tel.getAttribute('data-bad') : '';
    telBox.classList.toggle('is-bad', !!msg); tel.setAttribute('aria-invalid', msg ? 'true' : 'false'); telErr.textContent = msg; return !msg;
  }
  tel.addEventListener('input', function () { note(); if (telBox.classList.contains('is-bad')) check(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (step !== 3 || phase !== 'done') return;
    if (via === 'em') {
      var bad = null; ['#cp-name', '#cp-mail', '#cp-msg'].forEach(function (id) { var f = $(id), v = f.value.trim(), m = !v ? f.getAttribute('data-empty') : id === '#cp-mail' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? f.getAttribute('data-bad') : ''; f.setAttribute('aria-invalid', m ? 'true' : 'false'); if (m && !bad) { bad = f; err2.textContent = m; } });
      if (bad) { bad.focus(); return; } err2.textContent = '';
      // النسخة دي من غير سيرفر، فالرسالة بتتفتح جاهزة في برنامج الإيميل. على ووردبريس بتتبعت من الصفحة على طول
      location.href = 'mailto:info@malamsa.com?subject=' + encodeURIComponent('من بوصلة القرار: ' + $('#cp-name').value.trim()) + '&body=' + encodeURIComponent(msgBox.value.trim() + '\n\n' + $('#cp-name').value.trim() + '\n' + $('#cp-mail').value.trim());
      sent = 'em'; said.textContent = 'رسالتك جاهزة في الإيميل، اضغط إرسال.'; cue(); return;
    }
    if (!check()) { tel.focus(); return; }
    window.open(WA + '?text=' + encodeURIComponent(message()), '_blank', 'noopener');
    sent = true; said.textContent = 'رسالتك جاهزة في واتساب، اضغط إرسال.'; cue();
  });

  /* ───────── صاحب العلم وكلمته: بيتحددوا من الحالة نفسها ───────── */
  var me = $('.hx--cp'), bub = $('.cp__say'), line = $('.cp__say span'), shown = line.textContent, sayT = 0, cheer = 0, look = 0, sent = false;
  var wide = function () { return getComputedStyle(cp).getPropertyValue('--wide').trim() === '1'; };
  function cue() {
    var pose, say;
    if (!opened) { pose = 'show'; say = 'مو عارف من وين تبدأ؟ جرب البوصلة'; }
    else if (phase === 'done') { pose = cheer ? 'found' : 'phone'; say = sent ? 'رسالتك جاهزة، اضغط إرسال.' : cheer ? 'لقيناها! هذا اتجاهك' : 'واتساب أو إيميل، اللي يريحك'; }
    else if (step === 1) { pose = q.length ? 'think' : 'ask'; say = q.length ? 'الإبرة مالت لجهة «' + SHORT[q[0]] + '»' : 'علّمني وش محيّرك، والإبرة تدلّنا'; }
    else { pose = look || s ? 'think' : 'ask'; say = s ? 'تمام، انضبط الاتجاه' : look ? 'الإبرة مالت لجهة «' + SHORT[q[0]] + '»' : 'الحين نضبط الاتجاه على وضعكم'; }
    if (step === 2 && !s && !look && cue.at !== 2 && live) { look = setTimeout(function () { look = 0; cue(); }, 1500); pose = 'think'; say = 'الإبرة مالت لجهة «' + SHORT[q[0]] + '»'; }
    cue.at = step;
    if (live) HX.set('cp', pose); else still(pose);
    if (say === shown) return; shown = say; clearTimeout(sayT);
    if (!live) { line.textContent = say; return; }
    bub.classList.add('is-off'); sayT = setTimeout(function () { line.textContent = say; bub.classList.remove('is-off'); }, 280);
  }
  // البوصلة بتتفتح مرة واحدة: لوحدها بعد ما الصفحة تظهر، أو مع أول ضغطة لو سبقت
  function wake() { if (opened) return; opened = true; cue(); }

  // من غير حركة: الوضع بيتبدّل لما صورته (ونورها) يبقوا جاهزين، فمفيش لحظة شكله فيها ظل فاضي
  var posed = null;
  function still(pose) {
    var img = $('.hx__p[data-pose="' + pose + '"]', me); if (!img || posed === pose) return; posed = pose; img.loading = 'eager';
    var put = function () {
      if (posed !== pose || live) return;
      $$('.hx__p', me).forEach(function (p) { p.classList.toggle('is-on', p === img); });
      me.style.setProperty('--hx-mask', 'url("' + img.currentSrc + '")');
    };
    if (img.complete && img.naturalWidth) setTimeout(put, 0); else img.addEventListener('load', put, { once: true });
  }

  /* ───────── محرك البوصلة ───────── */
  var el = { set: $('.cp__set'), pos: $('.cx__pos'), tilt: $('.cx__tilt'), nd: $('.cx__needle'), ndb: $('.nd-b'), sh: $('.cx__nsh'), az: $('.cx__az'), bi: $('.cx__beam i'), beam: $('.cx__beam'), sheen: $('.cx__sheen'), glass: $('.cx__glass i'), cast: $('.cp__cast'), iris: $('.cx__iris'), bl: $$('.cx__bl'), lock: $('.cx__lock'), lockb: $('.cx__lock b'), hub: $('.cx__hub'), under: $('.cp__under'), flare: $('.cx__flare'), box: $('.cx') };
  var D = 0, W = 0, H = 0, WIDE = false;
  var wrap = function (d) { return ((d + 180) % 360 + 360) % 360 - 180; };
  function size() { D = el.pos.offsetWidth; W = window.innerWidth; H = $('.cp__stage').offsetHeight; WIDE = wide(); }
  // الإبرة: الضل مزحزح ناحية النور دايما (تحت يمين)، ووشّين بيتبادلوا اللمعة وهي بتلف
  function needle(a, az) {
    el.nd.style.transform = 'translateZ(' + (-0.018 * D).toFixed(1) + 'px) rotate(' + a.toFixed(2) + 'deg)';
    el.sh.style.transform = 'translateZ(' + (-0.052 * D).toFixed(1) + 'px) translate(' + (0.012 * D).toFixed(1) + 'px,' + (0.018 * D).toFixed(1) + 'px) rotate(' + a.toFixed(2) + 'deg)';
    el.bi.style.transform = 'rotate(' + a.toFixed(2) + 'deg)';
    el.az.style.transform = 'translateZ(' + (-0.045 * D).toFixed(1) + 'px) rotate(' + az.toFixed(2) + 'deg)';
    el.ndb.style.opacity = ((1 - Math.cos((a + 45) * Math.PI / 180)) / 2).toFixed(2);
  }
  function goal() { return q.length ? (q[0] - 1) * 60 : null; }
  function azGoal(g) { return phase !== 'ask' ? g || 0 : g === null ? 0 : s ? g + [0, -52, -30, 38][s] : g - 118; }   // كل وضع بيقرّب الحلقة، وعند القرار بتتقابل مع الإبرة

  function engine(env) {
    var N = { a: -38, v: 0 }, Z = { a: 0, v: 0 }, T = { x: 0, y: 0 }, K = { x: 0, y: 0, vx: 0, vy: 0 }, P = { x: 0, y: 0 }, zoom = { v: 0 }, RZ = 0, glow = { v: 0 };
    var t = 0, raf = 0, prev = 0, near = false, spinAt = -1, onLock = null, unlock = 0, pr = opened ? 1 : 0, U = { a: 0, v: 0 }, O = { a: 0, v: 0 }, awake = false;
    var seg = function (v, a, b) { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * v * (v * (v * 6 - 15) + 10); };
    var up = function () { return seg(pr, 0.06, 0.66); }, open = function () { return seg(pr, 0.3, 0.92); };
    // قبل أي إجابة: تايهة، بتدوّر من غير ما تقف
    function lost(tt) { return 34 * Math.sin(tt * 0.55) + 66 * Math.sin(tt * 0.21 + 1) + 13 * Math.sin(tt * 1.63) + (Math.floor(tt / 6.5) % 2 ? 96 : -20); }
    function sim(dt) {
      var g = goal(), target = g === null ? lost(t) : g, k = g === null ? 9 : 30, c = g === null ? 2.4 : 2.7, d = wrap(target - N.a);
      N.v += (k * Math.max(-80, Math.min(80, d)) - c * N.v) * dt; N.a += N.v * dt;
      var zd = azGoal(g) - Z.a; Z.v += (22 * wrap(zd) - 7.4 * Z.v) * dt; Z.a += Z.v * dt;
      K.vx += (-46 * K.x - 4.6 * K.vx) * dt; K.x += K.vx * dt; K.vy += (-46 * K.y - 4.6 * K.vy) * dt; K.y += K.vy * dt;
      T.x += (P.x - T.x) * (1 - Math.exp(-dt * 4)); T.y += (P.y - T.y) * (1 - Math.exp(-dt * 4));
      if (opened && pr < 1) pr = Math.min(1, pr + dt / 2.3);
      var rg = step === 3 && WIDE ? 1 : 0; RZ = Math.abs(rg - RZ) < 0.0008 ? rg : RZ + (rg - RZ) * (1 - Math.exp(-dt * 4));   // J20: البوصلة بتبعد وتنزل عشان الأعمال تطلع فوقها
      // القومة والفتحة ليهم وزن: بيعدّوا مكانهم شعرة ويرجعوا
      U.v += (90 * (up() - U.a) - 11 * U.v) * dt; U.a += U.v * dt; O.v += (120 * (open() - O.a) - 15 * O.v) * dt; O.a += O.v * dt;
      if (!awake && O.a > 0.42) { awake = true; N.v += 420; } else if (awake && O.a < 0.3) awake = false;
      return Math.abs(wrap((g || 0) - N.a)) < 1.6 && Math.abs(N.v) < 14;
    }
    function draw() {
      var o = 1 - seg(pr, 0, 0.9), u = U.a, w = Math.max(0, Math.min(1.04, O.a)), z = zoom.v;
      // الكاميرا: قريبة شعرة وهي مقفولة، وبتقرب مع اللفة الكبيرة. نقطة الارتكاز = قاعدة البوصلة على الأرض. ساكنة خالص غير كده، فالخلفية مابتترعشش
      var bx = el.box.offsetLeft, by = el.box.offsetTop, cam = (1 + o * (WIDE ? 0.1 : 0.05) + z * (WIDE ? 0.12 : 0.05)) * (1 - (H < 760 ? 0.36 : 0.24) * RZ), was = cam.toFixed(4) + RZ.toFixed(3);
      if (el.set._c !== was) { el.set._c = was; el.set.style.transform = cam === 1 && !RZ ? 'none' : 'translate3d(' + (bx * (1 - cam) + z * D * (WIDE ? 0.06 : 0) - RZ * W * 0.055).toFixed(2) + 'px,' + (by * (1 - cam) + RZ * H * (H < 760 ? -0.03 : 0.035)).toFixed(2) + 'px,0) scale(' + cam.toFixed(4) + ')'; }
      // بتتعدل على حرفها اللي في القاعدة: مايلة لورا ومقفولة ← واقفة ومواجهة
      var lean = 1 - u, rx = 40 * lean + (4 + T.x) * u + K.x * 0.6, ry = -12 * lean + (10 + T.y) * u + K.y;
      el.tilt.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      needle(N.a, Z.a);
      el.sheen.style.transform = 'translateZ(2px) rotate(' + (-40 + ry * 3.2 - rx * 1.4).toFixed(1) + 'deg)';
      el.glass.style.transform = 'translate(' + (-ry * 0.55).toFixed(2) + '%,' + (rx * 0.3).toFixed(2) + '%) rotate(-32deg)';
      el.beam.style.opacity = (Math.min(1, w) * 0.1 + glow.v * 0.34).toFixed(3);
      var shut = w < 0.985; if (el.iris._s !== shut) { el.iris._s = shut; el.iris.style.visibility = shut ? 'visible' : 'hidden'; }
      if (shut) el.bl.forEach(function (b) { b.style.transform = 'rotate(' + (w * 84).toFixed(2) + 'deg)'; });
      // النقطة: بتلف وتصغر لحد ما تبقى محور الإبرة
      var k = Math.max(0, Math.min(1, (w - 0.12) / 0.42)); el.lock.style.opacity = (k > 0.7 ? (1 - k) / 0.3 : 1).toFixed(2); el.lockb.style.transform = 'rotate(' + (45 + k * 180).toFixed(1) + 'deg) scale(' + (1 - 0.62 * k).toFixed(3) + ')';
      el.hub.style.opacity = Math.min(1, k * 1.6).toFixed(2);
      // الضل ماشي معاها: وهي مايلة أعرض وواصل لورا، ولما تقف بيتلم تحتها ويطول ناحية اليمين
      el.under.style.transform = 'translate3d(0,' + (-lean * 0.05 * D).toFixed(1) + 'px,0) scale(' + (1 + lean * 0.12).toFixed(3) + ',' + (1 + lean * 1.1).toFixed(3) + ')';
      el.cast.style.transform = 'rotate(4deg) scaleX(' + (0.62 + 0.38 * Math.min(1, u)).toFixed(3) + ')';
    }
    function tick(now) {
      raf = 0; if (!near) return; var dt = Math.min(0.05, (now - prev) / 1000 || 0.016); prev = now; t += dt;
      var calm = false; for (var left = dt; left > 0; left -= 0.008) calm = sim(Math.min(0.008, left));
      if (spinAt >= 0 && ((t - spinAt > 1.5 && calm) || t - spinAt > 4.2)) lock();
      draw(); raf = requestAnimationFrame(tick);
    }
    function lock() {
      spinAt = -1; var g = goal() || 0, fn = onLock; onLock = null; clearTimeout(unlock);
      // قفلة: المعدن بيتهز هزة صغيرة ناحية الاتجاه، والحلقة بتلمع
      K.vx += -Math.cos(g * Math.PI / 180) * 46; K.vy += Math.sin(g * Math.PI / 180) * 46;
      el.flare.classList.remove('is-go'); void el.flare.offsetWidth; el.flare.classList.add('is-go');
      gsap.to(zoom, { v: 0, duration: 1.6, ease: 'power3.out', overwrite: true }); gsap.to(glow, { v: 1, duration: 0.7, overwrite: true });
      cheer = setTimeout(function () { cheer = 0; cue(); }, 2300);
      if (fn) fn();
    }
    var io = new IntersectionObserver(function (es) {
      near = es[es.length - 1].isIntersecting; cp.classList.toggle('is-near', near);
      if (near && !raf) { prev = performance.now(); raf = requestAnimationFrame(tick); }
      if (!near && spinAt >= 0) unlock = setTimeout(function () { if (spinAt >= 0) { N.a = goal(); N.v = 0; Z.a = N.a; lock(); } }, 3000);
    }, { rootMargin: '60px' }); io.observe($('.cp__stage'));
    // اللفة الكبيرة قبل القرار. لو التاب في الخلفية (مفيش فريمات) القرار بيطلع برضه
    var api = {
      aim: function (snap) {
        spinAt = -1; onLock = null; if (phase !== 'done') { clearTimeout(cheer); cheer = 0; gsap.to(glow, { v: q.length ? 0.35 : 0, duration: 0.8, overwrite: true }); gsap.to(zoom, { v: 0, duration: 1, overwrite: true }); }
        else if (snap) { N.a = goal(); N.v = 0; Z.a = N.a; Z.v = 0; glow.v = 1; }
      },
      nudge: function (n) { var d = n ? wrap((n - 1) * 60 - N.a) : 60; N.v += Math.sign(d || 1) * (n ? 210 : 150); K.vy += Math.sign(d || 1) * 14; },
      spin: function (fn) {
        onLock = fn; spinAt = t; N.v += (wrap(goal() - N.a) >= 0 ? 1 : -1) * 1650; K.vx += 30;
        gsap.to(zoom, { v: 1, duration: 1.8, ease: 'power2.inOut', overwrite: true });
        setTimeout(function () { if (onLock === fn) { N.a = goal(); N.v = 0; lock(); } }, 5200);
      },
      draw: draw, jump: function () { RZ = step === 3 && WIDE ? 1 : 0; pr = opened ? 1 : 0; U.a = up(); O.a = open(); U.v = O.v = 0; awake = O.a > 0.42; draw(); }, state: function () { return { a: N.a, v: N.v, spin: spinAt >= 0 }; },
      stop: function () { io.disconnect(); cancelAnimationFrame(raf); near = false; clearTimeout(cheer); cheer = 0; clearTimeout(unlock); }
    };
    if (env.c.desk && env.c.fine) {
      var mv = function (e) { P.x = (e.clientY / window.innerHeight - 0.5) * -7; P.y = (e.clientX / window.innerWidth - 0.5) * 17; };
      window.addEventListener('pointermove', mv, { passive: true }); env.cleanups.push(function () { window.removeEventListener('pointermove', mv); });
    }
    return api;
  }

  /* ───────── التشغيل ───────── */
  M.feature(function (env) {
    if (env.c.reduce || !window.HX) { opened = true; live = false; size(); needle(goal() === null ? 32 : goal(), azGoal(goal())); cue(); return; }
    live = true; posed = null; cp.classList.add('is-live'); size(); cx = engine(env);
    HX.start('cp', !opened ? 'show' : phase === 'done' ? 'phone' : 'ask');
    if (phase === 'done') cx.aim(true);
    cx.jump(); cue();
    var rs = function () { size(); el.set._c = null; cx.draw(); }; window.addEventListener('resize', rs);
    return function () {
      window.removeEventListener('resize', rs); cx.stop(); cx = null; live = false; cp.classList.remove('is-live', 'is-near'); HX.reset('cp');
      [el.set, el.tilt, el.nd, el.sh, el.bi, el.az, el.sheen, el.glass, el.under, el.cast, el.lockb].concat(el.bl).forEach(function (x) { x.style.transform = ''; }); el.set._c = null;
      el.iris._s = null; el.iris.style.visibility = ''; [el.beam, el.lock, el.hub].forEach(function (x) { x.style.opacity = ''; });
    };
  });
  M.onIntro(function () { if (live && !opened) setTimeout(wake, 1500); });
  var snap = function () { if (!live) { size(); needle(goal() === null ? 32 : goal(), azGoal(goal())); } };
  form.addEventListener('click', snap);

  /* ───────── رابط متشارك: نرجّع الاختيارات ونفتح على القرار ───────── */
  var m = /q=([1-6])(?:,([1-6]))?&s=([1-3])/.exec(location.hash);
  if (m) { q = [+m[1]]; if (m[2] && m[2] !== m[1]) q.push(+m[2]); s = +m[3]; opened = true; go(3, true); }
  else if ((m = /q=([1-6])$/.exec(location.hash))) { q = [+m[1]]; opened = true; go(2, true); }   // جاي من عمل أو خدمة: الحيرة متختارة (K1)
  else { paint(); }
})();
