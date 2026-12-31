/* مَعْلَم — التصميم الأول: حركة طبقة الحكاية في الرئيسية (docs/STORY.md).
   الشكل الثابت كله في css/story.css. الملف ده بيحط html.st-live لما الحركة مسموحة، وبعدها كل مشهد بيتحسب من رقم واحد
   جاي من السكرول، فالرجوع لورا وتغيير المقاس مابيسيبوش حاجة وراهم. لو الملف وقع أو الحركة مقفولة: المشاهد بتفضل في شكلها النهائي. */
(function () {
  'use strict';
  var M = window.MALAM; if (!M || !M.feature) return;
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var c01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, io = function (t) { return t * t * (3 - 2 * t); };

  var HX = window.HX || { start: function () {}, set: function () {}, light: function () {}, pulse: function () {}, reset: function () {}, walker: function () {}, walk: function () {}, stand: function () {}, stride: function () { return 0; }, walks: function () { return false; } };
  // بداية ناعمة ونهاية ناعمة والنص بسرعة ثابتة (المشي بين محطتين)
  var stroll = function (u) { var r = 0.2, v = 1 / (1 - r); u = c01(u); return u < r ? v * u * u / (2 * r) : u > 1 - r ? 1 - v * (1 - u) * (1 - u) / (2 * r) : v * (u - r / 2); };

  M.feature(function (env) {
    var c = env.c, cleanups = [];
    var done = function () { cleanups.forEach(function (fn) { fn(); }); };

    if (c.reduce) return done;

    root.classList.add('st-live');
    cleanups.push(function () { root.classList.remove('st-live'); });
    // صاحب العلم في كل مشهد بقى حي (التنفس والتبديل). الخدمات ليها بداية لوحدها في home.js
    var CAST = { seas: 'scope' };
    Object.keys(CAST).forEach(function (k) { HX.start(k, CAST[k]); });
    cleanups.push(function () { Object.keys(CAST).forEach(HX.reset); });
    // رقم واحد من السكرول لكل مشهد (بنفس تنعيم باقي الصفحة)
    var track = function (trigger, start, end, fn) {
      var o = { p: 0 }, run = function () { fn(o.p); };
      gsap.fromTo(o, { p: 0 }, { p: 1, ease: 'none', onUpdate: run, scrollTrigger: { trigger: trigger, start: start, end: end, scrub: env.SCRUB, onRefresh: run } });
      run();
    };

    /* 5) الأعمال: js/r2-home-works.js */

    /* 7) القافلة: js/r2-trust.js */

    /* 8) السما: نجوم المواسم بتلف فوقه عكس القرص */
    var sky = $('.st-sky');
    if (sky) {
      track($('.seas'), 'top bottom', 'bottom top', function (p) { sky.style.transform = 'rotate(' + (-80 * p).toFixed(2) + 'deg)'; });
      cleanups.push(function () { sky.style.transform = ''; });
    }

    return done;
  });
})();
