/* مَعْلَم — هيرو الصفحات الداخلية (القالب المشترك). الاستعمال: <section class="ih scene" data-ih="مفتاح HX">، والوضع الأول هو اللي عليه is-on.
   بيشغّل نَفَس الشخصية، وبيظهّر كلمته، وبيطلّع الشمس سنة مع السكرول. كل حاجة بتترجع بالعكس، ومن غيره الهيرو كامل وثابت. */
(function () {
  'use strict';
  var M = window.MALAM, H = document.querySelector('.ih'); if (!M || !H) return;
  var $ = M.$;
  M.feature(function (env) {
    var c = env.c, tag = $('.ih__tag', H), key = H.getAttribute('data-ih'); if (c.reduce) { tag && tag.classList.add('is-on'); return; }
    var first = $('.hx__p.is-on', H), t = 0;
    if (window.HX && key && first) { HX.start(key, first.getAttribute('data-pose')); HX.light(key, 0.7); }
    if (tag) t = setTimeout(function () { tag.classList.add('is-on'); }, 1300);
    var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: H, start: 'top top', end: 'bottom top', scrub: env.lenis ? true : 0.4, onUpdate: function (s) { if (window.HX && key) HX.light(key, 0.7 + 0.3 * s.progress); } } });
    tl.fromTo($('.ih__world', H), { x: 0 }, { x: function () { return window.innerWidth * 0.07; } }, 0).fromTo($('.ih__sun', H), { opacity: 0.42 }, { opacity: 1 }, 0).to($('.ih__say', H), { y: -60, opacity: 0.15 }, 0);
    [].forEach.call(H.querySelectorAll('.ih__scene > *'), function (e, i) { tl.to(e, { x: function () { return window.innerWidth * (e.classList.contains('r') ? -1 : 1) * (0.012 + (e.classList.contains('l') || e.classList.contains('r') ? Math.floor(i / 2) : i) * 0.014); } }, 0); });
    return function () { clearTimeout(t); if (tag) tag.classList.remove('is-on'); if (window.HX && key) HX.reset(key); };
  });
})();
