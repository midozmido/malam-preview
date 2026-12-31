/* مَعْلَم — التصميم الأول: حركة الرئيسية بس (الهيرو ورحلة العوالم الأربعة، وش محيّرك، مشهد الخدمات، معرض الأعمال، شريط القطاعات).
   الكود المشترك في core.js، وهو اللي بينده على اللي متسجّل هنا. */
(function () {
  'use strict';
  var M = window.MALAM, $ = M.$, $$ = M.$$, deskMQ = M.desk, reduceMQ = M.reduce;

  /* وش اللي محيّرك اليوم؟ (الصفوف والكارت وطلوع الكوكب) في js/r2-confusion.js */
  /* الهيرو (الفيلم والسكرول والدخلة) في js/r2-herovid.js */

  // نقطة المنيو بتتزحلق لقسم الرئيسية اللي بيقابل كل صفحة
  var SPY ={ services: 'services', works: 'works', about: 'who', compass: 'confusion', seasons: 'seasons' };

  M.feature(function (env) {
    var c = env.c, SCRUB = env.SCRUB, cleanups = [];
    Object.keys(SPY).forEach(function (key) {
      ScrollTrigger.create({ trigger: '#' + SPY[key], start: 'top 55%', end: 'bottom 55%', onToggle: function (s) { if (s.isActive) M.setNav(key); else if (M.navCur() === key) M.setNav(window.scrollY < window.innerHeight * 1.5 ? 'home' : null); } });
    });
    if (c.reduce) return function () { cleanups.forEach(function (fn) { fn(); }); };

    return function () { cleanups.forEach(function (fn) { fn(); }); };
  });

})();

/* الصور بتتجهّز بعد التحميل والصفحة فاضية: لو اتفكّت أول ما تظهر بتعمل وقفة صغيرة في نص السكرول */
window.addEventListener('load', function () {
  setTimeout(function () {
    [].slice.call(document.images).reduce(function (q, im) {
      return q.then(function () { im.loading = 'eager'; return im.decode ? im.decode().catch(function () {}) : null; });
    }, Promise.resolve());
  }, 2500);
});
