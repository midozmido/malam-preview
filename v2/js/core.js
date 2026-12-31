/* مَعْلَم — التصميم الأول: الكود المشترك لكل الصفحات.
   البري لودر والانتقال بين الصفحات، الهيدر والمنيو، الخلفية الحية، نظام الظهور، السكرول الناعم، الكيرسر، الفوتر.
   مفيش pin خالص: كل حاجة لازقة بالـCSS والسكرول بيحرّكها.
   ملفات الصفحات (home.js و pages.js) بتسجّل شغلها بـ MALAM.feature و MALAM.onIntro و MALAM.gate قبل ما التشغيل يبدأ. */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var GUARDED = '[data-anim],[data-hero],.h1svg__dot';
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var deskMQ = window.matchMedia('(min-width: 1024px)');
  var lenis = null;

  // الحالة المشتركة (المشهد الحي في الرئيسية بيقراها كل فريم)
  var M = window.MALAM = window.MALAM || {};
  M.p = 0; M.active = true; M.paused = false;
  M.$ = $; M.$$ = $$; M.desk = deskMQ; M.reduce = reduceMQ;
  M.nav = document.body.getAttribute('data-nav') || '';
  var features = [], intros = [];
  M.feature = function (fn) { features.push(fn); };   // بيشتغل جوه gsap.matchMedia، وبيرجّع دالة تنضيف لو محتاج
  M.onIntro = function (fn) { intros.push(fn); };      // بيشتغل مرة واحدة لحظة ما الستارة تبدأ تفتح
  M.gate = function () {};                             // الستارة مابتستناش حاجة خلاص (الاسم متساب عشان الصفحات اللي بتنده عليه)

  /* ───────── حاجات بتشتغل من غير GSAP ───────── */
  var y = $('[data-year]'); if (y) y.textContent = new Date().getFullYear();

  // حلقة علامات الهوية
  var MARK = 'M105,0 L0,0 L83,157 L253,157 L200,57 C182,22 145,0 105,0 Z';
  $$('[data-ring]').forEach(function (el) {
    var n = +el.getAttribute('data-ring') || 14, s = '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">';
    for (var i = 0; i < n; i++) {
      s += '<path d="' + MARK + '" transform="rotate(' + (i * 360 / n) + ' 100 100) translate(86 3) scale(.11)" ' +
        (i === 0 ? 'fill="#F15C31"' : 'fill="none" stroke="currentColor" stroke-width="13"') + '/>';
    }
    el.innerHTML = s + '</svg>';
  });

  // منيو الموبايل
  var burger = $('.hdr__burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'سكر القائمة' : 'افتح القائمة');
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    menu.inert = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
  }
  if (burger && menu) {
    menu.inert = true;
    burger.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    // التابلت اتلف بالعرض والمنيو مفتوحة: زرار القفل بيختفي في مقاس الديسكتوب، فبنقفلها
    if (deskMQ.addEventListener) deskMQ.addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  function scrollToEl(t, top) {
    if (lenis) lenis.scrollTo(top ? 0 : t, { duration: 1.6 });
    else if (top) window.scrollTo({ top: 0, behavior: reduceMQ.matches ? 'auto' : 'smooth' });
    else t.scrollIntoView({ behavior: reduceMQ.matches ? 'auto' : 'smooth', block: 'start' });
  }
  M.scrollTo = scrollToEl;
  var samePath = function (p) { return p.replace(/index\.html$/, ''); };

  /* ───────── البري لودر وستارة الانتقال ───────── */
  // المشهد كله CSS (core.css)، والمايسترو في الهيد (window.MLD) بيقرر امتى: أقل وقت نبض، وبعده أول نبضة تكون الصفحة جهزت عندها.
  // اللي هنا: نقوله إن الصفحة جاهزة، ونشغّل الدخلة فوق الصفحة القديمة وقت الانتقال.
  var LD = (function () {
    var X = window.MLD || null, el = $('.ld');
    return {
      ok: !!(X && X.clear && el), when: function (fn) { X.when(fn); }, ready: function () { X.ready = true; },
      // يختفي فورًا من غير حركة (الرجوع من ذاكرة المتصفح، أو انتقال ماكملش)
      clear: function () { if (X && X.clear) X.clear(); },
      // الخروج من الصفحة: نفس الدخلة بالظبط، بس فوق الصفحة. done بتتنده والشاشة مقفولة والنقطة على أول نبضة
      close: function (done) {
        var c = root.classList; if (!X.open || c.contains('ld-go')) { if (!X.open) stamp(); done(); return; }      // لسه مقفولة أو بتفتح: ننقل على طول
        c.remove('ld-done', 'ld-quick', 'ld-shut'); void el.offsetWidth; c.add('ld-in', 'ld-lv', 'ld-on');
        setTimeout(function () { c.add('ld-shut'); }, 1160);
        setTimeout(function () { stamp(); done(); }, 1300);      // الشاشة قفلت والنقطة هادية: ننقل، والنبضة بتحصل في الصفحة الجديدة
      }
    };
    function stamp() { try { sessionStorage.setItem('malam-go', Date.now()); } catch (err) {} }
  })();
  function canMove() { return LD.ok && root.classList.contains('mo'); }

  // اللينكات: جوه نفس الصفحة نزول ناعم، وبين الصفحات خروج بالستارة وبعدها الانتقال
  var leaving = 0, ahead = {};
  function fetchAhead(url) { ahead[url.pathname] = 1; var l = document.createElement('link'); l.rel = 'prefetch'; l.href = url.pathname + url.search; document.head.appendChild(l); }
  function local(e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return null;
    var url; try { url = new URL(a.getAttribute('href'), location.href); } catch (err) { return null; }
    return url.origin === location.origin ? url : null;
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var url = local(e); if (!url) return;
    if (samePath(url.pathname) === samePath(location.pathname) && url.search === location.search) {
      var id = url.hash, t = id.length > 1 ? document.getElementById(decodeURIComponent(id.slice(1))) : null;
      if (id.length > 1 && !t) return;
      e.preventDefault(); setMenu(false);
      scrollToEl(t, !t || id === '#top');
      return;
    }
    if (!canMove()) return;
    e.preventDefault(); if (leaving) return; ahead[url.pathname] || fetchAhead(url);
    leaving = 1;
    LD.close(function () {
      location.href = url.href;
      // لو الانتقال اتأخر أو ماحصلش لأي سبب، الصفحة ماتفضلش مقفولة
      leaving = setTimeout(function () { leaving = 0; LD.clear(); }, 8000);
    });
  });
  // الصفحة الجاية بتتجاب أول ما الماوس يقف على لينكها أو الصباع يلمسه، فالانتقال مابيستناش
  ['pointerover', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var url = local(e); if (!url || !/\.html$|\/$/.test(url.pathname) || samePath(url.pathname) === samePath(location.pathname) || ahead[url.pathname]) return;
      fetchAhead(url);
    }, { passive: true });
  });
  // الرجوع بزرار المتصفح: الصفحة بتظهر زي ما هي من غير ستارة ولا إعادة، والمتصفح بيدوّب القديمة في الجديدة (core.css: @view-transition). اللينكات ليها الستارة، فالدوبان بيتلغي
  window.addEventListener('pageswap', function (e) { if (e.viewTransition && !(e.activation && e.activation.navigationType === 'traverse')) e.viewTransition.skipTransition(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { clearTimeout(leaving); leaving = 0; LD.clear(); setMenu(false); } });

  /* ───────── قايمة الخدمات (الهيدر) وقايمتها جوه منيو الموبايل ───────── */
  (function () {
    var cap = $('.hdr__cap'), link = $('.hdr__svl'), panel = $('#svmenu'), sv = $('.menu__sv'), sub = $('#svsub'), file = location.pathname.split('/').pop();
    $$('.hsv__list a,.menu__sub a').forEach(function (a) { if (a.getAttribute('href') === file) a.setAttribute('aria-current', 'page'); });
    if (sv && sub) sv.addEventListener('click', function () { var on = sub.hidden; sub.hidden = !on; sv.setAttribute('aria-expanded', on ? 'true' : 'false'); });
    if (!cap || !link || !panel) return;
    var open = false, tm = 0, since = 0, y0 = 0, items = $$('a', panel);
    link.setAttribute('role', 'button'); link.setAttribute('aria-expanded', 'false'); link.setAttribute('aria-haspopup', 'true');
    function set(on, focus) {
      clearTimeout(tm); if (open === on) return; open = on; since = Date.now(); y0 = window.scrollY;
      cap.classList.toggle('dd-open', on); link.setAttribute('aria-expanded', on ? 'true' : 'false'); if (focus) (on ? items[0] : link).focus({ preventScroll: true });
    }
    // الماوس بيفتحها بالوقوف، والضغطة بتفتح وتقفل. ضغطة ورا فتحة الماوس على طول معناها «افتح» مش «اقفل»
    link.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || !deskMQ.matches) return; e.preventDefault(); if (open && Date.now() - since < 500) return; set(!open); });
    link.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); if (e.key === ' ' && open) set(false); else { set(true); setTimeout(function () { items[0].focus({ preventScroll: true }); }, 60); } } });
    panel.addEventListener('keydown', function (e) {
      var i = items.indexOf(document.activeElement), d = e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowRight' ? -1 : 0; if (!d || i < 0) return;
      e.preventDefault(); items[(i + d + items.length) % items.length].focus({ preventScroll: true });
    });
    [link, panel].forEach(function (el) {
      el.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse' || !deskMQ.matches) return; clearTimeout(tm); tm = setTimeout(function () { set(true); }, open ? 0 : 110); });
      el.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(tm); tm = setTimeout(function () { set(false); }, 260); });
    });
    document.addEventListener('pointerdown', function (e) { if (open && !panel.contains(e.target) && !link.contains(e.target)) set(false); });
    document.addEventListener('focusin', function (e) { if (open && !panel.contains(e.target) && e.target !== link) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) set(false, panel.contains(document.activeElement)); });
    window.addEventListener('scroll', function () { if (open && Math.abs(window.scrollY - y0) > 90) set(false); }, { passive: true });
  })();

  /* ───────── الحارس: لو أي مكتبة ماحملتش، كل حاجة تبان ───────── */
  function showAll() { root.classList.remove('js'); root.classList.remove('mo'); M.paused = true; }

  function boot() {
    M.up = true;
    if (typeof gsap === 'undefined' || !gsap.core) { showAll(); return; }
    var HAS = { ST: typeof ScrollTrigger !== 'undefined', Split: typeof SplitText !== 'undefined', CE: typeof CustomEase !== 'undefined' };
    var plugins = [];
    if (HAS.ST) plugins.push(ScrollTrigger);
    if (HAS.Split) plugins.push(SplitText);
    if (HAS.CE) plugins.push(CustomEase);
    if (plugins.length) gsap.registerPlugin.apply(gsap, plugins);
    if (!HAS.ST) { showAll(); return; }

    ScrollTrigger.config({ ignoreMobileResize: true });
    var T = { fast: 0.5, base: 1.2, slow: 1.45, out: 'power3.out', io: 'power3.inOut', drop: 'back.out(1.35)', y: 32, stagger: 0.12 };
    gsap.defaults({ duration: T.base, ease: T.out });
    M.T = T; M.HAS = HAS;

    var world = $('.world'), hdrProg = $('.hdr__prog-p');

    // سرعة السكرول بتزوّد سرعة الحاجات اللي بتلف شوية
    var boost = { v: 1, target: 1, tweens: [] };
    function tickBoost() {
      boost.target += (1 - boost.target) * 0.05;
      boost.v += (boost.target - boost.v) * 0.08;
      for (var i = 0; i < boost.tweens.length; i++) boost.tweens[i].timeScale(boost.v);
    }

    // الزائر بيلف بسرعة ومتواصل: الظهور بيقصر عشان يخلص قدام عينه. على مهله: هادي زي ما هو (متوسط السرعة في آخر تلت ثانية)
    var spd = 0, spY = window.scrollY || 0, spT = 0;
    gsap.ticker.add(function (t) { var y = window.scrollY || 0, dt = t - spT; spT = t; if (dt > 0 && dt < 0.25) spd += (Math.abs(y - spY) / dt - spd) * (1 - Math.exp(-dt / 0.33)); spY = y; });
    var pace = M.pace = function () { return spd > 800 ? 0.5 : spd > 330 ? 0.72 : 1; };

    // نقطة المنيو: في الرئيسية بتتزحلق للقسم اللي انت فيه، وفي الصفحات الداخلية واقفة تحت اسم الصفحة
    var navDot = $('.hdr__dot'), navLinks = $$('.hdr__nav > a'), navCur = null;
    if (navDot) gsap.set(navDot, { rotation: 45, scale: 0, autoAlpha: 0 });
    function setNav(id, force) {
      if (!navDot || (navCur === id && !force)) return; navCur = id;
      var a = null; navLinks.forEach(function (l) { var on = l.getAttribute('data-nav') === id; l.classList.toggle('is-on', on); if (on) a = l; });
      if (!a || !a.offsetWidth) { gsap.to(navDot, { scale: 0, autoAlpha: 0, duration: 0.3, overwrite: true }); return; }
      gsap.to(navDot, { x: a.offsetLeft + a.offsetWidth / 2, scale: 1, autoAlpha: 1, duration: force || reduceMQ.matches ? 0 : 0.7, ease: 'power3.out', overwrite: true });
    }
    M.setNav = setNav; M.navCur = function () { return navCur; };
    // عرض الشاشة اتغير فأماكن اللينكات اتحركت: النقطة بتتحط تحت اسمها تاني
    ScrollTrigger.addEventListener('refresh', function () { if (navCur) setNav(navCur, true); });

    /* ───────── تدوير التابلت أو تغيير عرض الشاشة: الزائر بيفضل في نفس القسم ونفس المكان جواه ─────────
       المقاس الجديد بيغيّر أطوال الأقسام، وعند حد الديسكتوب GSAP بيبني الحركة من الأول والصفحة كانت بترجع لأولها.
       فبنحفظ المكان كل ما السكرول يهدى، وبنرجّعه بعد كل حساب جديد لحد ما المقاس يستقر. */
    var spots = $$('main > section, .fin-track, .ftr'), spot = null, spotW = window.innerWidth, settling = false, spotT = 0, settleT = 0;
    function saveSpot() {
      if (settling || window.innerWidth !== spotW) return;
      var vh = window.innerHeight;
      for (var i = 0; i < spots.length; i++) {
        var b = spots[i].getBoundingClientRect();
        if (b.top > vh / 2 || b.bottom <= vh / 2) continue;
        if (b.height <= vh) spot = { el: spots[i], mid: b.top + b.height / 2 - vh / 2 };
        else if (b.top > 0) spot = { el: spots[i], top: b.top };
        else if (b.bottom < vh) spot = { el: spots[i], end: vh - b.bottom };
        else spot = { el: spots[i], r: -b.top / (b.height - vh) };
        return;
      }
    }
    function goSpot() {
      if (!spot) return;
      var vh = window.innerHeight, b = spot.el.getBoundingClientRect(), top = b.top + window.scrollY, y;
      if (spot.r !== undefined) y = b.height > vh ? top + spot.r * (b.height - vh) : top + (b.height - vh) / 2;
      else if (spot.top !== undefined) y = top - spot.top;
      else if (spot.end !== undefined) y = top + b.height - vh + spot.end;
      else y = b.height > vh ? top : top + b.height / 2 - vh / 2 - spot.mid;
      y = Math.max(0, Math.round(y));
      if (Math.abs(y - window.scrollY) < 2) return;
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
      ScrollTrigger.update();
      ScrollTrigger.getAll().forEach(function (t) { var tw = t.getTween && t.getTween(); if (tw) tw.progress(1); });   // من غير جري لحد المكان
    }
    window.addEventListener('scroll', function () { clearTimeout(spotT); spotT = setTimeout(saveSpot, 140); }, { passive: true });
    window.addEventListener('resize', function () {
      if (window.innerWidth === spotW) return;            // شريط العنوان في الموبايل بيغيّر الطول بس
      spotW = window.innerWidth; settling = true;
      clearTimeout(settleT); settleT = setTimeout(function () { goSpot(); settling = false; }, 500);
    });
    ScrollTrigger.addEventListener('refresh', function () { if (settling || window.innerWidth !== spotW) goSpot(); });
    ['wheel', 'touchmove'].forEach(function (ev) { window.addEventListener(ev, function () { if (settling) { settling = false; clearTimeout(settleT); } }, { passive: true }); });

    /* ───────── درب الطريقة: خط متموج بيترسم ونقطة ماشية عليه (الرئيسية ومن نحن) ───────── */
    var meth = $('.meth'), track = $('.meth__track'), route = $('.meth__route'), steps = $$('.meth__step');
    var R = { len: 0, at: [], v: 0 };
    function buildRoute() {
      if (!track || !route) return;
      meth.classList.add('is-route');
      var desk = deskMQ.matches, W = track.offsetWidth, H = track.offsetHeight, g = track.getBoundingClientRect().left, pts = [], d;
      if (desk) {
        route.style.cssText = 'left:0;top:0;width:' + W + 'px;height:160px';
        steps.forEach(function (s, i) { pts.push([s.offsetLeft + s.offsetWidth - 10, i % 2 ? 122 : 44]); });
        var a = [[W + g, 84]].concat(pts, [[-g, 84]]);
        d = 'M' + a[0][0] + ',' + a[0][1];
        for (var i = 1; i < a.length; i++) { var dx = (a[i - 1][0] - a[i][0]) * 0.5; d += ' C' + (a[i - 1][0] - dx) + ',' + a[i - 1][1] + ' ' + (a[i][0] + dx) + ',' + a[i][1] + ' ' + a[i][0] + ',' + a[i][1]; }
      } else {
        route.style.cssText = 'right:0;top:0;width:44px;height:' + H + 'px';
        steps.forEach(function (s, i) { pts.push([i % 2 ? 12 : 32, s.offsetTop + 14]); });
        var b = [[22, -16]].concat(pts, [[22, H + 8]]);
        d = 'M' + b[0][0] + ',' + b[0][1];
        for (var k = 1; k < b.length; k++) { var dy = (b[k][1] - b[k - 1][1]) * 0.5; d += ' C' + b[k - 1][0] + ',' + (b[k - 1][1] + dy) + ' ' + b[k][0] + ',' + (b[k][1] - dy) + ' ' + b[k][0] + ',' + b[k][1]; }
      }
      var rail = $('.meth__rail', route), draw = $('.meth__draw', route);
      draw.setAttribute('d', d);
      R.len = draw.getTotalLength(); draw.style.strokeDasharray = R.len;
      // مكان كل محطة على طول الخط: المحطة هي آخر نقطة في القوس بتاعها، فبنقيس طول الخط لحد القوس ده
      var segs = d.split(' C');
      R.at = pts.map(function (p, i) { rail.setAttribute('d', segs.slice(0, i + 2).join(' C')); return R.len ? rail.getTotalLength() / R.len : 0; });
      rail.setAttribute('d', d);
      var svgLeft = desk ? 0 : W - 44;
      steps.forEach(function (s, i) {
        var dot = $('.dot', s); dot.style.left = (svgLeft + pts[i][0] - s.offsetLeft - 8) + 'px'; dot.style.top = (pts[i][1] - s.offsetTop - 8) + 'px';
      });
      drawRoute(R.v);
    }
    function drawRoute(v) {
      if (!R.len) return; R.v = v;
      var draw = $('.meth__draw', route), run = $('.meth__runner', route), q = draw.getPointAtLength(R.len * v);
      draw.style.strokeDashoffset = R.len * (1 - v);
      run.setAttribute('transform', 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ') rotate(45) translate(-9 -9)');
      run.style.opacity = v > 0.002 && v < 0.998 ? 1 : 0;
      steps.forEach(function (s, i) { s.classList.toggle('is-on', v >= R.at[i] - 0.004 && v > 0.004); });
    }

    /* ───────── القرص (مَعالِم السنة): بيشتغل بأي عدد محطات ───────── */
    function makeDial(dial) {
      var wheel = $('.dial__wheel', dial), items = $$('.dial__wheel li', dial), labels = $$('.dial__wheel span', dial), step = 360 / items.length, cur = -1;
      var api = {
        el: dial, n: items.length, step: step,
        set: function (rot) {
          // transform مباشر على العجلة والأسامي: شغل الكارت بس، من غير إعادة رسم
          wheel.style.transform = 'rotate(' + rot.toFixed(2) + 'deg)';
          for (var i = 0; i < labels.length; i++) labels[i].style.transform = 'translate(-50%,-50%) rotate(' + (-i * step - rot).toFixed(2) + 'deg)';
          var k = ((Math.round(-rot / step) % api.n) + api.n) % api.n;
          if (cur !== k) { cur = k; items.forEach(function (li, i) { li.classList.toggle('is-on', i === k); }); }
        }
      };
      api.set(0); dial._dial = api; return api;
    }
    var dials = $$('.dial').map(makeDial);

    /* ───────── دخلة الصفحات الداخلية: العنوان بقناع سطري، والباقي يطلع على دفعات ───────── */
    function sceneIntro() {
      var els = $$('.scene [data-hero]'); if (!els.length) return;
      var art = $$('.scene [data-art]');
      if (reduceMQ.matches || window.scrollY > window.innerHeight * 0.7) { gsap.set(els, { autoAlpha: 1 }); return; }
      var tl = gsap.timeline(), k = 0;
      els.forEach(function (el) {
        if (el.getAttribute('data-hero') === 'lines' && HAS.Split) {
          SplitText.create(el, {
            type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true, aria: 'auto',
            onSplit: function (self) { gsap.set(el, { autoAlpha: 1 }); return gsap.fromTo(self.lines, { yPercent: 112 }, { yPercent: 0, duration: 1.15, stagger: 0.1, ease: 'power4.out', delay: 0.12 }); }
          });
        } else { tl.fromTo(el, { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8 }, 0.3 + k * 0.09); k++; }
      });
      if (art.length) tl.fromTo(art, { scale: 0.84, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.5, ease: 'power3.out', stagger: 0.1 }, 0);
    }
    intros.unshift(sceneIntro);

    /* ───────── الحركة حسب المقاس وتفضيل المستخدم ───────── */
    var mm = gsap.matchMedia();
    mm.add({ reduce: '(prefers-reduced-motion: reduce)', motion: '(prefers-reduced-motion: no-preference)', desk: '(min-width: 1024px)', fine: '(pointer: fine)', short: '(max-height: 579px)' }, function (ctx) {
      var c = ctx.conditions, cleanups = [];
      var env = { c: c, cleanups: cleanups, T: T, HAS: HAS, boost: boost, SCRUB: true, lenis: null, drawRoute: drawRoute };
      var runFeatures = function () { features.forEach(function (fn) { var r = fn(env); if (typeof r === 'function') cleanups.push(r); }); };
      var done = function () { cleanups.forEach(function (fn) { fn(); }); };

      // لون العالم حسب القسم، وحلقة التقدم، والكبسولة بتطلع من الطريق عند الفوتر
      $$('main [data-world]').forEach(function (sec) {
        ScrollTrigger.create({ trigger: sec, start: 'top 62%', end: 'bottom 62%', onToggle: function (s) { if (s.isActive) world.setAttribute('data-world', sec.getAttribute('data-world')); } });
      });
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { if (hdrProg) hdrProg.style.strokeDashoffset = (1 - s.progress).toFixed(4); boost.target = Math.max(boost.target, 1 + Math.min(1.6, Math.abs(s.getVelocity()) / 1400)); } });
      ScrollTrigger.create({ trigger: '.ftr', start: 'top 130px', onEnter: function () { root.classList.add('at-foot'); }, onLeaveBack: function () { root.classList.remove('at-foot'); } });
      cleanups.push(function () { root.classList.remove('at-foot'); if (!M.nav) setNav(null); });
      if (M.nav) {
        var place = function () { setNav(M.nav, true); };
        place(); ScrollTrigger.addEventListener('refresh', place);
        cleanups.push(function () { ScrollTrigger.removeEventListener('refresh', place); });
      }
      buildRoute();
      ScrollTrigger.addEventListener('refreshInit', buildRoute);
      cleanups.push(function () { ScrollTrigger.removeEventListener('refreshInit', buildRoute); });

      if (c.reduce) {
        M.paused = true;
        gsap.set($$(GUARDED), { autoAlpha: 1 });
        drawRoute(1);
        runFeatures();
        return done;
      }

      /* سكرول ناعم على الديسكتوب بس */
      if (c.desk && c.fine && typeof Lenis !== 'undefined') {
        lenis = new Lenis({ duration: 1.15, wheelMultiplier: 0.9, smoothWheel: true });
        lenis.on('scroll', ScrollTrigger.update);
        var raf = function (t) { lenis.raf(t * 1000); };
        gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0);
        cleanups.push(function () { gsap.ticker.remove(raf); lenis.destroy(); lenis = null; M.lenis = null; });
      }
      M.lenis = env.lenis = lenis;
      var SCRUB = env.SCRUB = lenis ? true : 0.4;      // مع Lenis مفيش تنعيم تاني فوقه
      gsap.ticker.add(tickBoost);
      cleanups.push(function () { gsap.ticker.remove(tickBoost); boost.tweens = []; });

      /* الظهور العام: عناوين بقناع سطري، والباقي يطلع من تحت على دفعات */
      $$('[data-anim]').forEach(function (el) {
        if (el.getAttribute('data-anim') !== 'lines') return;
        if (!HAS.Split) { gsap.fromTo(el, { y: T.y, autoAlpha: 0 }, { y: 0, autoAlpha: 1, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }); return; }
        SplitText.create(el, {
          type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true, aria: 'auto',
          onSplit: function (self) {
            gsap.set(el, { autoAlpha: 1 });
            if (el._shown) return;                         // ظهر قبل كده: تغيير المقاس مايخفيهوش ويطلّعه تاني
            return gsap.fromTo(self.lines, { yPercent: 112 }, { yPercent: 0, duration: T.slow, stagger: 0.14, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true, onEnter: function (st) { el._shown = true; if (st.animation) st.animation.timeScale(1 / pace()); } } });
          }
        });
      });
      var rest = $$('[data-anim]').filter(function (el) { return el.getAttribute('data-anim') !== 'lines'; });
      var seen = rest.filter(function (el) { return el._shown; });
      if (seen.length) gsap.set(seen, { y: 0, autoAlpha: 1 });
      var revealBatch = ScrollTrigger.batch(rest.filter(function (el) { return !el._shown; }), {
        start: 'top 92%', once: true,
        onEnter: function (b) {
          // نطّة لآخر الصفحة: اللي عدّى فوق الشاشة يبان على طول، عشان اللي قدامك مايستناش دوره ورا طابور طويل
          var past = [], now = [];
          b.forEach(function (el) { el._shown = true; (el.getBoundingClientRect().bottom < 0 ? past : now).push(el); });
          if (past.length) gsap.set(past, { y: 0, autoAlpha: 1 });
          if (now.length) gsap.fromTo(now, { y: c.desk ? T.y : 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: T.base * pace(), stagger: T.stagger * pace(), overwrite: true });
        }
      });
      // الكيبورد: العنصر اللي لسه مخفي بيخرج من ترتيب الـTab، فأول ضغطة Tab بتكشف كل اللي لسه ماظهرش
      var onFirstTab = function (e) {
        if (e.key !== 'Tab') return;
        document.removeEventListener('keydown', onFirstTab, true);
        (revealBatch || []).forEach(function (t) { t.kill(); });
        var late = rest.filter(function (el) { return !el._shown; });
        late.forEach(function (el) { el._shown = true; });
        if (late.length) gsap.set(late, { y: 0, autoAlpha: 1 });
      };
      document.addEventListener('keydown', onFirstTab, true);
      cleanups.push(function () { document.removeEventListener('keydown', onFirstTab, true); });

      /* الخلفية: الأرضية والباترن ثابتين (خطوط رفيعة بتتحرك كسور بكسل = رعشة)، والعلامات المغبّشة الكبيرة بس اللي بتتزاح بهدوء */
      $$('.world__marks i').forEach(function (m) {
        var dp = +m.getAttribute('data-depth') || 1;
        gsap.to(m, { y: function () { return -window.innerHeight * 1.5 * dp; }, ease: 'none', force3D: true, scrollTrigger: { start: 0, end: 'max', scrub: lenis ? true : 0.8, invalidateOnRefresh: true } });
      });
      $$('[data-par]').forEach(function (el) {
        var v = +el.getAttribute('data-par');
        gsap.fromTo(el, { yPercent: -v }, { yPercent: v, ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: SCRUB } });
      });

      /* كلام بيتلوّن كلمة كلمة، وحلقات بتلف */
      $$('[data-words]').forEach(function (big) {
        if (!HAS.Split) return;
        SplitText.create(big, {
          type: 'words', autoSplit: true, aria: 'auto',
          onSplit: function (self) {
            return gsap.fromTo(self.words, { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: big, start: 'top 84%', end: 'bottom 52%', scrub: SCRUB } });
          }
        });
      });
      $$('.ring svg').forEach(function (svg, i) {
        boost.tweens.push(gsap.to(svg, { rotation: i % 2 ? -360 : 360, duration: 30 + i * 8, ease: 'none', repeat: -1, transformOrigin: '50% 50%' }));
      });
      $$('.who__dot').forEach(function (d) {
        gsap.fromTo(d, { rotation: 45 }, { rotation: 225, ease: 'none', scrollTrigger: { trigger: d.closest('section'), start: 'top bottom', end: 'bottom top', scrub: SCRUB } });
      });

      /* الطريقة */
      if (track) {
        var prox = { v: 0 };
        gsap.fromTo(prox, { v: 0 }, {
          v: 1, ease: 'none', onUpdate: function () { drawRoute(prox.v); },
          scrollTrigger: { trigger: track, start: c.desk ? 'top 80%' : 'top 74%', end: c.desk ? 'top 26%' : 'bottom 58%', scrub: lenis ? true : 0.5 }
        });
      }

      /* القرص بيلف مع السكرول (القرص اللي عليه data-dial="sync" بتحركه صفحته) */
      dials.forEach(function (d) {
        if (d.el.getAttribute('data-dial') === 'sync') return;
        var dp = { r: 0 };
        gsap.fromTo(dp, { r: d.step }, { r: -d.step * (d.n - 2), ease: 'none', onUpdate: function () { d.set(dp.r); }, scrollTrigger: { trigger: d.el, start: 'top 92%', end: 'bottom 8%', scrub: lenis ? true : 0.5 } });
      });

      /* الفوتر: كل الكلام ثابت وباين. نقط «شريكك التسويقي» بس اللي بتتحرك: اللي تحت الحرف (الياء) بتطلع من تحت، واللي فوقه (الشين والتاء والقاف) بتنزل من فوق */
      var fdots = $$('.ftr .h1svg__dot');
      if (fdots.length) {
        var drop = gsap.timeline({ paused: true });
        fdots.forEach(function (d, i) {
          var at = /^M[\d.]+ ([\d.]+)/.exec(d.getAttribute('d')), low = at && +at[1] > 1040; d.dataset.done = '1';
          drop.fromTo(d, { y: low ? 560 : -760, rotation: low ? 45 : -45, transformOrigin: '50% 50%' }, { y: 0, rotation: 0, duration: 1.15, ease: low ? 'back.out(1.7)' : 'bounce.out' }, i * 0.11)
            .fromTo(d, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.22, ease: 'none' }, i * 0.11);
        });
        ScrollTrigger.create({ trigger: '.ftr__slogan', start: 'top 88%', onEnter: function () { drop.timeScale(1).play(); }, onLeaveBack: function () { drop.timeScale(2.2).reverse(); } });
      }

      /* الديسكتوب: كيرسر نقطة وزر مغناطيس */
      if (c.desk && c.fine) {
        var cur = $('.cur'), shown = false;
        gsap.set(cur, { rotation: 45 });
        var cx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
        var move = function (e) { if (!shown) { shown = true; gsap.set(cur, { x: e.clientX, y: e.clientY }); gsap.to(cur, { opacity: 1, duration: 0.3 }); } cx(e.clientX); cy(e.clientY); };
        var over = function (e) { var hit = e.target.closest && e.target.closest('a,button,label'); gsap.to(cur, { scale: hit ? 2.4 : 1, opacity: hit ? 0.55 : 1, duration: 0.35, overwrite: 'auto' }); };
        window.addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerover', over, { passive: true });
        cleanups.push(function () { window.removeEventListener('pointermove', move); document.removeEventListener('pointerover', over); });
        $$('[data-magnet]').forEach(function (el) {
          var mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' }), my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
          var mv = function (e) { var r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.35); my((e.clientY - r.top - r.height / 2) * 0.35); };
          var out = function () { mx(0); my(0); };
          el.addEventListener('pointermove', mv); el.addEventListener('pointerleave', out);
          cleanups.push(function () { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerleave', out); });
        });
      }

      runFeatures();
      return done;
    });

    /* ───────── التشغيل: الستارة بتنبض أقل وقت ليها، وبتفتح على أول نبضة بعد ما الصفحة تقول جاهزة ───────── */
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, Math.max(0, ms)); }); };
    var useLd = canMove();
    var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    var introRan = false;
    function runIntros() {
      if (introRan) return; introRan = true; M.introDone = true;
      if (!reduceMQ.matches) setTimeout(function () { root.classList.add('hdr-lit'); }, 700);   // لمعة الهيدر: مرة واحدة بعد ما الصفحة تستقر
      intros.forEach(function (fn) { try { fn(); } catch (err) { if (window.console) console.error(err); } });
      // شبكة نجاة: مفيش عنصر قدام العين يفضل مخفي. اللي لسه تحت الشاشة بنسيبه لدوره:
      // لو اتكشف بدري بيبان عند الحافة ويختفي ويطلع تاني، والعين بتشوفها رعشة
      var net = function () {
        var vh = window.innerHeight;
        $$(GUARDED).forEach(function (el) {
          if (el.closest('.ftr') && !el.dataset.done && !reduceMQ.matches) return;   // نقط الفوتر بتستنى دخوله
          if (el.getBoundingClientRect().top > vh * 0.85) return;
          if (getComputedStyle(el).visibility === 'hidden') gsap.set(el, { autoAlpha: 1, clearProps: 'transform' });
        });
      }, netT = 0;
      setTimeout(function () {
        net();
        window.addEventListener('scroll', function () { clearTimeout(netT); netT = setTimeout(net, 2600); }, { passive: true });
      }, 4000);
    }
    Promise.race([fontsReady, wait(500)]).then(function () {
      ScrollTrigger.refresh();
      // صفحة مفتوحة على قسم معيّن: نرجّع القسم لمكانه بعد ما الخطوط غيّرت الأطوال
      if (location.hash.length > 1) {   // من غير شرط السكرول: لو المتصفح ماعرفش ينزل لوحده لازم إحنا اللي ننزّله
        var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (t) { if (lenis) lenis.scrollTo(t, { immediate: true, force: true }); else t.scrollIntoView(); }
      }
      if (!useLd) { setTimeout(runIntros, 30); return; }
      LD.when(runIntros);
      // أول صورة قدام العين تكون جاهزة قبل ما الصفحة تتفتح، وبحد أقصى ثانية ونص. النقطة بتكمّل نبض لحد هنا
      var img = $('main img[fetchpriority="high"]');
      Promise.race([Promise.all([fontsReady, img && img.decode ? img.decode().catch(function () {}) : 0]), wait(1500)]).then(LD.ready);
    });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }
  // التشغيل تقيل (بيقيس الصفحة كلها)، فبيستنى لحد ما الستارة تترسم على الشاشة الأول
  function start() {
    var ran = false, go = function () { if (!ran) { ran = true; boot(); } };
    if (!canMove() || root.classList.contains('ld-none')) return go();
    // لازم الدخلة تكون مشيت على كارت الشاشة قبل الشغل التقيل، وإلا أول ثانية بتبقى شاشة واقفة
    var n = 0, on = function () { requestAnimationFrame(function () { if (n || root.classList.contains('ld-on')) n++; if (n > 3) setTimeout(go, 30); else if (!ran) on(); }); };
    on(); setTimeout(go, 2200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  /* ───────── نبض النقط على الموبايل: كل نقطة برتقالي قدام العين بتنبض بهدوء، ومش كلهم مع بعض ───────── */
  M.feature(function (env) {
    if (env.c.desk || env.c.reduce || !window.IntersectionObserver) return;
    var els = $$('.dot,.pt,.btn__dot,.hdr__dot,.next__a i,.wb__pt i,.mt__knot,.wc__go,.cf-q__go,.hw__nav .is-on,.tr-std__knot,.lg-doc b').filter(function (e) { return !e.closest('.ld,dialog'); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var t = e.target, m = e.isIntersecting && getComputedStyle(t).transform.match(/matrix\(([^)]+)\)/), v = m ? m[1].split(',') : [0, 0, 0, 0, 0, 0];
      // اللي مكانه بـtranslate مابينبضش بالحجم: كان هيتنقل
      t.classList.toggle('is-pulse', e.isIntersecting && Math.abs(v[4]) + Math.abs(v[5]) < 1); }); }, { rootMargin: '0px 0px -4% 0px' });
    els.forEach(function (e, i) { e.style.setProperty('--pd', (i % 5) * 0.42 + 's'); io.observe(e); });
    return function () { io.disconnect(); els.forEach(function (e) { e.classList.remove('is-pulse'); e.style.removeProperty('--pd'); }); };
  });
})();
