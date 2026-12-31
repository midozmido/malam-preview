/* مَعْلَم — «وش اللي محيّرك اليوم؟» (الجولة 3): طلوع الكوكب فوق الهيرو، والست صفوف، والكارت الواحد.
   الاختيار: نقطة بتطير من الصف للكارت، والكارت بيتبني من فوق لتحت. جملة تانية = اللي مفتوح بيطلع لفوق والجديد بيتبني مكانه. الضغط برا أو Esc أو الإكس = قفل.
   من غير حركة: الملف مابيعملش حاجة، والأجوبة كلها ظاهرة تحت صفوفها من css/r2-confusion.css */
(function () {
  'use strict';
  var M = window.MALAM, sec = document.querySelector('.cf'); if (!M || !M.feature || !sec) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || sec).querySelectorAll(s)); };
  var HX = window.HX || { start: function () {}, set: function () {}, light: function () {}, pulse: function () {}, reset: function () {} };
  var rows = $$('.cf-q'), btns = $$('.cf-q__b'), card = $('.cf-card'), clip = $('.cf-card__clip'), inn = $('.cf-card__in'), num = $('.cf-card__n'), ttl = $('.cf-card__t'), ans = $('.cf-card__a'), nav = $('.cf-card__nav'),
    ob = $('.cf-card__ob'), pic = $('img', ob), scan = $('.cf-card__scan'), sh = $('.cf-card__sh'), sheen = $('.cf-card__sheen'), x = $('.cf-card__x'), spark = $('.cf__spark'), body = $('.cf__body'), sun = $('.cf__sun');
  var src = function (i) { return 'img/r2/svc-' + rows[i].getAttribute('data-svc') + '-closed-sm.webp'; };

  /* N6: كل حيرة ليها صورتها الجاهزة من الأول. صورة واحدة بتتبدّل كانت بتسيب صورة الكارت اللي قبله لحد ما الجديدة تحمّل */
  var pics = rows.map(function (r, i) { var m = i ? pic.cloneNode() : pic; m.src = src(i); m.decoding = 'async'; m.style.display = 'none'; if (i) ob.appendChild(m); return m; });
  // محتوى الكارت من نفس كلام الصف، واللينك بيبقى زرار
  function fill(i) {
    var a = $('.cf-a', rows[i]).cloneNode(true), q = $('.cf-a__ask', a), gap = document.createElement('i');
    num.textContent = '0' + (i + 1); ttl.textContent = q.textContent; q.remove();
    gap.className = 'cf-card__gap'; a.insertBefore(gap, $('.cf-a__go', a));
    ans.textContent = ''; while (a.firstChild) ans.appendChild(a.firstChild);
    [].forEach.call(nav.children, function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
  }

  M.feature(function (env) {
    if (env.c.reduce) { btns.forEach(function (b) { b.disabled = true; }); return; }
    var c = env.c, offs = [], cur = -1, want = -1, tl = null, busy = false, shown = -1;
    var on = function (el, ev, fn, o) { el.addEventListener(ev, fn, o); offs.push(function () { el.removeEventListener(ev, fn, o); }); };
    btns.forEach(function (b) { b.disabled = false; });

    // أرقام الست جمل جوه الكارت على الموبايل (الكارت هناك بيغطي الليستة)
    if (!nav.firstChild) rows.forEach(function (r, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = '0' + (i + 1); b.setAttribute('aria-label', $('.cf-q__t', r).textContent); nav.appendChild(b); });

    // طول الكارت ثابت على أطول جواب، فمابيكبرش ويصغرش من جملة لجملة
    var size = function () {
      var keep = shown > -1 ? shown : 0, max = 0; card.style.setProperty('--ch', '0px');
      rows.forEach(function (r, i) { fill(i); max = Math.max(max, inn.scrollHeight); }); fill(keep);
      card.style.setProperty('--ch', Math.ceil(max) + 'px');
    };
    size(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
    on(window, 'resize', size);

    /* ───────── صاحب العلم (ديسكتوب من غير علم: العمود كان بيستخبى ورا الكروت) ───────── */
    var HOME = c.desk ? 'compass-ask-nf' : 'reach', SHOW = ['point-down', 'point-down'];
    HX.start('conf', HOME); HX.light('conf', 0.3);
    var act = function (i) { HX.set('conf', i < 0 ? HOME : c.desk ? (i < 3 ? 'nf-present' : 'compass-ask-nf') : SHOW[i % 2]); HX.light('conf', i < 0 ? 0.45 : 0.85); if (i > -1) HX.pulse('conf'); };

    /* ───────── الكارت ───────── */
    var mark = function (i) {
      sec.classList.toggle('is-open', i > -1);
      rows.forEach(function (r, k) { r.classList.toggle('is-sel', k === i); btns[k].setAttribute('aria-expanded', k === i ? 'true' : 'false'); });
    };
    var build = function (i) {
      cur = shown = i; busy = false; sec.classList.toggle('is-flip', i > 2); fill(i);   // اختيار من اليمين = الكارت شمال، والعكس. وهو في النص بيشاور عليه
      pics.forEach(function (m, k) { m.style.display = k === i ? '' : 'none'; });
      var bits = [num, ttl].concat($$('.cf-a__p,.btn,.more', ans), c.desk ? [] : [nav]);
      if (tl) tl.kill();
      gsap.set([card, clip, inn, ob, sh, x, spark, scan, sheen].concat(bits), { clearProps: 'transform,opacity,visibility' });
      var b = body.getBoundingClientRect(), r = btns[i].getBoundingClientRect(), k = card.getBoundingClientRect(), h = card.offsetHeight;
      var x0 = (c.desk && i > 2 ? r.right - 6 : r.left + 6) - b.left, y0 = r.top - b.top + r.height / 2, x1 = k.left - b.left + k.width / 2, y1 = k.top - b.top;
      tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.set(card, { autoAlpha: 1 }, 0)
        // النقطة: من حرف الصف لنص الحافة الفوقانية بقوس صغير
        .set(spark, { autoAlpha: 1, x: x0, y: y0, scale: 1 }, 0)
        .fromTo(spark, { x: x0 }, { x: x1, duration: 0.5, ease: 'power2.inOut' }, 0)
        .fromTo(spark, { y: y0 }, { y: y1, duration: 0.5, ease: c.desk ? 'back.inOut(1.6)' : 'power2.inOut' }, 0)
        .fromTo(spark, { rotation: 0 }, { rotation: 180, duration: 0.5, ease: 'none' }, 0)
        .to(spark, { scale: 2.1, autoAlpha: 0, duration: 0.4 }, 0.5)
        // الكارت بينزل من عندها: الشباك نازل والمحتوى ثابت مكانه
        .fromTo(clip, { yPercent: -100 }, { yPercent: 0, duration: 0.95, ease: 'power3.inOut' }, 0.42)
        .fromTo(inn, { yPercent: 100 }, { yPercent: 0, duration: 0.95, ease: 'power3.inOut' }, 0.42)
        .fromTo(scan, { y: 0 }, { y: h, duration: 0.95, ease: 'power3.inOut' }, 0.42)
        .fromTo(scan, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.44)
        .to(scan, { opacity: 0, duration: 0.35 }, 1.22)
        .fromTo(sh, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'none' }, 1.05)
        .fromTo(ob, { scale: 0.4, y: -46, rotation: 16, autoAlpha: 0 }, { scale: 1, y: 0, rotation: 0, duration: 0.95, ease: 'back.out(1.5)' }, 0.78)
        .to(ob, { autoAlpha: 1, duration: 0.25, ease: 'none' }, 0.78)
        .fromTo(bits, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.1 }, 0.86)
        .fromTo(x, { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(1.8)' }, 1.3)
        .fromTo(sheen, { xPercent: 90, opacity: 1 }, { xPercent: -90, duration: 1.1, ease: 'power2.inOut' }, 1.35);
    };
    var shut = function (then) {
      if (tl) tl.kill(); busy = true;
      tl = gsap.timeline({ defaults: { ease: 'power2.in' }, onComplete: function () { gsap.set(card, { autoAlpha: 0 }); cur = -1; busy = false; if (want > -1) build(want); else shown = -1; } });
      tl.to(x, { scale: 0, duration: 0.2 }, 0).to(ob, { scale: 0.5, y: -40, autoAlpha: 0, duration: 0.3 }, 0).set(spark, { autoAlpha: 0 }, 0)
        .to(sh, { opacity: 0, duration: 0.25, ease: 'none' }, 0)
        .to(clip, { yPercent: -100, duration: 0.5, ease: 'power3.inOut' }, 0.08).to(inn, { yPercent: 100, duration: 0.5, ease: 'power3.inOut' }, 0.08);
    };
    var pick = function (i) {
      if (i === want) i = -1;
      want = i; mark(i); act(i);
      if (busy) return;
      if (cur > -1) shut(); else if (i > -1) build(i);
    };
    // الموبايل: الكارت كله يبقى قدام العين (وصاحب العلم فوقه بيشاور عليه)
    var seat = function () {
      if (c.desk) return;
      var hdr = document.querySelector('.hdr__cap'), top = hdr ? hdr.getBoundingClientRect().bottom + 10 : 84, vh = window.innerHeight, r = body.getBoundingClientRect(), h = card.offsetHeight, y = r.top;
      var t = y + h > vh - 14 ? Math.max(top + 14, vh - 14 - h) : y < top + 14 ? top + 14 : y;
      if (Math.abs(t - y) > 4) window.scrollTo({ top: window.scrollY + y - t, behavior: 'smooth' });
    };
    btns.forEach(function (b, i) { on(b, 'click', function () { pick(i); if (want > -1) seat(); }); });
    [].forEach.call(nav.children, function (b, i) { on(b, 'click', function () { if (i !== want) pick(i); }); });
    on(x, 'click', function () { var i = want; if (i < 0) return; pick(i); btns[i].focus({ preventScroll: true }); });
    on(document, 'click', function (e) { if (want > -1 && !card.contains(e.target) && !(e.target.closest && e.target.closest('.cf-q__b'))) pick(want); });
    on(document, 'keydown', function (e) { if (e.key !== 'Escape' || want < 0) return; var i = want; if (card.contains(document.activeElement)) btns[i].focus({ preventScroll: true }); pick(i); });

    /* ───────── السكرول: كله بيرجع لورا بنفس الطريقة ───────── */
    var rise = $('.cf-rise'), glow = $('.cf-rise__sun');
    // الكوكب بيطلع أسرع من الصفحة بتلت شاشة، فبيغطي آخر لقطة بدل ما يتجر وراها
    gsap.fromTo(rise, { y: 0 }, { y: function () { return -window.innerHeight * 0.08; }, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: env.SCRUB, invalidateOnRefresh: true } });
    gsap.fromTo(glow, { xPercent: -46, scale: 0.8 }, { xPercent: 30, scale: 1.15, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: env.SCRUB } });
    gsap.fromTo(sun, { y: function () { return window.innerHeight * 0.2; }, scale: 0.6, opacity: 0 }, { y: 0, scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top 60%', end: 'top top', scrub: env.SCRUB, invalidateOnRefresh: true } });
    gsap.fromTo(rows, { x: 70, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.9, stagger: 0.09, ease: 'power3.out', scrollTrigger: { trigger: body, start: 'top 84%', toggleActions: 'play none none reverse' } });
    ScrollTrigger.create({ trigger: $('.cf__scene'), start: c.desk ? 'top 45%' : 'top 80%', end: 'bottom top', onToggle: function (s) { sec.classList.toggle('is-here', s.isActive); HX.light('conf', s.isActive ? 0.45 : 0.15); } });

    return function () {
      offs.forEach(function (f) { f(); }); if (tl) tl.kill(); cur = want = shown = -1; busy = false; mark(-1); sec.classList.remove('is-here', 'is-flip');
      gsap.set([card, clip, inn, ob, sh, x, spark, scan, sheen], { clearProps: 'all' }); card.style.removeProperty('--ch'); HX.reset('conf');
    };
  });
})();
