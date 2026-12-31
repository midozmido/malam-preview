/* مَعْلَم — الخدمات (تعديل MK 30/12: «مش عايز كل حاجة عايمة»).
   صاحب العلم بيدخل ويقف جنب لوحة فيها ست خانات، والست خدمات بتنزل كل واحدة في خانتها وتثبت. وهما واقفين كل حاجة ثابتة في مكانها، وفيها نَفَس هادي بس (لمعة، نبضة العلامة، تلفّت المجسم).
   اختيار خدمة (ضغطة، لمسة، Enter، أو السكرول بالترتيب): مجسمها بيطلع من إطاره، والمجموعة كلها بتبعد يمين، والكارت بيتبني على الشمال من فوق لتحت.
   خدمة تانية، أو ضغطة برا، أو Esc، أو زرار القفل: الكارت بيطلع لفوق.
   u = كام شاشة اتسكرولت من أول ما المسرح لزق. D ساعة نزول الستة، وكل كارت له ساعة بناء t وساعة خروج x، وكلهم بيمشوا لقدام ولورا، فالرجوع لفوق بيعكس نفس الطريق.
   الضغطة دايما بتكسب: السكرول بيروح لمكان الخدمة دي في سكوت، فأول ما الزائر يكمّل سكرول بيكمّل من عندها من غير نطّة.
   الشكل الثابت (تقليل الحركة، شاشة قصيرة، من غير جافاسكربت) كله في الـHTML والـCSS. */
(function () {
  'use strict';
  var M = window.MALAM, sec = document.getElementById('services'); if (!M || !M.feature || !sec) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || sec).querySelectorAll(s)); };
  var c01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, io = function (t) { t = c01(t); return t * t * (3 - 2 * t); }, out3 = function (t) { t = 1 - c01(t); return 1 - t * t * t; }, mix = function (a, b, t) { return a + (b - a) * t; };
  var RAD = Math.PI / 180, N = 6;
  var back = function (t, s) { t = c01(t) - 1; s = s === undefined ? 1.2 : s; return t * t * ((s + 1) * t + s) + 1; };
  // نزول الإطار: سريع وبيفرمل، يعدّي خانته سنة ويثبت. 1 = فوق الشاشة، 0 = في مكانه
  var fall = function (t) { return t <= 0 ? 1 : t > 1.1 ? 0 : Math.exp(-5.4 * t) * Math.cos(4.2 * t) * (1 - io((t - 0.8) / 0.3)); };
  var stroll = function (u) { var r = 0.2, v = 1 / (1 - r); return u <= 0 ? 0 : u >= 1 ? 1 : u < r ? v * u * u / (2 * r) : u > 1 - r ? 1 - v * (1 - u) * (1 - u) / (2 * r) : v * (u - r / 2); };

  /* قطع كل مجسم مفتوح: [شمال%، فوق%، عرض%، طول%، 1 = قطعة طايرة، حدودها]. a = إزاي الصورة المقفولة تركب على جسمها جوه المفتوحة (svc-align.json).
     كل القطع من نفس ملف الصورة المفتوحة، فمفيش ملفات زيادة */
  var ART = {
    ads: { a: [0.736, 17.5, 11.4, 0.8], b: [
      [34.33, 32.78, 61.56, 63.44, 0, '17% 0.2%,9.9% 5.8%,5.1% 12.1%,0% 25.2%,0.4% 29.6%,2.7% 32.4%,8.3% 32.9%,12.1% 31.7%,10.1% 41.7%,11.9% 54.3%,15.5% 59.2%,21.3% 62%,28.7% 62.2%,36.3% 59.4%,43.1% 59.2%,51.1% 60.6%,59.6% 65.7%,61.6% 68.7%,60.3% 74.3%,54.9% 85.3%,50.4% 89%,50% 91.9%,59.7% 98.8%,68.1% 100%,71.8% 94.6%,79.6% 75%,92.4% 71.6%,97.7% 65.8%,100% 58.5%,97.7% 49.2%,93% 44.1%,68.4% 30.1%,60.6% 20.8%,54% 7.2%,49.8% 3.3%,44.9% 1.6%,38.4% 1.8%,27.4% 7.5%,26.7% 2.3%,24.7% 0%'],
      [4.0, 3.56, 27.22, 32.56, 1, '94% 3%,77% 0%,65% 3%,45% 17%,28% 32%,12% 53%,2% 73%,0% 88%,6% 97%,14% 100%,32% 98%,49% 89%,70% 71%,87% 50%,98% 29%,100% 12%'],
      [19.67, 19.11, 22.0, 26.89, 1, '93% 2%,75% 0%,64% 3%,45% 14%,24% 35%,1% 73%,0% 90%,7% 98%,26% 100%,37% 97%,58% 85%,74% 70%,92% 45%,99% 28%,100% 12%'],
      [8.33, 37.33, 8.89, 10.44, 1, '74% 0%,49% 2%,0% 33%,5% 63%,28% 100%,50% 99%,100% 67%,100% 49%'],
      [43.11, 19.89, 8.22, 10.44, 1, '73% 0%,50% 2%,0% 31%,7% 69%,26% 100%,51% 98%,100% 70%,86% 14%'],
      [32.56, 8.33, 7.67, 9.78, 1, '77% 1%,57% 0%,0% 31%,12% 83%,26% 100%,51% 98%,100% 69%'],
      [26.11, 47.11, 5.44, 6.44, 1, '76% 0%,43% 2%,0% 33%,24% 98%,51% 100%,100% 67%'],
      [51.11, 30.44, 4.11, 5.11, 1, '76% 0%,0% 28%,19% 100%,54% 100%,100% 72%']] },
    web: { a: [1.04, 0.0, -13.1, -0.3], b: [
      [7.22, 3.56, 85.33, 92.78, 0, '93.9% 1%,91.4% 0%,87% 0.1%,16.5% 11.3%,12.9% 12.6%,10% 15%,8.2% 18.7%,0% 67.4%,1.3% 70.4%,6% 74.7%,5.7% 77.4%,8.3% 80.2%,11.6% 80.4%,13.7% 94.1%,16.5% 97.7%,19.7% 97.7%,23.7% 93.1%,30.3% 100%,32.8% 99.8%,37.2% 96.5%,37.2% 93.8%,32.3% 88%,39.1% 85.9%,39.7% 83%,36.5% 79.6%,31.8% 77.8%,40.2% 76.8%,41.9% 75.4%,42.4% 73.4%,44.9% 75.9%,58.3% 74.6%,60.4% 73.4%,61.2% 70.9%,63.8% 73.7%,77.6% 72.2%,79.4% 71%,80.3% 67.8%,88.9% 66.5%,93.6% 63%,95.3% 59.2%,100% 10.9%,99.2% 6.7%'],
      [46.67, 72.56, 22.78, 21.44, 1, '90% 2%,71% 0%,18% 8%,9% 13%,0% 75%,1% 85%,9% 96%,23% 100%,77% 94%,92% 87%,100% 16%']] },
    brand: { a: [0.872, 8.1, -7.9, -0.7], b: [
      [3.33, 29.67, 33.0, 36.0, 1, '0% 26%,13% 4%,38% 0%,100% 73%,98% 86%,75% 100%,66% 94%'],
      [20.67, 19.33, 23.0, 39.33, 1, '0% 10%,17% 0%,59% 0%,72% 8%,97% 78%,100% 87%,91% 95%,49% 100%,39% 93%'],
      [41.33, 15.33, 17.0, 39.33, 1, '0% 7%,20% 0%,82% 0%,100% 8%,92% 59%,64% 81%,59% 99%,22% 100%,2% 92%'],
      [51.0, 17.67, 27.33, 40.17, 1, '40% 5%,56% 0%,89% 12%,100% 23%,91% 41%,37% 90%,38% 100%,28% 100%,2% 88%,0% 76%'],
      [60.67, 27.33, 36.0, 38.0, 1, '55% 5%,69% 0%,84% 7%,100% 25%,98% 37%,30% 96%,21% 100%,3% 82%,0% 71%'],
      [32.83, 53.33, 24.83, 30.0, 1, '46% 0%,58% 0%,100% 47%,97% 57%,53% 100%,42% 99%,0% 51%,2% 44%'],
      [5.56, 67.33, 32.56, 29.0, 1, '25% 0%,1% 26%,0% 43%,61% 98%,66% 100%,77% 98%,100% 71%,100% 52%,40% 0%'],
      [69.89, 55.22, 24.22, 26.11, 1, '97% 0%,89% 0%,68% 11%,30% 23%,14% 52%,0% 68%,3% 76%,36% 100%,42% 100%,58% 86%,79% 76%,87% 66%,91% 33%,100% 10%']] },
    social: { a: [0.553, -0.0, 13.8, -0.0], b: [
      [26.11, 48.78, 47.78, 40.56, 0, '17% 7.7%,7.2% 24.4%,0% 51.5%,1.4% 67.1%,10.9% 82.5%,7.4% 92.9%,11.4% 99.2%,20.2% 100%,38.6% 92.1%,60% 95.9%,70.5% 95.6%,80.2% 91.8%,88.1% 84.1%,94.7% 70.1%,100% 44.7%,98.6% 27.7%,90% 12.6%,77.7% 6%,41.4% 0%,27.7% 1.1%'],
      [37.56, 22.0, 27.78, 22.78, 1, '1% 24%,0% 43%,6% 61%,18% 81%,37% 100%,52% 96%,81% 75%,93% 60%,100% 40%,96% 18%,81% 5%,66% 6%,52% 15%,38% 2%,22% 0%,10% 6%'],
      [72.33, 72.78, 24.0, 23.44, 1, '27% 1%,18% 9%,1% 48%,0% 68%,13% 84%,55% 100%,70% 100%,80% 91%,100% 43%,99% 29%,86% 14%,42% 0%'],
      [70.44, 13.22, 23.67, 21.89, 1, '16% 4%,9% 16%,0% 57%,10% 74%,23% 79%,22% 92%,29% 99%,36% 100%,54% 87%,73% 90%,85% 85%,100% 42%,99% 29%,92% 18%,83% 11%,35% 0%'],
      [3.56, 67.11, 21.44, 20.0, 1, '88% 10%,76% 2%,63% 0%,8% 21%,1% 31%,0% 44%,10% 82%,25% 93%,49% 91%,64% 99%,75% 100%,76% 82%,92% 74%,100% 58%,94% 23%']] },
    video: { a: [0.65, -5.6, 8.6, -1.1], b: [
      [5.11, 38.33, 66.33, 58.0, 0, '95.6% 6.5%,91.5% 2.7%,84.8% 0%,73.5% 1.1%,65.2% 10.2%,57.5% 11.7%,51.3% 32%,49.1% 34.7%,42.2% 35.2%,38.2% 37.5%,34.5% 42.1%,34% 47.9%,15.9% 48.7%,7.2% 52.7%,1.8% 61.1%,0% 70.3%,0.8% 81.8%,5.9% 93.1%,12.9% 99%,20.9% 100%,37% 94.8%,45.6% 89.8%,48.9% 86%,67.7% 87.2%,89.1% 79.5%,91.8% 75.5%,93% 65.3%,96.1% 59.4%,94.3% 43.3%,91.8% 39.1%,97.8% 31.4%,100% 22%,99.3% 14.2%'],
      [23.78, 17.56, 72.56, 33.89, 1, '0% 31%,0% 49%,2% 63%,7% 74%,12% 79%,21% 79%,28% 71%,33% 54%,35% 35%,42% 37%,49% 45%,71% 89%,80% 99%,87% 100%,92% 96%,96% 87%,100% 74%,96% 40%,94% 40%,91% 52%,87% 61%,82% 64%,76% 56%,59% 19%,52% 11%,45% 7%,28% 7%,20% 0%,12% 1%,5% 11%'],
      [3.56, 11.78, 19.33, 21.56, 1, '93% 6%,80% 0%,25% 5%,13% 12%,6% 25%,0% 71%,1% 87%,8% 95%,21% 100%,73% 97%,88% 88%,94% 75%,100% 25%,99% 13%']] },
    consult: { a: [0.764, -8.3, 11.7, -0.6], b: [
      [5.33, 3.78, 65.22, 92.56, 0, '27.4% 0%,23.2% 1.6%,20.4% 3.8%,18.6% 7.6%,18.6% 11%,20.3% 14.9%,23.2% 17.3%,30.2% 19%,18.1% 25.5%,9.4% 31.8%,2% 39.9%,0% 45.1%,0.5% 49.8%,6.5% 55.6%,12.4% 57.4%,23.3% 57.5%,16.9% 62.9%,13.3% 68.2%,12.1% 72.3%,13.3% 81%,16.5% 86.8%,20.6% 91%,26.1% 94.5%,33.9% 97.6%,48.9% 100%,59.1% 99.9%,70.5% 98.2%,84.3% 93.4%,95.7% 85%,100% 76.6%,98.3% 64.9%,93.5% 58.2%,84.3% 52.5%,82.8% 49.5%,77.5% 50.5%,68.7% 48.9%,56.2% 48.5%,44.1% 49.8%,56.6% 42.7%,67% 34.1%,71.4% 27.6%,71.9% 22.1%,66.4% 15.8%,60.8% 13.3%,50.6% 13.2%,41.4% 15.1%,43.4% 8%,41.2% 3.5%,35.8% 0.2%'],
      [74.44, 12.33, 20.11, 20.56, 1, '68% 2%,45% 0%,27% 6%,11% 18%,0% 36%,0% 74%,13% 91%,28% 100%,65% 98%,86% 83%,97% 66%,100% 53%,97% 27%,83% 10%'],
      [59.78, 43.78, 4.44, 5.33, 1, '80% 0%,0% 23%,15% 100%,100% 75%'],
      [63.89, 38.67, 4.11, 4.78, 1, '84% 0%,0% 23%,14% 100%,100% 77%'],
      [68.22, 34.56, 3.56, 4.22, 1, '91% 0%,0% 21%,9% 100%,100% 82%'],
      [72.78, 31.44, 2.89, 3.44, 1, '92% 0%,0% 19%,8% 100%,100% 84%']] }
  };

  /* خط الحكاية بالشاشات: دخول ← كلمته ← نزول الستة والعنوان ← كل خدمة PER ← الختام (الكل يرجع للأساس والعلم بيتفرد) */
  var U = { in0: -0.78, in1: -0.06, drop: -0.45, sel: 0.12 }, PER = 0.16; U.end = U.sel + N * PER;
  var DEND = 3, CEND = 2, HOLD = 4.4, WAIT = 1.5;                      // G5: الخدمات بتتفتح لوحدها: WAIT بعد ما الستة ينزلوا، وكل واحدة HOLD ثانية
                      // DEND: نزول الستة والعنوان بالثواني. CEND: بناء الكارت، وبعده تفكيك المجسم
  var DEEP = { ads: 3, web: 9, brand: 4, social: 8, video: 3, consult: 5 };   // سُمك كل مجسم

  M.feature(function (env) {
    var c = env.c, still = !!(c.reduce || c.short);
    sec.classList.toggle('is-3d', !still);
    if (still) return function () { sec.classList.add('is-3d'); };

    var HX = window.HX || { start: function () {}, set: function () {}, light: function () {}, pulse: function () {}, reset: function () {}, stride: function () { return 0; }, walk: function () { return false; }, stand: function () { return false; }, walker: function () {} };
    var stage = $('.sx__stage'), hub = $('.sx__hub'), probe = $('.sx__probe'), wrap = $('.sx__man'), man = $('.hx--sx'), land = $('.sx__land'), word = $('.sx__word'), rack = $('.sx__rack'), slots = $$('.sx__slot');
    var head = $('.sx__h'), words = $$('.sx__w b'), says = $$('.sx__say'), sun = $('.sx__sun'), warm = $('.sx__cap--warm'), all = $('.sx__all');
    var made = [], offs = [], urls = [], fine = c.fine && window.matchMedia('(hover: hover)').matches;
    var mk = function (cls, dad) { var e = document.createElement('i'); e.className = cls; dad.appendChild(e); made.push(e); return e; };
    var on = function (el, ev, fn, o) { el.addEventListener(ev, fn, o); offs.push(function () { el.removeEventListener(ev, fn, o); }); };
    var put = function (el, t, o) { if (t !== null && el._t !== t) { el._t = t; el.style.transform = t; } if (o !== undefined) { o = o < 0.004 ? 0 : o > 0.996 ? 1 : Math.round(o * 1000) / 1000; if (el._o !== o) { el._o = o; el.style.opacity = o; } } };
    var px = function (n, v) { sec.style.setProperty(n, v.toFixed(1) + 'px'); };
    var xy = function (x, y) { return 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)'; };

    // نفس شكل المجسم مصبوب بلون غامق: بيترسم مرة على كانفس ويبقى صورة (طبقات السُمك)
    var ink = function (img, done) {
      try {
        var n = 420, cv = document.createElement('canvas'), x = cv.getContext('2d'), gr = x.createLinearGradient(0, 0, n, n * 0.5); cv.width = cv.height = n;
        x.drawImage(img, 0, 0, n, n); x.globalCompositeOperation = 'source-in'; gr.addColorStop(0, '#7a2c12'); gr.addColorStop(0.34, '#0a3a45'); gr.addColorStop(1, '#00161c'); x.fillStyle = gr; x.fillRect(0, 0, n, n);
        cv.toBlob(function (b) { if (!b || !made.length) return; var u = URL.createObjectURL(b); urls.push(u); done(u); });
      } catch (e) {}                                                             // من غير الطبقة دي المجسم سليم، بس من غير سُمك
    };

    var items = $$('.sx-s').map(function (li, i) {
      var key = li.getAttribute('data-key'), A = ART[key].a, o = { li: li, i: i, key: key, tile: $('.sx-t', li), btn: $('.sx-t__b', li), card: $('.sx-cd', li), clip: $('.sx-cd__clip', li), inn: $('.sx-cd__in', li), scan: $('.sx-cd__scan', li), sh: $('.sx-cd__sh', li), x: $('.sx-cd__x', li),
        ob: $('.sx-ob', li), art: $('.sx-ob__art', li), shut: $('.sx-ob__shut', li), img: $('.sx-ob__img', li), ex: [], bits: [], t: 0, o: 0, out: 0, live: false, a: { k: A[0], x: A[1], y: A[2] } };
      o.rows = ['.sx-cd__top', '.sx-cd__say', '.sx-cd__sec', '.sx-cd__sec--step', '.sx-cd__acts'].map(function (q) { return $(q, li); });
      o.shut.style.transform = 'translate(' + A[1] + '%,' + A[2] + '%) rotate(' + A[3] + 'deg) scale(' + A[0] + ')';
      for (var e = 0; e < 3; e++) { var x = mk('sx-ob__ex', o.shut); x.style.transform = 'translateZ(' + -(e + 1) * DEEP[key] + 'px)'; o.ex.push(x); }
      li.style.setProperty('--i', i); [['sx-t__shine', $('.sx-t__f', li)], ['sx-cd__shine', o.inn]].forEach(function (q) { mk('', mk(q[0], q[1])); }); o.inn.insertBefore(mk('sx-cd__glow', o.inn), o.inn.firstChild);
      o.btn.disabled = false; o.btn.setAttribute('aria-expanded', 'false'); o.x.hidden = false; o.x.tabIndex = 0;
      var got = function () { var src = o.img.currentSrc; if (!src || src === o.src) return; o.src = src; ink(o.img, function (u) { li.style.setProperty('--ex', 'url("' + u + '")'); }); };
      if (o.img.complete) got(); on(o.img, 'load', got);
      return o;
    });
    // قطع المجسم المفتوح بتتجهّز بعد ما الستة ينزلوا. المجسم مابيتفكش غير لما صورته المفتوحة تبقى محمّلة ومفكوكة (قبلها بيفضل مقفول، فمفيش لحظة الكارت فاضي)
    var build = function (o) {
      if (!o || o.bits.length || !o.img.currentSrc) return;
      var src = o.img.currentSrc.replace('-closed-', '-open-'), cx = 50 + o.a.x, cy = 50 + o.a.y, pre = new Image(), okay = function () { o.ready = true; };
      pre.onload = function () { if (pre.decode) pre.decode().then(okay, okay); else okay(); }; pre.src = src;
      o.bits = ART[o.key].b.map(function (b, j) {
        var e = mk('sx-ob__bit', o.art), mx = b[0] + b[2] / 2, my = b[1] + b[3] / 2;
        e.style.cssText = 'left:' + b[0] + '%;top:' + b[1] + '%;width:' + b[2] + '%;height:' + b[3] + '%;background-image:url("' + src + '");background-size:' + (10000 / b[2]).toFixed(2) + '% ' + (10000 / b[3]).toFixed(2) + '%;background-position:' + (b[0] / (100 - b[2]) * 100).toFixed(2) + '% ' + (b[1] / (100 - b[3]) * 100).toFixed(2) + '%;-webkit-clip-path:polygon(' + b[5] + ');clip-path:polygon(' + b[5] + ')';
        return { el: e, fly: b[4], dx: (cx - mx) / 100, dy: (cy - my) / 100, z: b[4] ? 26 + (j * 37 % 5) * 12 : 0, rz: b[4] ? (mx < cx ? 1 : -1) * 26 : 0 };
      });
    };

    /* ── القياسات ── */
    var G = {};
    var measure = function () {
      var W = stage.offsetWidth, H = stage.offsetHeight, desk = W >= 1024, phone = W < 700, tight = !desk && H < 740; sec.classList.toggle('is-stack', !desk); sec.classList.toggle('is-tight', tight);
      head.style.top = ''; sec.style.removeProperty('--ph'); sec.style.removeProperty('--hx-body');
      var gut = Math.max(20, Math.min(72, W * 0.05)), rp = desk ? Math.max(12, Math.min(18, W * 0.0125)) : tight ? 9 : 11, gap = desk ? Math.max(12, Math.min(20, H * 0.02)) : tight ? 9 : 12, bar = desk ? 124 : 128, hTop = parseFloat(getComputedStyle(head).top) || 90;   // bar: تحت كبسولة الهيدر
      var w = Math.min(W - gut * 2, 560), th, ry, rackH, limit;
      if (!desk) {
        /* الموبايل: العنوان، تحته اللوحة، وتحتها هو واقف على أرض الكوكب يمين. طوله بياخد المساحة الباقية بالظبط، فمابيقفش على حاجة ومابيستخباش تحت حاجة */
        var ph0 = phone ? tight ? 28 : Math.min(74, H * 0.072) : 120, low = phone ? (tight ? 70 : 100) : 150;
        ry = head.offsetTop + head.offsetHeight + (tight ? 12 : 18); th = Math.max(phone ? 92 : 110, Math.min(phone ? 132 : 170, (H - ry - rp * 2 - gap * 2 - low - ph0 - 12) / 3)); rackH = th * 3 + gap * 2 + rp * 2;
        var left = H - ph0 - ry - rackH - 12, tall = Math.max(58, Math.min(phone ? 134 : 220, left)); if (!phone) { var drop = Math.max(0, left - tall) * 0.55; ry += drop; head.style.top = (hTop + drop).toFixed(1) + 'px'; }
        px('--ph', ph0); px('--hx-body', tall);
      }
      var R = probe.offsetWidth, GY = H - probe.offsetHeight, body = man.offsetWidth * 0.5455, st = body * 0.7186;
      G = { W: W, H: H, desk: desk, R: R, GY: GY, body: body, stride: st, dx: 0, step: W >= 1200 ? st / 2 : 0 };   // step: خطوة كاملة لورا لما الكارت يتفتح (بيوسّع له)، ولقدام لما يتقفل
      if (desk) {
        var half = Math.min(W / 2 - gut, 830), x0 = W / 2 - half, x1 = W / 2 + half, cw0 = Math.min(550, W * (W < 1200 ? 0.322 : 0.335)), rw = Math.min(660, x1 - x0 - cw0 - 26 - body * (G.step ? 0.6 : 0.9) - G.step);
        G.man = x1 - body * (G.step ? 0.3 : 0.4) - G.step; var rr = G.man - body * (G.step ? 0.3 : 0.5), rl = rr - rw, headB = head.offsetTop + head.offsetHeight, bot = GY - 30;
        G.dx = W / 2 - (rl + G.man + body * 0.36) / 2;                             // الأساس: المجموعة في النص. مع الكارت: بتبعد يمين
        th = Math.max(74, Math.min(168, (bot - headB - 24 - rp * 2 - gap * 2) / 3)); rackH = th * 3 + gap * 2 + rp * 2; G.rack = { x: rl, y: bot - rackH, w: rw, h: rackH };
        // طول كل رجل لحد قوس الكوكب تحتها
        var leg = function (x) { var d = G.man - x; return R - Math.sqrt(Math.max(0, R * R - d * d)) + 30 + 5; }; px('--l1', leg(rl + rw * 0.15 + 8)); px('--l2', leg(rr - rw * 0.15 - 8));
        G.card = { x: x0, w: cw0 }; G.all = { x: rl + rw / 2, y: H - 58 }; limit = H - 22;
      } else {
        var l0 = W / 2 - w / 2; G.man = l0 + w - body * 0.44; G.rack = { x: l0, y: ry, w: w, h: rackH }; G.card = { x: l0, w: w };
        G.all = { x: (l0 + G.man - body * 0.6) / 2, y: Math.min(H - 48, ry + rackH + (H - ry - rackH) / 2 - 24) }; limit = GY - body * 1.05 - 8;
      }
      G.th = th; G.gap = gap; G.rp = rp; px('--th', th); px('--rp', rp); px('--rw', G.rack.w); px('--rh', G.rack.h); G.tw = (G.rack.w - rp * 2 - gap) / 2; G.pc = desk ? Math.min(th - 26, G.tw * 0.44) : th - (phone ? 66 : 76); px('--tw', G.tw); px('--pc', G.pc); G.at = function (i) { return { x: rp + (i < 3 ? G.tw + gap : 0), y: rp + (i % 3) * (th + gap) }; };   // 01 لـ03 عمود يمين، و04 لـ06 عمود شمال
      px('--cw', G.card.w);
      slots.forEach(function (e, i) { var q = G.at(i); e.style.top = q.y.toFixed(1) + 'px'; e.style.left = q.x.toFixed(1) + 'px'; });
      /* الكارت: مقاس واحد للستة (على قد أطول واحد)، والمجسم بياخد الباقي وراسه طالعة برا حرف الكارت. على الموبايل بيخلص فوق راسه */
      sec.style.setProperty('--hh', '0px'); sec.style.setProperty('--ch', 'auto');
      var rest = Math.max.apply(0, items.map(function (o) { o.inn.style.bottom = 'auto'; var h = o.inn.offsetHeight; o.inn.style.bottom = ''; return h; })), out = desk ? 0.2 : 0.32, room = limit - bar;
      var hs = Math.max(tight ? 82 : phone ? 96 : 110, Math.min(desk ? H * 0.35 : phone ? 200 : 300, G.card.w * 0.62, (room - rest) / 1.03)), hh = hs * (1.03 - out), top = bar + hs * out + Math.max(0, (room - hs * 1.03 - rest) * 0.42);
      G.hs = hs; G.card.y = top; G.card.h = hh + rest; G.ox = G.card.x + G.card.w / 2; G.oy = top + hh - hs * 0.5;
      px('--hs', hs); px('--hh', hh); px('--ch', G.card.h); px('--b', hs * 1.15); G.B = hs * 1.15;
      items.forEach(function (o) { o.card.style.left = G.card.x.toFixed(1) + 'px'; o.card.style.top = top.toFixed(1) + 'px'; });
      /* المشي: من برا حرف الشاشة لحد مكانه على قوس الكوكب، بعدد خطوات صحيح */
      G.reach = Math.max(1, Math.ceil(Math.asin(Math.min(0.94, (W - G.man - G.dx + body * 0.62) / R)) * R / (st / 2))) * st / 2;
      land.textContent = ''; var span = Math.asin(Math.min(1, (W + 200) / 2 / R + Math.min(desk ? 0.3 : 0.12, 900 / R))) / RAD + Math.min(3, 200 / R / RAD), f0 = document.createDocumentFragment(), gapA = 32 / R / RAD;
      for (var a = -span; a < span; a += gapA) { var d = document.createElement('i'); d.className = 'sx__dot'; d.style.setProperty('--a', a.toFixed(2) + 'deg'); f0.appendChild(d); }
      land.appendChild(f0);
    };

    /* ── الحالة ── */
    var s = { u: -9, us: null, D: 0, g: 0, px: 0, py: 0, mx: 0, my: 0, tO: 0, tC: 0, tE: 0, t: 0, swap: false }, st0 = 0, want = -1, posed = '', fin = false;
    var auto = { on: true, k: -1, t: 0 };
    var travel = function (u, d) { var y = st0 + u * G.H; if (M.lenis) M.lenis.scrollTo(y, { duration: d || 1.1, force: true }); else window.scrollTo({ top: y, behavior: 'smooth' }); };
    var choose = function (k) {
      if (want === k) return; var old = items[want]; s.swap = !!old && k >= 0; want = k; s.tO = s.tC = 0;
      if (old) { old.li.classList.remove('is-sel'); old.btn.setAttribute('aria-expanded', 'false'); if (old.card.contains(document.activeElement)) old.btn.focus({ preventScroll: true }); }
      if (k >= 0) { build(items[k]); build(items[k + 1]); items[k].li.classList.add('is-sel'); items[k].btn.setAttribute('aria-expanded', 'true'); HX.pulse('svc'); }
      sec.classList.toggle('has-card', k >= 0);
    };
    // الضغطة: الاختيار فورًا، والسكرول بيروح لمكانها من ورا
    var hit = function (k) { auto.on = false; choose(k); if (k >= 0 && (s.u < U.in1 || s.u > U.end)) travel(U.sel, 0.9); };
    items.forEach(function (o, k) {
      on(o.btn, 'click', function () { hit(want === k ? -1 : k); });
      on(o.card, 'pointerenter', function (e) { if (e.pointerType === 'mouse') o.hov = true; }); on(o.card, 'pointerleave', function () { o.hov = false; });
      on(o.x, 'click', function () { o.btn.focus({ preventScroll: true }); hit(-1); });
      on(o.btn, 'focus', function () { if (s.u < U.drop + 0.05 && o.btn.matches(':focus-visible')) travel(0.1); });
      on(o.li, 'keydown', function (e) { var d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (d && items[k + d] && e.target === o.btn) { e.preventDefault(); items[k + d].btn.focus({ preventScroll: true }); } });
    });
    on(stage, 'click', function (e) { if (want >= 0 && !e.target.closest('.sx-cd,.sx-t,.sx__all')) hit(-1); });
    on(document, 'keydown', function (e) { if (e.key !== 'Escape' || want < 0) return; var o = items[want]; if (o.li.contains(document.activeElement)) o.btn.focus({ preventScroll: true }); hit(-1); });
    if (fine) {
      on(stage, 'pointermove', function (e) { if (e.pointerType === 'mouse') { s.mx = e.clientX / G.W * 2 - 1; s.my = e.clientY / G.H * 2 - 1; } });
      on(stage, 'pointerleave', function () { s.mx = s.my = 0; });
    }

    /* ── الرسم ── */
    var place = function (shown) { put(man, 'rotate(' + ((G.reach - shown) / G.R / RAD).toFixed(5) + 'deg)'); };
    var pose = function () {
      var t = s.tO, c;
      if (want >= 0) {                                                        // عينه مع الكارت القديم وهو طالع، يلف يقدّم الجديد، يمسك أداة الخدمة، وبعدها يبدّل بين الاتنين
        if (s.swap && t < 0.5) return 'look-up'; if (t < 1.35) return 'head-left';
        c = (t - 1.35) % 7; return c < 4 ? 'svc-' + items[want].key : c < 6 ? 'head-left' : 'svc-idle';
      }
      if (s.u >= U.end + 0.12) return s.tE % 6 < 3.8 ? 'raise' : 'look-up-flag';
      if (s.u < U.drop && s.D < 0.4) return 'svc-idle';
      if (s.D < 1.05 || (s.tC < 0.7 && s.D > 1.8)) return 'look-up';           // بيتابع الإطارات وهي نازلة، والكارت وهو طالع
      c = s.tC % 7.5; return c < 3.2 ? 'head-left' : c < 5.4 ? 'svc-idle' : c < 6.4 ? 'look-up' : 'head-left';
    };
    var draw = function () {
      var u = s.us, g = io(s.g), tx = G.dx * (1 - g), i, end = io((u - U.end) / 0.4), dawn = io((u - U.sel) / 0.8) * 0.5 + end * 0.5;
      var hx = G.man - G.W / 2 + tx;
      put(hub, xy(hx, 0)); put(sun, 'translate3d(' + (hx - G.body * 0.7).toFixed(1) + 'px,' + ((1 - dawn) * G.H * 0.3).toFixed(1) + 'px,0) scale(' + (0.74 + dawn * 0.26).toFixed(3) + ')', dawn * 0.9); put(warm, null, dawn); put(word, null, G.H - G.GY < 60 ? 0 : 0.42 + end * 0.5);
      /* صاحب العلم على أرض الكوكب طول الوقت. لما كارت يتفتح بياخد خطوة لورا يوسّع له وعينه عليه، ولما يتقفل بيرجعها */
      put(wrap, xy(hx, 0));
      var wk = (u - U.in0) / (U.in1 - U.in0), sg = stroll(s.g), gd = stroll(wk) * G.reach - sg * G.step;
      if (!((wk > 0 && wk < 1) || (G.step && s.g > 0 && s.g < 1) ? HX.walk('svc', gd, 0.25 + gd / G.stride, posed) : HX.stand('svc', posed, gd))) { HX.set('svc', posed); place(gd); }
      HX.light('svc', 0.36 + dawn * 0.64);
      var a1 = io((u - U.in1 + 0.03) / 0.08) * (1 - c01(s.D / 0.3)), a2 = c01((s.D - 0.55) / 0.35) * (G.desk ? 1 : 1 - c01((s.D - 1.9) / 0.25)) * (1 - c01(s.g * 5)) * (1 - end);
      [a1, a2].forEach(function (a, j) { put(says[j], 'translateY(' + ((1 - a) * 10).toFixed(1) + 'px) scale(' + (0.8 + 0.2 * back(a)).toFixed(3) + ')', a); });

      /* العنوان واللوحة والإطارات */
      var h0 = 0.2; words.forEach(function (w, j) { put(w, 'translateY(' + ((1 - out3((s.D - h0 - j * 0.09) / 0.7)) * 125).toFixed(1) + '%)', s.D > h0 ? 1 : 0); });
      put(head, G.desk ? xy(G.rack.x + (G.man + G.body * 0.36 - G.rack.x) / 2 - G.W / 2 + tx, 0) : xy(0, -14 * g), G.desk ? 1 : 1 - c01(g * 2.2));
      var hide = G.desk ? 1 : 1 - c01((g - 0.25) / 0.5); var ra = c01((s.D - 0.3) / 0.45); put(rack, xy(G.rack.x + tx, G.rack.y + (1 - out3(ra)) * 34), hide * ra);   // الخدمات بتترص من تحت لفوق (مابتعدّيش فوق بعض)، واللوحة بتبان وراهم وهي بتتملي: مفيش خانات سودا فاضية
      for (i = 0; i < N; i++) { var o = items[i], q = G.at(i), dl = (2 - i % 3) * 0.17 + (i > 2 ? 0.1 : 0), f = fall(s.D - dl); o.tx = G.rack.x + q.x + tx; o.ty = G.rack.y + q.y; put(o.tile, xy(o.tx, o.ty - f * Math.min(o.ty + G.th, G.H * 0.3)), c01((s.D - dl) / 0.14) * hide); put(slots[i], null, c01((s.D - dl - 0.3) / 0.2)); }
      put(all, 'translate3d(' + (G.all.x + tx).toFixed(1) + 'px,' + G.all.y.toFixed(1) + 'px,0) translateX(-50%)', c01((s.D - 2.15) / 0.5) * hide);

      /* الكروت */
      items.forEach(function (o) {
        var on1 = o.t > 0; if (on1 !== o.live) { o.live = on1; o.li.classList.toggle('is-live', on1); } var gone = on1 && o.out < 0.6; if (gone !== o.gone) { o.gone = gone; o.li.classList.toggle('is-out', gone); }
        if (!on1) return;
        var t = o.t, e = o.out * o.out * (3 - 2 * o.out), up = -e * (G.card.y + G.card.h + 70), fade = 1 - c01((o.out - 0.62) / 0.38), w = io(t / 0.55);
        put(o.card, xy(0, up), fade);
        // بيتبني من فوق لتحت: شباك بينزل وجواه الكارت ثابت مكانه، وخط نور على حرف البناء
        put(o.clip, 'translateY(' + ((1 - w) * 46).toFixed(2) + 'px)', w); put(o.scan, null, 0); put(o.sh, null, io((t - 0.5) / 0.7));
        o.rows.forEach(function (r, j) { var a = out3((t - 0.08 - j * 0.07) / 0.5); put(r, 'translateY(' + ((1 - a) * 16).toFixed(2) + 'px)', a); }); put(o.x, null, c01((t - 1) / 0.35));
        /* المجسم: من إطاره لحد رف الكارت، وبعدها بيتفتح ويثبت */
        var p = io(t / 0.7), sz = mix(G.pc * 0.92, G.hs, p), sx = o.tx + G.tw - 12 - G.pc / 2, sy = o.ty + (G.desk ? G.th / 2 : 10 + G.pc / 2), x = mix(sx, G.ox, p), y = mix(sy, G.oy, p) - Math.sin(Math.PI * p) * G.H * 0.05;
        var ot = o.o, mk1 = back(c01(ot / 0.7), 0.9), al = o.a, fk = mix(1 / al.k, 1.1, mk1), shut = 1 - io((ot - 0.06) / 0.2);
        put(o.ob, xy(x, y + up) + ' perspective(1100px) rotateX(' + ((-s.py * 7 + Math.sin(s.t * 0.62) * 2.2) * p).toFixed(2) + 'deg) rotateY(' + ((s.px * 9 + Math.sin(s.t * 0.8) * 8) * p + Math.sin(Math.PI * p) * -38).toFixed(2) + 'deg) scale(' + (sz / G.B).toFixed(4) + ')', c01(t / 0.07) * fade);
        put(o.art, 'scale(' + fk.toFixed(4) + ') translate(' + (-al.x * (1 - mk1)).toFixed(2) + '%,' + (-al.y * (1 - mk1) - mk1 * 2).toFixed(2) + '%)');
        put(o.img, null, shut); o.ex.forEach(function (x1) { put(x1, null, c01(shut * 2 - 1)); });
        if (o.bits.length && (ot > 0 || o.was)) { o.was = ot > 0; o.bits.forEach(function (b, j) { var bt = back(c01((ot - 0.08 - (b.fly ? j * 0.035 : 0)) / 0.75), 1.3), wb = 1 - bt; put(b.el, b.fly ? 'translate3d(' + ((b.dx * wb * 0.62 + Math.sin(s.t * 0.9 + j * 1.7) * 0.006 * bt) * G.B).toFixed(2) + 'px,' + ((b.dy * wb * 0.62 + Math.cos(s.t * 0.75 + j * 2.3) * 0.008 * bt) * G.B).toFixed(2) + 'px,' + (b.z * bt).toFixed(1) + 'px) rotate(' + (b.rz * wb + Math.sin(s.t * 0.7 + j) * 2 * bt).toFixed(2) + 'deg) scale(' + (0.45 + 0.55 * bt).toFixed(3) + ')' : 'none', b.fly ? c01((ot - 0.06 - j * 0.03) / 0.2) : c01(ot / 0.12)); }); }
      });
    };

    /* ── الساعة ── */
    var tick = function (time, delta) {
      var dt = Math.min(120, delta || 16.7), ds = dt / 1000; s.u = (window.scrollY - st0) / G.H; s.v = s.u < -0.04 ? s.u : Math.max(s.u, Math.min(U.drop + 0.02, Math.max(s.v === undefined ? s.u : s.v, s.u) + ds * 0.55)); if (s.u < U.drop + 0.02) s.u = s.v;   // G5: وقف في أول القسم؟ المشهد بيكمّل دخوله بالوقت لحد ما الخدمات تنزل
      if (s.us === null) s.us = s.u; s.us += (s.u - s.us) * (1 - Math.exp(-dt / (env.lenis ? 45 : 90))); if (Math.abs(s.u - s.us) < 0.0004) s.us = s.u;
      var fast = s.u > U.end || s.u < U.in1 ? 2.4 : 1; s.D = s.u >= U.drop ? Math.min(DEND, s.D + ds * fast) : Math.max(0, Math.min(s.D, 1.75) - ds * 1.5 * fast);
      if (s.u < U.drop || s.u >= U.end + 0.1) { if (want >= 0) choose(-1); auto.on = true; auto.k = -1; auto.t = 0; }
      else if (auto.on && s.u > -0.12 && s.D > 1.75 && !document.hidden) { var sec1 = items[want] && (items[want].card.contains(document.activeElement) || items[want].hov); if (!sec1) auto.t += ds; if (auto.t > (auto.k < 0 ? WAIT : HOLD)) { auto.t = 0; auto.k++; if (auto.k >= N) auto.on = false; choose(auto.k < N ? auto.k : -1); } }
      s.g = want >= 0 ? Math.min(1, s.g + ds / 0.75) : Math.max(0, s.g - ds / 0.75); s.t += ds; if (want >= 0) s.tO += ds; else s.tC += ds; s.tE = s.u >= U.end + 0.12 ? s.tE + ds : 0;
      var busy = 1; items.forEach(function (o, k) { if (k !== want && o.t > 0) { o.out = Math.min(1, o.out + ds / 0.6); if (o.out >= 1) { o.t = o.out = o.o = 0; } else busy = Math.min(busy, o.out); } });
      var w = items[want]; if (w) { if (w.out > 0) w.out = Math.max(0, w.out - ds / 0.45); else if (w.t > 0 || (busy > 0.4 && (!G.desk || s.g > 0.62))) w.t = Math.min(CEND, w.t + ds); if (w.t > 1.05 && w.ready) w.o = Math.min(CEND, w.o + ds); }   // خدمة تانية: القديم يطلع لفوق الأول، والجديد يبدأ يتبني وهو خارج
      if (s.D > 1.6 && !s.pre) { s.pre = true; items.forEach(function (o, k) { setTimeout(function () { if (made.length) build(o); }, 150 * k); }); }
      var ez = 1 - Math.exp(-dt / 220); s.px += (s.mx - s.px) * ez; s.py += (s.my - s.py) * ez; if (Math.abs(s.mx - s.px) + Math.abs(s.my - s.py) < 0.004) { s.px = s.mx; s.py = s.my; }
      posed = pose(); draw();
    };
    var live = false, run = function (go) { if (go === live) return; live = go; sec.classList.toggle('is-near', go); if (go) { s.us = null; gsap.ticker.add(tick); } else gsap.ticker.remove(tick); };
    var fit = function () { measure(); s.us = null; tick(0, 0.01); };

    /* ── التشغيل ── */
    measure();
    HX.start('svc', 'svc-idle'); HX.walker('svc', { top: 'furl', place: function (shown) { place(shown); }, ready: function () { if (live) measure(); } });
    var tr = ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: function (self) { run(self.isActive); }, onRefresh: function (self) { st0 = self.start + stage.offsetHeight; if (self.isActive) run(true); fit(); } });
    st0 = tr.start + stage.offsetHeight; s.u = (window.scrollY - st0) / G.H; if (s.u >= U.sel) s.D = DEND; run(tr.isActive); fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (made.length) fit(); });

    return function () {
      run(false); tr.kill(); choose(-1); offs.forEach(function (f) { f(); }); HX.reset('svc'); made.forEach(function (e) { e.remove(); }); made = []; urls.forEach(function (u) { URL.revokeObjectURL(u); });
      var wipe = function (e) { e.style.transform = ''; e.style.opacity = ''; e._t = e._o = undefined; };
      items.forEach(function (o) { o.li.classList.remove('is-live', 'is-sel', 'is-out'); o.li.removeAttribute('style'); o.btn.disabled = true; o.btn.setAttribute('aria-expanded', 'true'); o.x.hidden = true; [o.tile, o.card, o.clip, o.inn, o.scan, o.sh, o.x, o.ob, o.art, o.shut, o.img].concat(o.rows).forEach(wipe); o.card.style.left = o.card.style.top = ''; });
      [hub, wrap, man, word, rack, head, sun, warm, all].concat(words, says, slots).forEach(wipe); head.style.top = ''; land.textContent = ''; sec.classList.remove('has-card', 'is-stack', 'is-tight', 'is-near'); sec.removeAttribute('style'); sec.classList.add('is-3d');
    };
  });
})();
