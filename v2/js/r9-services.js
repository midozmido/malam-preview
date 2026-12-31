/* مَعْلَم — 6 خدمات لنجاح شركتك (الجولة 9). القسم ماشي مع السكرول عادي: مفيش تثبيت ولا حاجة مربوطة بالسكرول.
   مقفول: ست كروت بعرض الموقع كله. ضغطة على خدمة: الكروت بتلم يمين، وكارت التفاصيل بيتبني شمال من فوق لتحت، ومجسم الخدمة بيطير نسخة منه للكارت والأصل فاضل في مكانه.
   من غير حركة أو من غير جافاسكربت: كل خدمة وتفاصيلها تحتها (css/r2-services.css). الحركة transform و opacity بس. */
(function () {
  'use strict';
  var M = window.MALAM, sec = document.getElementById('services'); if (!M || !M.feature || !sec) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || sec).querySelectorAll(s)); };
  var board = $('.s9__board'), items = $$('.sx-s'), btns = $$('.sx-t__b'), cards = $$('.sx-cd');

  M.feature(function (env) {
    if (env.c.reduce) return;
    var HX = window.HX || { start: function () {}, set: function () {}, light: function () {}, pulse: function () {}, reset: function () {} };
    var c = env.c, offs = [], cur = -1, want = -1, tl = null, busy = false;
    var on = function (el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); };
    sec.classList.add('is-on'); btns.forEach(function (b) { b.disabled = false; b.setAttribute('aria-expanded', 'false'); });
    cards.forEach(function (k) { board.appendChild(k); $('.sx-cd__x', k).hidden = false; });
    HX.start('svc', 'svc-idle'); HX.light('svc', 0.45);

    // طول اللوحة ثابت على أطول كارت تفاصيل، فمفيش حاجة تحتها بتتحرك مع الفتح والقفل
    var size = function () { var m = 0; board.style.setProperty('--need', '0px'); cards.forEach(function (k) { var n = $('.sx-cd__in', k); n.style.height = 'auto'; m = Math.max(m, n.offsetHeight); n.style.height = ''; }); board.style.setProperty('--need', Math.ceil(m) + 'px'); };
    size(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (sec.classList.contains('is-on')) size(); }); on(window, 'resize', size);

    var mark = function (i) { items.forEach(function (li, k) { li.classList.toggle('is-sel', k === i); btns[k].setAttribute('aria-expanded', k === i ? 'true' : 'false'); }); };
    // الكروت بتتنقل من ترتيبها القديم للجديد من غير نطّة
    var lay = function (open) {
      if (sec.classList.contains('is-open') === open) return; var a = items.map(function (li) { return li.getBoundingClientRect(); });
      sec.classList.toggle('is-open', open); if (!c.desk) return;
      gsap.killTweensOf(items); gsap.set(items, { clearProps: 'transform' });
      items.forEach(function (li, i) { var b = li.getBoundingClientRect(); gsap.fromTo(li, { x: a[i].left - b.left, y: a[i].top - b.top, scaleX: a[i].width / b.width, scaleY: a[i].height / b.height, transformOrigin: '0 0' }, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.75, ease: 'power3.inOut', clearProps: 'transform' }); });
    };
    var build = function (i) {
      cur = i; busy = false; var k = cards[i], clip = $('.sx-cd__clip', k), inn = $('.sx-cd__in', k), big = $('.sx-cd__big', k), scan = $('.sx-cd__scan', k), sh = $('.sx-cd__sh', k), x = $('.sx-cd__x', k);
      var from = $('.sx-t__img', items[i]).getBoundingClientRect(); lay(true); k.classList.add('is-live'); gsap.set([big, inn, clip], { clearProps: 'transform' });
      var to = big.getBoundingClientRect(), bits = $$('.sx-cd__top,.sx-cd__say,.sx-cd__sec,.sx-cd__acts', k), h = k.offsetHeight;
      if (tl) tl.kill();
      tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        .fromTo(clip, { yPercent: -101 }, { yPercent: 0, duration: 0.9, ease: 'power3.inOut' }, 0.12).fromTo(inn, { yPercent: 101 }, { yPercent: 0, duration: 0.9, ease: 'power3.inOut' }, 0.12)
        .fromTo(scan, { y: 0, opacity: 1 }, { y: h, duration: 0.9, ease: 'power3.inOut' }, 0.12).to(scan, { opacity: 0, duration: 0.3 }, 0.9)
        .fromTo(sh, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'none' }, 0.8)
        .fromTo(big, { x: from.left + from.width / 2 - to.left - to.width / 2, y: from.top + from.height / 2 - to.top - to.height / 2, scale: from.width / to.width, rotation: -8 }, { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.95, ease: 'power3.inOut' }, 0.1)
        .fromTo(bits, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, stagger: 0.09 }, 0.62)
        .fromTo(x, { scale: 0 }, { scale: 1, duration: 0.45, ease: 'back.out(1.8)', clearProps: 'transform' }, 0.95);
    };
    var shut = function () {
      var i = cur, k = cards[i]; busy = true; if (tl) tl.kill();
      tl = gsap.timeline({ onComplete: function () { k.classList.remove('is-live'); cur = -1; busy = false; if (want > -1) build(want); else lay(false); } })
        .to($('.sx-cd__sh', k), { opacity: 0, duration: 0.2, ease: 'none' }, 0).to($('.sx-cd__big', k), { scale: 0.6, opacity: 0, duration: 0.25, ease: 'power2.in', clearProps: 'opacity' }, 0)
        .to($('.sx-cd__clip', k), { yPercent: -101, duration: 0.45, ease: 'power3.inOut' }, 0.04).to($('.sx-cd__in', k), { yPercent: 101, duration: 0.45, ease: 'power3.inOut' }, 0.04);
    };
    var seat = function () {   // الكارت كله قدام العين
      var hdr = document.querySelector('.hdr__cap'), top = (hdr ? hdr.getBoundingClientRect().bottom : 80) + 16, r = board.getBoundingClientRect(), H = window.innerHeight, y = r.top;
      var t = r.bottom > H - 14 ? Math.max(top, H - 14 - r.height) : y < top ? top : y; if (Math.abs(t - y) < 5) return;
      if (M.lenis) M.lenis.scrollTo(window.scrollY + y - t, { duration: 0.9 }); else window.scrollTo({ top: window.scrollY + y - t, behavior: 'smooth' });
    };
    var pick = function (i) { if (i === want) i = -1; want = i; mark(i); HX.set('svc', i < 0 ? 'svc-idle' : 'svc-' + items[i].getAttribute('data-key')); if (i > -1) { HX.pulse('svc'); seat(); } if (busy) return; if (cur > -1) shut(); else if (i > -1) build(i); };
    btns.forEach(function (b, i) { on(b, 'click', function () { pick(i); }); });
    cards.forEach(function (k, i) { on($('.sx-cd__x', k), 'click', function () { if (want === i) pick(i); btns[i].focus({ preventScroll: true }); }); });
    on(document, 'keydown', function (e) { if (e.key !== 'Escape' || want < 0) return; var i = want; if (cards[i].contains(document.activeElement)) btns[i].focus({ preventScroll: true }); pick(i); });
    var ob = new IntersectionObserver(function (es) { sec.classList.toggle('is-near', es[es.length - 1].isIntersecting); }); ob.observe(sec);

    return function () {
      offs.forEach(function (f) { f(); }); ob.disconnect(); if (tl) tl.kill(); mark(-1); HX.reset('svc'); sec.classList.remove('is-on', 'is-open', 'is-near'); board.style.removeProperty('--need');
      gsap.set(items, { clearProps: 'all' });
      cards.forEach(function (k, i) { items[i].appendChild(k); k.classList.remove('is-live'); $('.sx-cd__x', k).hidden = true; gsap.set($$('.sx-cd__clip,.sx-cd__in,.sx-cd__big,.sx-cd__scan,.sx-cd__sh,.sx-cd__top,.sx-cd__say,.sx-cd__sec,.sx-cd__acts,.sx-cd__x', k), { clearProps: 'all' }); });
      btns.forEach(function (b) { b.disabled = true; b.setAttribute('aria-expanded', 'true'); });
    };
  });
})();
