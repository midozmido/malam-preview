/* مَعْلَم — «مَعالِم السنة»: حبل المواسم + لوحة الاختيار + كارت واحد.
   السكرول هو المصدر الوحيد لمكاننا: لوحة المواسم والسحب والأسهم كلهم بيودّوا السكرول لمكان الموسم، والحبل بيتحرك لحد ما الموسم ينزل قدام المنظار بالظبط (.yr__fx = النقطة اللي على امتداد العدسة)
   وكارته يتبني من فوق لتحت على الشمال. القفل (X أو Esc أو ضغطة في الفاضي) بيرجّع الشكل للأساس: اللوحة والحبل من غير كارت.
   المحطات التسعة على مسافات متساوية بترتيب المحتوى. التواريخ وأول التجهيز مكتوبين على كل كارت (data-from/to/prep، بتوقيت الرياض) والعدّاد بيتحسب منهم (طلب MK 30/12). */
(function () {
  'use strict';
  var M = window.MALAM; if (!M) return;
  var sec = document.querySelector('.yr'); if (!sec) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || sec).querySelectorAll(s)); };
  var WA = 'https://wa.me/966551706099', STEP = 40;
  var c01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, io = function (t) { t = c01(t); return t * t * (3 - 2 * t); };
  var tiles = $$('.yr-t'), marks = $$('.yr__m'), cards = $$('.yr__c'), N = cards.length, names = cards.map(function (c) { return $('h2', c).textContent; });

  /* ───────── العدّاد: يوم وساعة بس، على بداية التجهيز وعلى الموسم نفسه ───────── */
  var at = function (d, end) { return Date.parse(d + (end ? 'T23:59:59+03:00' : 'T00:00:00+03:00')); };
  var count = function (box, ms) {
    var on = ms > 0, hrs = Math.floor(ms / 36e5), set = function (q, v) { var e = $(q, box); if (e.textContent !== v) e.textContent = v; };
    box.classList.toggle('is-now', !on); if (on) { set('[data-d]', '' + Math.floor(hrs / 24)); set('[data-h]', '' + hrs % 24); }
  };
  var clock = function () {
    var now = Date.now(); cards.forEach(function (el) {
      var cd = $('.yr__cd', el), go = $('.yr__k--go', cd); count($('.yr__k--prep', cd), at(el.dataset.prep) - now); count(go, at(el.dataset.from) - now);
      if (now > at(el.dataset.to, true)) $('.yr__ko', go).textContent = 'انتهى الموسم'; if (now > at(el.dataset.prep)) $('.yr__k--prep .yr__kl', cd).textContent = 'وقت التجهيز بدأ'; cd.hidden = false;
    });
  };
  clock(); setInterval(clock, 30000);

  /* ───────── الختام: اختيار الموسم بيكتب اسمه في رسالة الواتساب ───────── */
  var picks = [].slice.call(document.querySelectorAll('.fin__pick button')), orb = document.querySelector('[data-season-cta]'), base = orb && orb.getAttribute('data-msg');
  var pick = function (b) { if (!b) return; picks.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); if (orb && base) orb.href = WA + '?text=' + encodeURIComponent(base.replace('[اسم الموسم]', b.textContent.trim())); };
  picks.forEach(function (b) { b.addEventListener('click', function () { pick(b); }); });

  /* ───────── أرسلها لفريقك: نسخ الرابط ───────── */
  var toast = document.querySelector('.toast'), toastT = 0, say = function () { if (!toast) return; toast.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('is-on'); }, 2200); };
  var copy = function (text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, no) { var t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (err) { no(err); } document.body.removeChild(t); });
  };
  $$('[data-copy]').forEach(function (b) { b.addEventListener('click', function () { copy(location.href.split('#')[0]).then(say, function () {}); }); });

  if (!M.feature) return;
  M.feature(function (env) {
    var c = env.c; if (c.reduce || c.short) return;
    var HX = window.HX || { start: function () {}, set: function () {}, light: function () {}, pulse: function () {}, reset: function () {} };
    var cam = $('.yr__cam'), line = $('.yr__line'), rope = $('.yr__rope'), fx = $('.yr__fx'), head = $('.yr__hd'), rail = $('.yr__rl'), rs = $('.yr__rs'), ls = $('.yr__ls'), ct = $('.yr__ct b'), live = $('[aria-live]', rail), ray = $('.yr__ray'), hello = $('.yr__say span'), first = $('[data-first]');
    var obs = marks.map(function (a) { return $('.yr__ob', a); }), offs = [], on = function (el, ev, fn, o) { el.addEventListener(ev, fn, o); offs.push(function () { el.removeEventListener(ev, fn, o); }); };
    var HERO = 0.42, HOLD = 6.5,
      // J17: أقرب موسم جاي بيتحسب من تواريخ الكروت نفسها، وبيتعلق قدام صاحب العلم وعليه لافتة
      NEXT = cards.reduce(function (b, el, i) { var d = Date.parse(el.dataset.from + 'T00:00:00+03:00') - Date.now(); return d > 0 && d < b.d ? { d: d, i: i } : b; }, { d: Infinity, i: 0 }).i, cur = NEXT, auto = true, wait = 0, over = false;   // G5: السكرول بيدخّل القايمة بس، والمواسم بعدها بتتبدّل لوحدها لحد ما الزائر يختار بنفسه
    var put = function (el, v) { if (el._v !== v) { el._v = v; el.style.transform = v; } }, op = function (el, v) { v = v.toFixed(3); if (el._o !== v) { el._o = v; el.style.opacity = v; } };
    var idx = -2, shut = false, jump = null, jumpT = 0, GAP = 1, SZ = 1, W = 1, SAG = 0, FX = 0, FY = 0, ax = null, sway = 0, dead = false, phi = 160, p = 0, lastY = null, lastA = null, hero = 1, kick = 0, drag = 0, dragging = false, sel = marks.map(function () { return 0; }), poseT = 0;
    sec.classList.add('is-live'); HX.start('yr', 'nf-wonder'); HX.light('yr', 0.6);
    var st = ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom' }); p = st.progress;
    var cords = marks.map(function (a) { return $('.yr__co', a); }), tags = marks.map(function (a) { return a.lastElementChild; }), flag = document.createElement('b'); flag.className = 'yr__near'; flag.textContent = 'أقرب موسم لك'; tags[NEXT].appendChild(flag); offs.push(function () { flag.remove(); });
    // المسافة بين المواسم بتملا عرض الشاشة كله، فالحبل بيلف من غير أول ولا آخر
    var size = function () {
      W = line.offsetWidth; SZ = obs[0].offsetWidth; SAG = rope.clientHeight; GAP = Math.max((W + SZ * 0.75) / N, SZ * (c.desk ? 0.72 : 0.82));
      FX = fx.offsetLeft + (c.desk ? W * 0.19 : 0); FY = fx.offsetTop - line.offsetTop;
    };

    /* السكرول لمكان الموسم. jump = بنفتح كارت المطلوب على طول ومانعديش على اللي في السكة */
    function goTo(i, soon) {
      i = Math.max(-1, Math.min(N - 1, i)); var y = Math.round(st.start + (st.end - st.start) * (i < 0 ? 0 : 0.8)); if (i >= 0) cur = i;
      jump = i; clearTimeout(jumpT); jumpT = setTimeout(function () { jump = null; }, 2400); if (i >= 0) open(); if (i >= 0 && p >= HERO) return;
      if (env.lenis) env.lenis.scrollTo(y, { duration: soon ? 1.1 : 1.5, force: true }); else window.scrollTo({ top: y, behavior: 'smooth' });
    }
    function open() { if (!shut) return; shut = false; sec.classList.remove('is-shut'); if (idx >= 0) { cards[idx].classList.add('is-on'); tiles[idx].classList.add('is-on'); pose(true); } }
    function close() { auto = false; if (shut || idx < 0) return; shut = true; sec.classList.add('is-shut'); cards[idx].classList.remove('is-on'); tiles[idx].classList.remove('is-on'); pose(false); }
    function choose(i) { auto = false; pick(picks[i]); if (i === idx && shut) open(); else goTo(i); }
    // بينزّل المنظار لحظة وهو بيتابع الحبل، وبيرفعه تاني لما الموسم يقف قدامه
    function pose(aim, quick) {
      clearTimeout(poseT); ray.classList.remove('is-on'); HX.set('yr', !aim ? 'nf-wonder' : quick ? 'nf-scope' : 'nf-gaze');
      if (aim) poseT = setTimeout(function () { if (dead) return; HX.set('yr', 'nf-scope'); HX.pulse('yr'); ray.classList.add('is-on'); }, quick ? 50 : 900);
    }
    function setIdx(k) {
      if (k === idx) return; var was = idx; idx = k; shut = false; sec.classList.remove('is-shut');
      sec.classList.toggle('is-list', k >= 0); head.classList.toggle('is-on', k < 0); hello.classList.toggle('is-on', k < 0 && !!M.introDone);
      cards.forEach(function (el, i) { el.classList.toggle('is-on', i === k); });
      tiles.forEach(function (a, i) { a.classList.toggle('is-on', i === k); if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if (k >= 0) { ct.textContent = '0' + (k + 1); if (was > -2) live.textContent = names[k]; center(k, was >= 0); }
      pose(k >= 0, was === -2);
    }
    // اللوحة على الموبايل شريط بيتزق بالعرض: المختار دايما في النص
    function center(k, smooth) { if (rs.scrollWidth <= rs.clientWidth + 2) return; var a = tiles[k].getBoundingClientRect(), b = rs.getBoundingClientRect(); rs.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2, behavior: smooth ? 'smooth' : 'auto' }); }
    var near = function (from, to) { return to + 360 * Math.round((from - to) / 360); };

    function frame(t, delta) {
      if (dead) return; var dt = Math.min(0.05, delta / 1000), y = window.scrollY, dy = lastY === null ? 0 : y - lastY; lastY = y;
      p += (st.progress - p) * (1 - Math.exp(-dt / 0.12)); if (Math.abs(st.progress - p) < 0.0003) p = st.progress;
      kick += (Math.max(-90, Math.min(90, dy * 1.4)) - kick) * (1 - Math.exp(-dt / 0.25));
      if (p < HERO) wait = 0; else if (auto && !shut && !over && !dragging && !document.hidden && !ls.contains(document.activeElement) && !rail.contains(document.activeElement)) { wait += dt; if (wait > HOLD) { wait = 0; cur = (cur + 1) % N; } }
      var k = p < HERO ? -1 : cur;
      if (jump !== null) { if (k === jump) jump = null; else k = jump; }
      if (M.introDone || k >= 0) { if (idx === -2 && k < 0) idx = -3; setIdx(k); }
      if (k < 0) { var home = near(phi, NEXT * STEP + 7 * Math.sin(t * 0.45)); if (!dragging) phi += (home - phi) * (1 - Math.exp(-dt / 0.9)); if (!dragging && drag) { phi += drag; drag = 0; } }
      else { var want = near(phi, k * STEP); phi += (want - phi) * (1 - Math.exp(-dt / 0.55)); if (!dragging) drag *= Math.exp(-dt / 0.3); }
      var A = phi + drag, v = shut ? -1 : k;
      var to = k < 0 ? W / 2 : FX, T = GAP * N; ax = ax === null ? to : ax + (to - ax) * (1 - Math.exp(-dt / 0.5));
      var vel = lastA === null ? 0 : (A - lastA) / Math.max(dt, 0.008); lastA = A; sway += (Math.max(-7, Math.min(7, vel * 0.06)) - sway) * (1 - Math.exp(-dt / 0.3));
      hero += ((k < 0 ? 1 : 0) - hero) * (1 - Math.exp(-dt / 0.5));
      marks.forEach(function (a, i) {
        sel[i] += ((i === v ? 1 : 0) - sel[i]) * (1 - Math.exp(-dt / 0.38));
        var e = io(sel[i]), x = ax - (i * STEP - A) / STEP * GAP; x -= T * Math.round((x - W / 2) / T);
        var u = x / W * 2 - 1, y = SAG * Math.max(0, 1 - u * u), nx = i === NEXT ? hero : 0, base = 0.4 + 0.12 * hero + 0.16 * nx, sc = base + (1 - base) * e, rest = SZ * (0.1 + (i % 2 ? 0.13 : 0) * hero + (window.innerHeight > 760 ? 0.1 : 0) * nx), len = rest + (FY - y - SZ / 2 - rest) * e;
        put(a, 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + ((sway + Math.sin(t * 0.8 + i * 1.7) * 1.6) * (1 - e * 0.85)).toFixed(2) + 'deg)');
        put(cords[i], 'scaleY(' + ((len + SZ * sc * 0.07) / 100).toFixed(4) + ')'); put(obs[i], 'translate3d(0,' + len.toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')');
        put(tags[i], 'translate3d(0,' + (len + SZ * sc).toFixed(1) + 'px,0)'); op(tags[i], (1 - e) * hero);
        var z = i === v ? 12 : 1; if (a._z !== z) { a._z = z; a.style.zIndex = z; }
      });
    }

    /* السحب بالعرض: الحبل بيمشي مع الإيد، ولما تسيبه بيقف على أقرب موسم. وعلى اللمس الكارت نفسه بيتسحب كمان */
    var x0 = 0, moved = false, pid = null, onCam = false;
    var down = function (ev) { if (ev.button) return; onCam = ev.currentTarget === cam; if (!onCam && ev.pointerType !== 'touch') return; pid = ev.pointerId; x0 = ev.clientX; moved = false; dragging = true; };
    on(cam, 'pointerdown', down); on(ls, 'pointerdown', down);
    on(window, 'pointermove', function (ev) { if (!dragging || ev.pointerId !== pid) return; var dx = ev.clientX - x0; if (!moved && Math.abs(dx) < 7) return; if (!moved) { moved = true; cam.classList.add('is-drag'); } drag = dx / GAP * STEP; });
    var drop = function (ev) {
      if (!dragging || ev.pointerId !== pid) return; dragging = false; cam.classList.remove('is-drag'); if (ev.type === 'pointercancel') return;
      if (!moved) { if (!onCam) return; var hit = marks.indexOf(ev.target.closest && ev.target.closest('.yr__m')); if (hit >= 0) choose(hit); else close(); return; }
      var A = phi + drag, best = 0, bd = 1e9; marks.forEach(function (m, i) { var d = Math.abs(near(A, i * STEP) - A); if (d < bd) { bd = d; best = i; } });
      if (best === idx && Math.abs(drag) > 9) best = Math.max(0, Math.min(N - 1, idx + (drag > 0 ? 1 : -1)));
      auto = false; phi += drag; drag = 0; goTo(best, true);
    };
    on(window, 'pointerup', drop); on(window, 'pointercancel', drop);
    on(cam, 'dragstart', function (ev) { ev.preventDefault(); });
    on(ls, 'pointerenter', function (e) { if (e.pointerType === 'mouse') over = true; }); on(ls, 'pointerleave', function () { over = false; });
    tiles.forEach(function (a, i) { on(a, 'click', function (ev) { ev.preventDefault(); choose(i); }); });
    cards.forEach(function (el, i) { on($('.yr__x', el), 'click', function () { close(); tiles[i].focus({ preventScroll: true }); }); });
    if (first) on(first, 'click', function (ev) { ev.preventDefault(); goTo(NEXT); });
    // الزائر مسك السكرول بنفسه وهو رايح: نسيبه له
    var free = function () { jump = null; }; on(window, 'wheel', free, { passive: true }); on(window, 'touchmove', free, { passive: true });
    on(sec, 'keydown', function (ev) {
      if (ev.altKey || ev.ctrlKey || ev.metaKey) return; if (ev.key === 'Escape') { close(); if (idx >= 0) tiles[idx].focus({ preventScroll: true }); return; }
      var inRail = rail.contains(ev.target), d = ev.key === 'ArrowLeft' ? 1 : ev.key === 'ArrowRight' ? -1 : inRail && ev.key === 'ArrowDown' ? 1 : inRail && ev.key === 'ArrowUp' ? -1 : 0; if (!d) return; ev.preventDefault(); auto = false;
      var i = Math.max(inRail ? 0 : -1, Math.min(N - 1, Math.max(-1, jump !== null ? jump : idx) + d)); goTo(i, true); if (i >= 0) { pick(picks[i]); if (inRail) tiles[i].focus({ preventScroll: true }); }
    });
    var byHash = function () { var m = /^#s([1-9])$/.exec(location.hash), i = m ? cards.findIndex(function (el) { return el.id === 's' + m[1]; }) : -1; if (i >= 0) { auto = false; goTo(i); } }; on(window, 'hashchange', byHash); if (location.hash) setTimeout(byHash, 900);

    var run = false, tick = function (go) { if (go === run) return; run = go; sec.classList.toggle('is-near', go); if (go) { lastY = null; size(); gsap.ticker.add(frame); } else gsap.ticker.remove(frame); };
    var ob = new IntersectionObserver(function (es) { tick(es[es.length - 1].isIntersecting); }, { rootMargin: '10% 0px' }); ob.observe(sec);
    size(); if (p < HERO) head.classList.add('is-on'); frame(0, 16); ScrollTrigger.addEventListener('refresh', size);
    return function () {
      dead = true; tick(false); ob.disconnect(); clearTimeout(poseT); clearTimeout(jumpT); offs.forEach(function (f) { f(); }); ScrollTrigger.removeEventListener('refresh', size); HX.reset('yr');
      sec.classList.remove('is-live', 'is-near', 'is-list', 'is-shut'); cam.classList.remove('is-drag'); [head, ray, hello].concat(cards, tiles).forEach(function (e) { e.classList.remove('is-on'); });
      marks.concat(obs, cords, tags).forEach(function (el) { el.style.transform = el.style.opacity = ''; if (el._z !== undefined) { el.style.zIndex = ''; el._z = undefined; } el._v = el._o = undefined; });
    };
  });
})();
