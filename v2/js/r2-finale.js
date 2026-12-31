/* مَعْلَم — كوكب مَعْلَم في آخر كل صفحة (الشكل: css/r2-finale.css، الـHTML: partials/horizon.html)، وفورم الرئيسية اللي بيطلع من الأرض.
   رقمين من السكرول وبس، فكله بيرجع لورا زي ما راح:
     e = الكوكب بيتدحرج لمكانه وهو داخل الشاشة.   q = الليل بيبقى شروق: الدرب ينوّر لحد رجليه، الشمس تطلع، الكلمة تتكتب بالنقط، وهو يلف للزائر ويمد إيده.
   الملف بيتحمّل قبل hero.js (من الأجزاء المشتركة)، والحركة نفسها بتبدأ بعده من جوه MALAM.feature. */
(function () {
  'use strict';
  var M = window.MALAM, sec = document.querySelector('.fin'); if (!M || !M.feature || !sec) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || sec).querySelectorAll(s)); };
  var c01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, io = function (t) { t = c01(t); return t * t * (3 - 2 * t); };
  var track = sec.closest('.fin-track'), fm = $('.fm'), me = $('.pf__me'), alive = false, want = 'look';
  sec.setAttribute('data-world', 'deep');            // القسم ليه سما وشروق لوحده، فخلفية الصفحة وراه تفضل ليل
  var hx = function (fn, a, b) { if (window.HX) window.HX[fn](a, b); };

  // الرئيسية بس: هو ماسك العلم (نفس الوضعين بالعلم)، ومعاهم أوضاع الفورم (بيشاور على الكارت، والتلويح). كله قبل ما hero.js يلقط الأوضاع
  if (fm) [['look', 'img/r2/head-left'], ['offer', 'img/r2/reach']].forEach(function (p) { var i = $('[data-pose="' + p[0] + '"]'); i.srcset = p[1] + '-sm.webp 660w, ' + p[1] + '-lg.webp 1100w'; i.src = p[1] + '-sm.webp'; });
  if (fm) [['point-down', 'img/r2/point-down'], ['greet', 'img/hero/greet'], ['wave-mid', 'img/r2/wave-mid'], ['wave-a', 'img/r2/wave-a'], ['wave-b', 'img/r2/wave-b']].forEach(function (p) {
    var i = new Image(1100, 1000); i.className = 'hx__p'; i.alt = ''; i.loading = 'lazy'; i.setAttribute('data-pose', p[0]); i.sizes = '(max-width:1023px) 420px, 66vh'; i.srcset = p[1] + '-sm.webp 660w, ' + p[1] + '-lg.webp 1100w';
    var life = $('.hx__life'); life.insertBefore(i, $('.hx__warm', life));
  });

  M.feature(function (env) {
    var c = env.c, gone = [];
    if (c.reduce) { alive = false; return; }
    var world = $('.pf__world'), sun = $('.pf__sun'), haze = $('.pf__haze'), rays = $('.pf__rays'), atmo = $('.pf__atmo'), dusk = $('.pf__dusk'), dark = $('.hx__dark'), stars = $('.pf__stars'), far = $('.pf__far');
    var held = !!track && c.desk && getComputedStyle(sec).position === 'sticky', E = 0, Q = 0, body = 0;
    alive = true; if (fm) want = 'offer'; sec.classList.add('is-live'); hx('start', 'pf', want);
    var put = function (el, t, o) { if (t !== null) el.style.transform = t; if (o !== undefined) el.style.opacity = o.toFixed(3); };
    // مركز الكوكب: نقطة اللف بتاعة المشهد كله
    var size = function () {
      var cs = getComputedStyle(me); body = me.firstElementChild.offsetWidth / 1.8333;
      var img = $('.pf__ball img'), R = img.offsetWidth / (c.desk ? 1.44 : 1); world.style.transformOrigin = cs.left + ' ' + (parseFloat(cs.top) + R).toFixed(0) + 'px';
    };
    var enter = function (e) { E = e; var k = 1 - Math.pow(1 - e, 2.2); put(world, 'translate3d(0,' + ((1 - k) * body * 0.62).toFixed(1) + 'px,0) rotate(' + ((1 - k) * 8).toFixed(3) + 'deg)'); put(stars, 'translate3d(0,' + ((e - 1) * 70).toFixed(1) + 'px,0)'); };
    var dawn = function (q) {
      Q = q; var d = io((q - 0.1) / 0.62);
      put(dusk, null, 0.97 * (1 - d)); put(haze, null, 0.1 + 0.9 * d); put(rays, 'scale(' + (0.6 + 0.4 * d).toFixed(3) + ')', d); put(atmo, null, 0.12 + 0.88 * d);
      put(sun, 'translate3d(0,' + ((1 - d) * body * 0.95).toFixed(1) + 'px,0)', c01(d * 2.4)); put(dark, null, 0.7 * (1 - d)); hx('light', 'pf', 0.1 + 0.75 * d);
      sec.classList.toggle('is-path', q > 0.1); sec.classList.toggle('is-lit', q > 0.44);
      var said = q > 0.62; if (said !== sec.classList.contains('is-said')) { sec.classList.toggle('is-said', said); want = said || fm ? 'offer' : 'look'; if (!sec.classList.contains('is-open')) { hx('set', 'pf', want); if (said) hx('pulse', 'pf'); } }
    };
    var feed = function (fn, trigger, start, end) {
      var o = { p: 0 }, run = function () { fn(o.p); };
      gsap.fromTo(o, { p: 0 }, { p: 1, ease: 'none', onUpdate: run, scrollTrigger: { trigger: trigger, start: start, end: end, scrub: env.SCRUB, invalidateOnRefresh: true, refreshPriority: -10, onRefresh: function () { size(); run(); } } });
    };
    size(); enter(0); dawn(0);
    feed(enter, track || sec, 'top bottom', 'top 6%');
    if (fm) { want = 'offer'; hx('set', 'pf', want); feed(dawn, track || sec, 'top 98%', 'top 62%'); }   // الرئيسية (MK 31/12): أول ما توصل تلاقي الشمس طالعة وإيده ممدودة
    else if (held) feed(dawn, track, 'top 24%', function () { return 'bottom ' + Math.round(window.innerHeight * 1.12) + 'px'; });
    else feed(dawn, sec, 'top 58%', function () { return '+=' + Math.round(Math.min(sec.offsetHeight, window.innerHeight * 1.12) - window.innerHeight * 0.5); });

    // عمق خفيف مع الماوس: السما بتتحرك عكس الأرض
    if (c.desk && c.fine) {
      var fx = gsap.quickTo(far, 'x', { duration: 1.4, ease: 'power3' }), fy = gsap.quickTo(far, 'y', { duration: 1.4, ease: 'power3' });
      var mv = function (ev) { fx((0.5 - ev.clientX / window.innerWidth) * 26); fy((0.5 - ev.clientY / window.innerHeight) * 12); };
      sec.addEventListener('pointermove', mv, { passive: true }); gone.push(function () { sec.removeEventListener('pointermove', mv); });
    }
    if (sec.classList.contains('is-open')) hx('set', 'pf', 'point-down');
    return function () {
      gone.forEach(function (f) { f(); }); alive = false; hx('reset', 'pf'); want = fm ? 'offer' : 'look';
      sec.classList.remove('is-live', 'is-path', 'is-lit', 'is-said');
      [world, sun, haze, rays, atmo, dusk, dark, stars, far].forEach(function (el) { el.style.transform = el.style.opacity = el.style.transformOrigin = ''; });
    };
  });

  /* ══════════ الفورم ══════════ */
  if (!fm) return;
  var btn = $('[data-fm-open]'), card = $('.fm__card', fm), seam = $('.fm__seam', fm), col = $('.fm__col', fm), sent = $('.fm__ok', fm), again = $('[data-fm-again]', fm), text = $('.fin__in');
  var parts = $$('.fm__head,.fm__f,fieldset,.fm__end', fm), open = false, tl = null, waveT = [];
  var stacked = window.matchMedia('(max-width: 1023px)'), touch = window.matchMedia('(pointer: coarse)');
  var can = function () { return alive && typeof gsap !== 'undefined'; };
  fm.inert = true;

  // على الموبايل واقف على حرف الكارت: بنقيس يطلع قد إيه ويصغر قد إيه عشان راسه تفضل تحت الهيدر
  function lift() {
    if (!stacked.matches) return { y: 0, s: 1 };
    var top = fm.offsetTop + fm.offsetHeight - card.offsetHeight, foot = parseFloat(getComputedStyle(me).top), body = me.firstElementChild.offsetWidth / 1.8333;
    var v = { y: foot - top - 4, s: Math.max(0.42, Math.min(1, (top - 78) / (body * 1.1))) };
    sec.style.setProperty('--lift', v.y.toFixed(1) + 'px'); sec.style.setProperty('--shrink', v.s.toFixed(3)); return v;
  }
  if (window.ResizeObserver) new ResizeObserver(function () { if (open) lift(); }).observe(card);
  function settle() { gsap.set([card, seam, col, me, text].concat(parts), { clearProps: 'transform,opacity,visibility' }); sec.classList.remove('is-rising'); }
  function stopWave() { waveT.forEach(clearTimeout); waveT = []; sec.classList.remove('is-wave'); }
  function goTo() {   // المشهد كله قدام العين: على الديسكتوب آخر الوقفة، وعلى الموبايل الكارت وفوقه صاحب العلم
    var vh = window.innerHeight, top = (track || sec).getBoundingClientRect().top + window.scrollY, h = (track || sec).offsetHeight, y;
    if (stacked.matches) y = Math.min(top + h - vh - 8, top + Math.max(0, fm.offsetTop + fm.offsetHeight - card.offsetHeight - 260)); else y = track && h > vh * 1.3 ? Math.max(window.scrollY, top + (h - vh) * 0.9) : top + h - vh;
    y = Math.max(0, Math.round(stacked.matches ? Math.max(y, top) : y)); if (Math.abs(y - window.scrollY) < 4) return;
    if (M.lenis) M.lenis.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y, behavior: M.reduce.matches ? 'auto' : 'smooth' });
  }
  function focusIn() { var t = touch.matches ? $('#fm-t') : $('#m-name'); t.focus({ preventScroll: true }); }

  function show() {
    if (open) return; open = true; stopWave(); if (tl) tl.progress(1);
    fm.classList.remove('is-sent'); fm.inert = false; btn.setAttribute('aria-expanded', 'true'); goTo();
    sec.classList.add('is-open'); var L = lift(); text.inert = true;
    if (!can()) { focusIn(); return; }
    hx('set', 'pf', 'point-down');
    sec.classList.add('is-rising');
    var H = card.offsetHeight, up = { k: 0 };
    tl = gsap.timeline({ onComplete: function () { settle(); tl = null; } });
    tl.fromTo(text, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -34, duration: 0.42, ease: 'power2.in' }, 0)
      .fromTo(seam, { scaleX: 0.03, opacity: 0, transformOrigin: stacked.matches ? '50% 50%' : '96% 50%' }, { scaleX: 1, opacity: 1, duration: 0.6, ease: 'power3.out' }, 0.18)
      .fromTo(col, { opacity: 0, scaleY: 0.1 }, { opacity: 1, scaleY: 1, duration: 0.55, ease: 'power2.out' }, 0.42)
      .to(col, { opacity: 0, scaleY: 1.25, duration: 1.1, ease: 'power2.inOut' }, 1.05)
      .fromTo(card, { y: H * 1.03 }, { y: 0, duration: 1.3, ease: 'power3.out' }, 0.5)
      .fromTo(card, { rotationX: stacked.matches ? -14 : -58 }, { rotationX: 0, duration: 1.6, ease: 'back.out(1.5)' }, 0.5)
      .fromTo(up, { k: 0 }, { k: 1, duration: 1.3, ease: 'power3.out', onUpdate: function () {   // الكارت هو اللي بيشيله: رجليه على حرفه طول الطريق
        if (!stacked.matches) return; var y = Math.max(0, L.y - H * 1.03 * (1 - up.k)); gsap.set(me, { y: -y, scale: 1 - (1 - L.s) * (L.y > 0 ? y / L.y : up.k) }); } }, 0.5)
      .fromTo(parts, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.62, stagger: 0.06, ease: 'power3.out' }, 0.98)
      .to(seam, { opacity: 0.8, duration: 0.5 }, 1.7)
      .call(function () { if (open) focusIn(); }, null, 1.75);
  }
  function hide(back) {
    if (!open) return; open = false; stopWave(); if (tl) tl.progress(1);
    btn.setAttribute('aria-expanded', 'false'); fm.inert = true; text.inert = false;
    var end = function () { sec.classList.remove('is-open'); fm.classList.remove('is-sent'); if (back !== false) btn.focus({ preventScroll: true }); };
    hx('set', 'pf', want);
    if (!can()) { end(); return; }
    sec.classList.add('is-rising'); var H = card.offsetHeight, now = { y: stacked.matches ? gsap.getProperty(me, 'y') : 0, s: stacked.matches ? gsap.getProperty(me, 'scaleX') : 1 };
    tl = gsap.timeline({ onComplete: function () { end(); settle(); tl = null; } });
    tl.fromTo(card, { y: 0, rotationX: 0 }, { y: H * 1.03, rotationX: stacked.matches ? -8 : -40, duration: 0.8, ease: 'power3.in' }, 0)
      .fromTo(seam, { opacity: 0.8, scaleX: 1 }, { opacity: 1, duration: 0.4 }, 0).to(seam, { scaleX: 0.03, opacity: 0, duration: 0.45, ease: 'power3.in', transformOrigin: stacked.matches ? '50% 50%' : '96% 50%' }, 0.62)
      .fromTo(text, { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.78);
    if (stacked.matches) tl.fromTo(me, { y: now.y, scale: now.s }, { y: 0, scale: 1, duration: 0.8, ease: 'power3.in' }, 0);
  }

  // ترحيب ← لفوق ← يمين وشمال مرتين ← يمد إيده تاني
  function wave() {
    if (!can()) return; stopWave(); sec.classList.add('is-wave');
    ['greet', 'wave-mid', 'wave-a', 'wave-mid', 'wave-b', 'wave-mid', 'wave-a', 'wave-mid', 'greet'].forEach(function (p, i) { waveT.push(setTimeout(function () { hx('set', 'pf', p); }, i * 285)); });
    waveT.push(setTimeout(function () { sec.classList.remove('is-wave'); }, 9 * 285 + 260));
  }

  /* التحقق والإرسال: مفيش سيرفر، الرسالة بتتكتب جاهزة في واتساب والزائر يدوس إرسال */
  var digits = function (v) { return v.replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[^\d+]/g, ''); };
  var fields = $$('.fm__f', fm).filter(function (f) { return $('input', f); });
  function check(f) {
    var i = $('input', f), v = i.value.trim(), msg = !v ? i.getAttribute('data-empty') : i.type === 'tel' && !/^(\+?966|00966|0)?5\d{8}$/.test(digits(v)) ? i.getAttribute('data-bad') : '';
    f.classList.toggle('is-bad', !!msg); i.setAttribute('aria-invalid', msg ? 'true' : 'false'); $('.fm__err', f).textContent = msg; return !msg;
  }
  fields.forEach(function (f) { $('input', f).addEventListener('input', function () { if (f.classList.contains('is-bad')) check(f); }); });
  fm.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = fields.filter(function (f) { return !check(f); }); if (bad.length) { $('input', bad[0]).focus(); return; }
    var val = function (id) { return $(id).value.trim(); }, svc = $$('.fm__chip input', fm).filter(function (x) { return x.checked; }).map(function (x) { return x.value; }), msg = val('#m-msg');
    var lines = ['السلام عليكم، وصلتكم من الموقع.', '', 'الاسم: ' + val('#m-name'), 'النشاط: ' + val('#m-co'), 'الجوال: ' + digits(val('#m-tel'))]; if (svc.length) lines.push('الخدمة: ' + svc.join('، ')); if (msg) lines.push('', msg);
    var url = 'https://wa.me/966551706099?text=' + encodeURIComponent(lines.join('\n')); again.href = url; window.open(url, '_blank', 'noopener');
    if (stacked.matches) goTo();
    fm.classList.add('is-sent'); var h = $('h3', sent); h.focus({ preventScroll: true });
    if (can()) { gsap.fromTo([].slice.call(sent.children), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out', clearProps: 'opacity,transform' }); wave(); }
  });
  btn.addEventListener('click', show);
  $$('[data-fm-close]', fm).forEach(function (b) { b.addEventListener('click', function () { hide(); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) hide(); });
})();
