/* مَعْلَم — المشترك في الجولة 6: سما النجوم والشهب في كل المشاهد (بتشتغل وهي ظاهرة بس)، والبانر والهيدر تحته. الشكل: css/r6-shared.css */
(function () {
  'use strict';
  var root = document.documentElement, bn = document.querySelector('.bn'), hdr = document.getElementById('hdr');

  /* ───────── البانر: الهيدر بينزل تحته بالظبط، وبيرجع لمكانه مع السكرول ───────── */
  var bh = 0, last = -1;
  var place = function () { var v = Math.max(0, bh - Math.max(0, window.scrollY)); if (v !== last) { last = v; bn.classList.toggle('is-out', v === 0); hdr.style.setProperty('--hy', v + 'px'); } };
  var size = function () { bh = bn && !root.classList.contains('bn-off') ? bn.offsetHeight : 0; last = -1; place(); };
  if (bn && hdr) {
    size(); window.addEventListener('scroll', place, { passive: true }); window.addEventListener('resize', size);
    bn.querySelector('.bn__x').addEventListener('click', function () {
      root.classList.add('bn-off'); try { sessionStorage.setItem('malam-bn', '1'); } catch (e) {}
      size(); if (window.ScrollTrigger) ScrollTrigger.refresh(); var l = document.querySelector('.hdr__logo'); if (l) l.focus({ preventScroll: true });
    });
  }

  /* ───────── السما ───────── */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.r6on = e.isIntersecting; }); var own = all.some(function (x) { return x.r6on && !x.r6w; }); all.forEach(function (x) { x.classList.toggle('is-run', !!x.r6on && !(x.r6w && own)); }); }) : null, n = 0, all = [];   // السما العامة بتسكت لما المشهد اللي ظاهر عنده سماه هو
  var sky = function (box, first) {
    if (box.querySelector(':scope > .r6s')) return;
    var s = document.createElement('span'), k = n++ % 3; s.className = 'r6s'; s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<span class="r6s__f"></span><span class="r6s__f"></span><span class="r6s__m" style="--x:' + [78, 92, 66][k] + '%;--t:8s;--dl:' + (1.2 + k * 0.7) + 's"></span><span class="r6s__m" style="--x:' + [52, 60, 98][k] + '%;--l:120px;--t:11s;--dl:' + (4.6 + k * 0.6) + 's"></span><span class="r6s__m" style="--x:' + [104, 40, 84][k] + '%;--l:210px;--t:15s;--dl:' + (7.4 + k) + 's"></span>';
    if (first) box.insertBefore(s, box.firstChild); else box.appendChild(s); s.r6w = box.classList.contains('world'); all.push(s); if (io) io.observe(s);
  };
  document.querySelectorAll('.world,.pf__stars,.ih__stars,.wk-stars,.ab__stars,.sv-stars,.sx__stars,.hw__stars,.cf__stars:not(.cf__stars--b),.st-sky,.yr__st').forEach(function (b) { sky(b); });
  document.querySelectorAll('.cp__sky').forEach(function (b) { sky(b); });

  /* ───────── القسم اللي برّه الشاشة حركته بتقف (الكلاس في css/r8.css) ───────── */
  if ('IntersectionObserver' in window) { var away = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('is-away', !e.isIntersecting); }); }, { rootMargin: '12% 0px' }); document.querySelectorAll('main section').forEach(function (s) { if (!s.querySelector('section')) away.observe(s); }); }

  /* ───────── الصور بتتفك وتجهز قبل ما قسمها يوصل بشاشة ونص، فالسكرول مايقفش عندها ───────── */
  if ('IntersectionObserver' in window && window.HTMLImageElement && HTMLImageElement.prototype.decode) {
    var pre = new IntersectionObserver(function (es) { es.forEach(function (e) {
      if (!e.isIntersecting) return; pre.unobserve(e.target); var q = Array.prototype.slice.call(e.target.querySelectorAll('img')), nx = function () { var i = q.shift(); if (!i) return; if (!i.getAttribute('src') || !i.offsetWidth) { nx(); return; } i.loading = 'eager'; i.decode().then(nx, nx); }; nx(); nx();
    }); }, { rootMargin: '0px 0px 160% 0px' });
    var go = function () { document.querySelectorAll('main > *').forEach(function (s) { pre.observe(s); }); };
    if (document.readyState === 'complete') setTimeout(go, 600); else window.addEventListener('load', function () { setTimeout(go, 600); });
  }
})();
