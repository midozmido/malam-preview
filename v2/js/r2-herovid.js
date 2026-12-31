/* مَعْلَم — الهيرو (الجولة 3). الإطار مبلور في الأول، والسكرول بيكبّره ويصفّيه (50% ← 100%)، وعند 100% الفيلم بيشتغل لوحده بسرعته العادية.
   رجع لورا: الفيلم بيقف ويرجع لأول صورة. خرج برا الشاشة: بيقف مكانه. خلص: آخر صورة بتفضل والكلمة بتترص بالنقط.
   كلام الفيلم (SAY) تايم لاين بيمشي مع video.currentTime نفسه، فبيرجع ويقف معاه.
   لو الزائر مانزلش خلال ثانيتين من فتحة الستارة «السواق» بيعمل ده كله لوحده (تكبير ← فيلم ← زراير ← نزول على «وش محيّرك»)، وأي لمسة من الزائر بتوقفه للآخر.
   مفيش pin من GSAP: المسرح لازق بالـCSS، فالخروج منه مالوش أي نطّة. الحركة transform و opacity بس. */
(function () {
  'use strict';
  var M = window.MALAM; if (!M || !M.feature) return;
  var $ = M.$, $$ = M.$$, hero = $('.hv'); if (!hero) return;
  var video = $('.hv__video', hero), frame = $('.hv__frame', hero), inn = $('.hv__in', hero), hint = $('.hv__hint', hero), rim = $('.hv__rim', hero), cta = $('.hv__cta', hero), orbs = $('.hv__orbs-z', hero), back = [$('.hv__paper', hero), $('.hv__orbs', hero)], groups = $$('.hv__word g', hero), blur = $('.hv__blur', hero), talk = $('.hv__talk', hero);
  var tall = window.matchMedia('(max-aspect-ratio: 1/1)');
  var GROW = 0.95, WORD_AT = 20.2;                       // التكبير = 95% من طول الشاشة سكرول · الكلمة بتبدأ عند الثانية دي من الفيلم

  // p = نسبة التكبير، on = الهيرو قدام العين، seen = الستارة اتفتحت
  var S = { p: 0, on: false, seen: false, src: '', ready: false, playing: false, blocked: false, word: null, cue: null, say: null, live: false };
  M.heroFilm = S;                                         // للفحص بس

  /* ───────── التحميل: بعد فتحة الصفحة، ولما الهيرو يبقى قريب بس ───────── */
  var tries = 0, near = false;
  function load() {
    var want = video.getAttribute(tall.matches ? 'data-sm' : 'data-lg');
    if (!S.live || !S.seen || !near || S.src === want) return;
    S.src = want; S.ready = false; S.playing = false; hero.classList.remove('is-live');
    video.preload = 'auto'; video.src = want; video.load();
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { near = es[es.length - 1].isIntersecting; load(); }, { rootMargin: '60% 0px' }).observe($('.hv__stage', hero)); else near = true;
  video.addEventListener('canplay', function () { S.ready = true; check(); });
  video.addEventListener('error', function () {
    if (!S.src) return; S.ready = false; S.playing = false;
    if (tries++ < 1) { S.src = ''; setTimeout(load, 1500); return; }
    S.blocked = true; check();
  });

  /* ───────── التشغيل ───────── */
  function show() { if (S.playing && video.currentTime > 0) hero.classList.add('is-live'); }
  function word(on) {
    if (!S.word) return;
    if (on) S.word.timeScale(1).play(); else if (S.word.progress() > 0) { hero.classList.remove('is-end'); S.word.timeScale(4).reverse(); }
  }
  function cue(on) { if (S.cue) { if (on) S.cue.timeScale(1).play(); else S.cue.timeScale(3).reverse(); } }
  function still(on) {                                    // المتصفح منع التشغيل (توفير الطاقة): صورة الختام والكلمة بدل ما يفضل واقف على أول صورة
    hero.classList.toggle('is-still', on); word(on); cue(on); if (S.say) S.say.time(on ? 99 : 0);
  }
  function play() {
    S.playing = true;
    var pr = video.play();
    if (pr && pr.catch) pr.catch(function (e) { S.playing = false; if (e && e.name === 'NotAllowedError' && S.p > 0.99) { S.blocked = true; still(true); auto.land(); } });
  }
  var resetT = 0;
  function reset() {                                      // رجع تحت 100%: الفيلم بيدوب في أول صورة، وبعدها يرجع لأوله من غير ما حد يشوف
    S.playing = false; video.pause(); hero.classList.remove('is-live', 'is-end'); word(false); cue(false); if (S.blocked) hero.classList.remove('is-still');
    clearTimeout(resetT); resetT = setTimeout(function () { if (!S.playing && S.p < 0.99) { try { video.currentTime = 0; } catch (e) {} } }, 420);
  }
  function check() {
    if (!S.live || !S.seen) return;
    if (S.p <= 0.995 && hero.classList.contains('is-full') && (ScrollTrigger.isRefreshing || window.scrollY >= hero.getBoundingClientRect().top + window.scrollY + window.innerHeight * GROW - 4)) return;   // إعادة القياس بترجّع النسبة لصفر لحظة، والزائر لسه عند الختام: الصورة تفضل زي ما هي
    var full = S.p > 0.995; hero.classList.toggle('is-full', full);
    if (!full) { if (S.p < 0.985 && (video.currentTime > 0 || S.playing || S.blocked)) reset(); return; }
    if (S.blocked) { still(true); free(); auto.land(); return; }
    if (!S.on || document.hidden) { if (S.playing) { S.playing = false; video.pause(); } return; }
    if (S.ready && !S.playing && !video.ended) { clearTimeout(resetT); play(); }
  }
  function say() { if (S.say && (S.playing || video.ended) && Math.abs(S.say.time() - video.currentTime) > 0.004) S.say.time(video.currentTime); }
  video.addEventListener('seeked', function () { if (S.say && !S.blocked) S.say.time(video.currentTime); });
  video.addEventListener('timeupdate', function () { show(); if (S.playing && video.currentTime >= WORD_AT) word(true); });
  video.addEventListener('ended', function () { S.playing = false; word(true); cue(true); free(); auto.land(); });
  // لو التشغيل اتمنع: أول لمسة بتجرّب تاني
  hero.addEventListener('touchend', function () { if (!S.blocked || !S.ready) return; var pr = video.play(); if (pr && pr.then) pr.then(function () { S.blocked = false; S.playing = true; still(false); if (S.p < 0.99) reset(); }).catch(function () {}); }, { passive: true });
  document.addEventListener('visibilitychange', check);

  /* ───────── السواق: بيمشّي السكرول نفسه، فالحالة كلها لسه جاية من مكان واحد ───────── */
  /* N3: الفيلم خلص = مسافة الفيلم الميتة بتتشال من الصفحة في لحظة وقوف، والصورة ثابتة مكانها. فأول سكرول بعدها بينزّل على طول */
  var loose = 0;
  function free() {
    if (hero.classList.contains('is-free') || !S.live) return; clearTimeout(loose); var y0 = window.scrollY;
    loose = setTimeout(function () {
      if (Math.abs(window.scrollY - y0) > 1) { free(); return; }
      var st = $('.hv__stage', hero).offsetHeight, top = hero.getBoundingClientRect().top + y0, h0 = hero.offsetHeight, y = y0; hero.classList.add('is-free');
      var h1 = hero.offsetHeight, end = top + h1 - st; if (y0 > top + h0 - st) y = y0 - (h0 - h1); else if (y0 > end) y = end;
      if (y !== y0) { if (M.lenis) M.lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); }
      ScrollTrigger.refresh();
    }, 90);
  }

  var auto = (function () {
    var on = false, used = false, landed = false, tw = null, wait = null, y = { v: 0, p: 0 }, KEYS = ['wheel', 'touchmove', 'mousedown', 'keydown'];
    var put = function () { if (Math.abs(window.scrollY - y.p) > 60) { off(); return; } y.p = y.v; if (M.lenis) M.lenis.scrollTo(y.v, { immediate: true, force: true }); else window.scrollTo(0, y.v); };
    function off() { if (!on) return; on = false; if (tw) tw.kill(); if (wait) wait.kill(); tw = wait = null; KEYS.forEach(function (k) { window.removeEventListener(k, off, true); }); window.removeEventListener('touchstart', hold, true); window.removeEventListener('touchend', free, true); S.auto = ''; }
    function arm() { if (on) return; on = true; KEYS.forEach(function (k) { window.addEventListener(k, off, { capture: true, passive: true }); }); window.addEventListener('touchstart', hold, { capture: true, passive: true }); window.addEventListener('touchend', free, { capture: true, passive: true }); }
    function hold() { if (tw) tw.pause(); if (wait) wait.pause(); }     // صباع على الشاشة: استنى، ولو اتحرك يبقى سكرول وبنسيبه
    function free() { if (tw) tw.resume(); if (wait) wait.resume(); }
    function go(to, dur, ease, done) { y.v = y.p = window.scrollY; tw = gsap.to(y, { v: to, duration: dur, ease: ease, onUpdate: put, onComplete: function () { tw = null; if (done) done(); } }); }
    return {
      start: function (sec) {                              // sec = الباقي من الثانيتين
        var nav = null; try { nav = performance.getEntriesByType('navigation')[0]; } catch (e) {}
        if (used || !S.live || M.reduce.matches || window.scrollY > 4 || location.hash || (nav && nav.type === 'back_forward')) return;
        used = true; arm(); S.auto = 'grow';
        wait = gsap.delayedCall(sec === undefined ? 2 : sec, function () { go(Math.ceil(hero.getBoundingClientRect().top + window.scrollY + window.innerHeight * GROW) + 2, 4.4, 'sine.inOut', function () {
          S.auto = 'film'; wait = gsap.delayedCall(12, function () { if (!S.playing && !video.ended) { cue(true); off(); } });   // النت بطيء جدا: بنسيبله الزراير
        }); });
      },
      /* N19: الفيلم خلص = القسم اللي بعده يطلع بهدوء مرة واحدة، ويقف والعنوان والكروت والشخصية قدام الزائر. أي عجلة أو لمسة أو مفتاح بيوقفها على طول */
      land: function () {
        if (landed || !S.live || M.reduce.matches) return; landed = true; arm(); S.auto = 'land'; if (wait) wait.kill();
        wait = gsap.delayedCall(S.blocked ? 3.4 : 0.9, function () {
          var t = document.getElementById('confusion'), hd = t && $('.cf__head', t), ls = t && $('.cf__list', t); if (!hd || !ls || document.hidden || S.p < 0.99) { off(); return; }
          var Y = window.scrollY, H = window.innerHeight, top = t.getBoundingClientRect().top + Y, bar = document.querySelector('.hdr'), from = hero.getBoundingClientRect().bottom + Y - $('.hv__stage', hero).offsetHeight;
          if (Y > from + 60) { off(); return; }            // الزائر نزل بنفسه خلاص
          var hi = hd.getBoundingClientRect().top + Y - (bar ? bar.offsetHeight + 16 : 80) - 28, need = ls.getBoundingClientRect().bottom + Y - H + 24;   // أقصى نزول والعنوان لسه تحت الهيدر · أقل نزول وآخر كارت باين كله
          var end = Math.round(Math.min(hi, Math.max(top, need)));
          // المسرح لازق والصورة واقفة لحد شاشة واحدة قبل القسم: بننقل المسافة الميتة دي من غير ما حاجة تتحرك، والطلوع يبدأ على طول
          y.v = Math.max(Y, from); y.p = Y; put();
          go(end, 2.2, 'sine.inOut', off);
        });
      },
      off: off
    };
  })();

  /* ───────── الدخلة مع فتحة الستارة ───────── */
  M.onIntro(function () {
    S.seen = true; hero.classList.add('is-in'); var tip = $('[data-hero]', hero);
    // الستارة فتحت قبل ما الصفحة تجهز (جهاز بطيء): الإطار باين أصلا، فمانخفيهوش ونرجّعه تاني قدام العين
    var late = !!(window.MLD && window.MLD.late);
    if (late || M.reduce.matches || window.scrollY > 10) { gsap.set([tip, orbs, inn], { autoAlpha: 1 }); load(); check(); auto.start(); return; }
    gsap.timeline({ onComplete: function () { load(); auto.start(0.6); } })
      .fromTo(inn, { y: 54, scale: 0.9, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 1.5, ease: M.T ? M.T.out : 'power3.out' }, 0)
      .fromTo(back[1], { autoAlpha: 0, scale: 0.86 }, { autoAlpha: 1, scale: 1, duration: 2, ease: 'power2.out' }, 0.1)
      .fromTo(tip, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9 }, 0.8);
  });

  M.feature(function (env) {
    if (env.c.reduce) return;
    S.live = true;
    /* الكلمة بالنقط: من اليمين للشمال */
    S.word = gsap.timeline({ paused: true, onComplete: function () { if (S.p > 0.99) hero.classList.add('is-end'); } })
      .fromTo(groups, { opacity: 0, y: 24, scale: 0.5, transformOrigin: '50% 50%' }, { opacity: 1, y: 0, scale: 1, duration: 0.95, ease: 'power3.out', stagger: 0.085 }, 0);
    /* كلام الفيلم: [الجملة، تدخل عند، من فين]. الأرقام ثواني من الفيلم نفسه */
    var SAY = { him: [0.35, 1.4, 2.45, 3.8], calm: [5.3, 7.75], all: [8.3, 8.75, 0.52, 12.85], walk: [14.55, 15.05, 17.3], end: [18.3, 18.75] };
    var box = function (k) { return $('.hv__say--' + k, talk); }, rows = function (k) { return $$('.hv__say--' + k + ' p', talk); };
    var t = S.say = gsap.timeline({ paused: true, defaults: { ease: 'power3.out', duration: 0.6 } });
    var open = function (k, at) { t.fromTo(box(k), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'none' }, at); }, shut = function (k, at) { t.to(box(k), { autoAlpha: 0, y: -14, duration: 0.32, ease: 'power1.in' }, at); };
    var line = function (el, at, x) { t.fromTo(el, { opacity: 0, x: x || 0, y: x ? 10 : 26, scale: x ? 0.9 : 1 }, { opacity: 1, x: 0, y: 0, scale: 1 }, at); };
    var him = rows('him'); open('him', SAY.him[0]); him.forEach(function (p, i) { line(p, SAY.him[i], env.c.desk ? -46 : 20); if (i) t.to(him[i - 1], { opacity: 0.5, duration: 0.4 }, SAY.him[i]); }); shut('him', SAY.him[3]);
    open('calm', SAY.calm[0]); line(rows('calm'), SAY.calm[0]); shut('calm', SAY.calm[1]);
    open('all', SAY.all[0]); line(rows('all'), SAY.all[0]); $$('.hv__say--all li', talk).forEach(function (li, i) { t.fromTo(li, { opacity: 0.16 }, { opacity: 1, duration: 0.3, ease: 'none' }, SAY.all[1] + i * SAY.all[2]).fromTo(li.firstChild, { scale: 0.5 }, { scale: 1, duration: 0.55, ease: 'back.out(2.2)' }, '<'); }); shut('all', SAY.all[3]);
    ['walk', 'end'].forEach(function (k) { open(k, SAY[k][0]); rows(k).forEach(function (p, i) { line(p, SAY[k][i]); }); }); shut('walk', SAY.walk[2]);
    gsap.ticker.add(say);
    /* التنويه: بيختفي مع أول سكرول، ومكانه بعد الختام الزرارين */
    var tip = { a: 1, b: 0 }, put = function () { var v = tip.a; hint.style.opacity = v.toFixed(3); hint.style.visibility = v > 0.002 ? 'visible' : 'hidden'; cta.style.opacity = tip.b.toFixed(3); cta.style.visibility = tip.b > 0.002 ? 'visible' : 'hidden'; };
    S.cue = gsap.timeline({ paused: true, onUpdate: put }).fromTo(tip, { b: 0 }, { b: 1, duration: 0.9, ease: 'sine.inOut' }, 0.5);

    var from = function () { return parseFloat(getComputedStyle(hero).getPropertyValue('--from')) || 0.5; };
    var tl = gsap.timeline({
      defaults: { ease: 'none' }, onUpdate: function () { put(); check(); },
      scrollTrigger: { trigger: hero, start: 'top top', end: function () { return '+=' + Math.round(window.innerHeight * GROW); }, scrub: env.SCRUB === true ? true : 0.6, invalidateOnRefresh: true, onRefresh: function () { put(); check(); } }
    });
    tl.fromTo(S, { p: 0 }, { p: 1, duration: 1 }, 0)
      .fromTo(frame, { scale: from }, { scale: 1, duration: 1, ease: 'sine.inOut' }, 0)
      .fromTo(blur, { opacity: 1 }, { opacity: 0, duration: 0.62 }, 0.2)
      .fromTo(orbs, { scale: 1, opacity: 1 }, { scale: 2.1, opacity: 0, duration: 0.9, ease: 'power1.in' }, 0)
      .fromTo(rim, { opacity: 1 }, { opacity: 0, duration: 0.3 }, 0.7)
      .fromTo(tip, { a: 1 }, { a: 0, duration: 0.16 }, 0.02)
      .fromTo(back, { visibility: 'inherit' }, { visibility: 'hidden', duration: 0.001 }, 0.999);
    // قدام العين = أكتر من نص المسرح لسه باين (بعد ما التثبيت يفك وهو طالع)
    var st = ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom 45%', onToggle: function (s) { S.on = s.isActive; check(); }, onRefresh: function (s) { S.on = s.isActive; check(); } });
    S.on = st.isActive; load(); if (S.seen) auto.start();
    var swap = function () { reset(); load(); };
    if (tall.addEventListener) tall.addEventListener('change', swap);
    return function () {
      auto.off(); S.live = false; video.pause(); S.playing = false; hero.classList.remove('is-live', 'is-end', 'is-full', 'is-still');
      if (S.word) S.word.kill(); if (S.cue) S.cue.kill(); if (S.say) S.say.revert(); gsap.ticker.remove(say); S.word = S.cue = S.say = null; gsap.set(groups, { clearProps: 'all' }); hint.style.opacity = hint.style.visibility = cta.style.opacity = cta.style.visibility = '';
      if (tall.removeEventListener) tall.removeEventListener('change', swap);
    };
  });
})();
