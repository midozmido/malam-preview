/* مَعْلَم — الأعمال (الجولة 4): تبويبات، كروت بتزيد صف صف مع السكرول في كل تبويب، ونافذة لكل عمل.
   إضافة عمل جديد = <li class="wc"> في works.html (أو سطر في build2.py). فيديو للعمل = data-video="رابط" على الـli وهيظهر أول حاجة في النافذة. */
(function () {
  'use strict';
  var M = window.MALAM, sec = document.querySelector('.wt, .sv-wk'), tabs = sec && sec.classList.contains('wt'); if (!M || !sec) return;
  var $ = M.$, $$ = M.$$, root = document.documentElement, calm = function () { return M.reduce.matches || !window.gsap; };
  var cards = $$('.wc', sec), btns = $$('button[data-f]', sec), ind = $('.wt__ind', sec), none = $('.wt__none', sec), more = $('.wt__more', sec), live = $('.sr', sec), say = $('.wt__say span', sec), tag = $('.wt__say', sec);
  var STEP = +$('.wt__grid', sec).getAttribute('data-step') || 3, FIRST = cards.length, tab = 'all', shown = 0, poseT = 0, LINE = tabs ? say.textContent : '';
  var list = function () { return cards.filter(function (c) { return tab === 'all' || c.getAttribute('data-svc') === tab; }); };

  var ein = null;
  function enter(els) {
    if (!els.length || calm()) return;
    var go = function (a) { a.forEach(function (c) { c.classList.add('is-enter'); }); gsap.fromTo(a, { y: 74, rotationX: 13, scale: 0.94, opacity: 0, transformOrigin: '50% 100%' }, { y: 0, rotationX: 0, scale: 1, opacity: 1, duration: 0.95, ease: 'power3.out', stagger: 0.1, overwrite: true, clearProps: 'transform,opacity', onComplete: function () { a.forEach(function (c) { c.classList.remove('is-enter'); }); } }); }, H = window.innerHeight, now = [], later = [];
    if (ein) ein.disconnect(); if (!window.IntersectionObserver) { go(els); return; }
    // كل الكروت محجوز مكانها من الأول (مفيش نطّة تحتها)، وكل كارت بيدخل لما يوصل للشاشة
    ein = new IntersectionObserver(function (es) { var a = es.filter(function (x) { return x.isIntersecting; }).map(function (x) { ein.unobserve(x.target); return x.target; }); if (a.length) go(a); }, { rootMargin: '0px 0px 4% 0px' });
    els.forEach(function (c) { var t = c.getBoundingClientRect(); (t.top < H && t.bottom > 0 ? now : later).push(c); });
    if (now.length) go(now); if (later.length) { gsap.set(later, { opacity: 0 }); later.forEach(function (c) { ein.observe(c); }); }
  }
  // الصف الجاي بيتحط أول ما آخر الكروت يقرّب من الشاشة
  function grow(n) {
    var all = list(), next = all.slice(shown, shown + n); if (!next.length) return false;
    next.forEach(function (c) { c.hidden = false; }); shown += next.length; enter(next);
    if (window.ScrollTrigger) ScrollTrigger.refresh(); return true;
  }
  function near() { return more.getBoundingClientRect().top < window.innerHeight * 1.02; }
  function place(b) { ind.style.width = b.offsetWidth + 'px'; ind.style.transform = 'translateX(' + b.offsetLeft + 'px)'; }
  function act(pose, line, back) {
    if (say.textContent !== line) say.textContent = line; if (!window.HX) return; clearTimeout(poseT); HX.set('tabs', pose);
    if (back) poseT = setTimeout(function () { HX.set('tabs', 'tabs'); }, 1900);
  }
  function pick(f, first) {
    var b = btns.filter(function (x) { return x.getAttribute('data-f') === f; })[0]; tab = f; shown = 0;
    btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); place(b);
    cards.forEach(function (c) { c.hidden = true; }); var n = list().length; none.hidden = n > 0; grow(FIRST);
    if (first) return;
    live.textContent = n ? b.textContent + ': ' + n : $('span', none).textContent; act(n ? 'show' : 'think', n ? LINE : 'هالمكان لسه فاضي', n > 0);
    // التبويبات لازقة فوق والزائر نازل في الكروت: بنرجّعه لأول الكروت الجديدة
    var bar = $('.wt__bar', sec), y = $('.wt__grid', sec).getBoundingClientRect().top - bar.getBoundingClientRect().bottom;
    if (y < 0) { y = window.scrollY + y - 24; if (M.lenis) M.lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); }
    var s = $('.wt__bar', sec); if (s.scrollWidth > s.clientWidth) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm() ? 'auto' : 'smooth' });
  }
  if (tabs) {   // التبويبات والكروت اللي بتزيد في صفحة الأعمال بس. صفحات الخدمات كروتها ظاهرة كلها
  btns.forEach(function (b) { b.addEventListener('click', function () { var f = b.getAttribute('data-f'); if (f !== tab) pick(f); }); });
  $('.wt__all', sec).addEventListener('click', function () { pick('all'); btns[0].focus({ preventScroll: true }); });
  // N5: works.html#f=ads بيفتح الصفحة على الخدمة دي ويوصّل الزائر للكروت
  var want = function () { var f = (location.hash.match(/^#f=(\w+)$/) || [])[1]; return btns.some(function (b) { return b.getAttribute('data-f') === f; }) ? f : ''; };
  var seat = function () { if (!want()) return; var y = $('.wt__h', sec).getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.16; if (M.lenis) M.lenis.scrollTo(y, { duration: 1.4 }); else window.scrollTo(0, y); };
  pick(want() || 'all', true); M.onIntro(function () { setTimeout(seat, 500); }); window.addEventListener('hashchange', function () { if (want()) { pick(want()); seat(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place($('[aria-pressed="true"]', sec)); });
  window.addEventListener('resize', function () { place($('[aria-pressed="true"]', sec)); });
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) { var go = function () { if (near() && grow(STEP)) setTimeout(go, 380); }; go(); } }, { rootMargin: '0px 0px 4% 0px' }).observe(more);
  else while (grow(STEP)) { /* متصفح قديم: كله مرة واحدة */ }

  }

  /* ───────── النافذة ───────── */
  var dlg = $('.wd'), can = dlg && typeof dlg.showModal === 'function'; if (!can) return;
  var box = $('.wd__main', dlg), strip = $('.wd__thumbs', dlg), from = null, busy = false, keep = false, media = [], cur = 0;
  function make(m) {
    if (m.v) { var v = document.createElement('video'); v.src = m.v; v.controls = true; v.playsInline = true; v.preload = 'metadata'; return v; }
    if (m.q) return m.q.cloneNode(true);
    var i = new Image(); i.src = m.s; i.width = m.w; i.height = m.h; i.alt = m.t; i.decoding = 'async'; return i;
  }
  function show(k) {
    if (k === cur && box.firstChild) return; var old = box.lastElementChild, el = make(media[k]), dir = k > cur ? -1 : 1; cur = k; box.appendChild(el);
    $$('button', strip).forEach(function (b, i) { b.setAttribute('aria-current', i === k ? 'true' : 'false'); });
    if (!old) return el; if (calm()) { old.remove(); return el; }
    gsap.to(old, { x: 60 * dir, opacity: 0, duration: 0.35, ease: 'power2.in', onComplete: function () { old.remove(); } }); gsap.fromTo(el, { x: -90 * dir, rotationY: -10 * dir, opacity: 0 }, { x: 0, rotationY: 0, opacity: 1, duration: 0.75, delay: 0.12, ease: 'power3.out' });
    return el;
  }
  /* بيملا النافذة من الكارت نفسه: كل h4 في تفاصيله بيبقى فصل، و«متى» بتطلع تحت الاسم */
  var vis = $('.wd__visit', dlg), inn = $('.wd__in', dlg), amb = $('.wd__amb', dlg), story = $('.wd__story', dlg), wall = $('.wd__wall', dlg), nav = $$('.wd__nav button', dlg), io = null;
  /* J11: ملخص 6 سطور جنب الصور. الأسعار من المتاجر نفسها وهي لايف (31/12/2026)، واللي مانعرفوش مابيتكتبش */
  var FROM = { 'w-jahram': 'تبدأ من 190 ر.س تقريبا', 'w-thulath': 'تبدأ من 119 ر.س تقريبا', 'w-elite': 'تبدأ من 65 ر.س تقريبا' }, NOAME = { 'case-2': 1, 'case-3': 1 };
  var HOW = { web: ['صممناه في Figma أول، وبعد الاعتماد بنيناه.', 'خفيف وسريع، ومرتب على الجوال والتابلت واللابتوب.'], brand: ['بدأنا بالشعار، وبعد الاعتماد طبقناه على كل شي.', 'ملفات جاهزة للطباعة والشاشات.'], social: ['ثبتنا القالب أول، وبعد الاعتماد كملنا الباقي.', 'مقاسات تناسب كل منصة.'], ads: ['الخطة والتتبع أول، وبعدها الإطلاق.', 'تقرير دوري مفهوم.'] };
  function sums(li) {
    var d = $('.wc__d', li), parts = {}, key = '', svc = li.getAttribute('data-svc'), rows = [], h = HOW[svc] || HOW.web, first = '', chips = [];
    Array.prototype.forEach.call(d.children, function (n) { if (n.tagName === 'H4') { key = n.textContent.trim(); return; } if (n.tagName === 'P' && !parts[key]) parts[key] = n.textContent.trim(); if (n.tagName === 'UL') chips = Array.prototype.map.call(n.children, function (x) { return x.textContent.trim(); }); });
    first = parts['وش سوينا'] || $('.wc__t > span', li).textContent.trim();
    rows.push(['المشروع', first], ['العميل', NOAME[li.id] ? 'ما ذكرنا اسم العميل بناء على طلبه.' : $('h3', li).textContent.trim()]);
    if (FROM[li.id]) rows.push(['الأسعار', FROM[li.id]]); if (chips.length) rows.push([svc === 'web' ? 'وش فيه' : 'وش يشمل', chips.slice(0, 3).join('، ')]);
    rows.push(['الخطوات', h[0]], [svc === 'web' ? 'الأداء' : 'التسليم', h[1]]); return rows.slice(0, 6);
  }
  var sum = document.createElement('dl'); sum.className = 'wd__sum'; $('.wd__t', dlg).insertAdjacentElement('afterend', sum);
  function cover(li) { var q = $('.wq', li), i; if (q) return q.cloneNode(true); i = new Image(); i.src = $('.wc__pan img', li).getAttribute('src'); i.alt = ''; return i; }
  function beside(li, d) { var all = list(), k = all.indexOf(li); if (k < 0) { all = cards; k = all.indexOf(li); } return all[(k + d + all.length) % all.length]; }
  function fill(li) {
    var a = $('.wc__a', li), g = a.getAttribute('data-g'), vid = li.getAttribute('data-video'), go = $('.wd__go', dlg), ch = null, when = ''; from = li;
    media = (vid ? [{ v: vid }] : []).concat(g ? JSON.parse(g) : [{ q: $('.wq', li) }]); box.innerHTML = strip.innerHTML = story.innerHTML = wall.innerHTML = amb.innerHTML = ''; cur = 0; amb.appendChild(cover(li));
    if (media.length > 1) media.forEach(function (m, i) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', (m.t || 'فيديو') + ' ' + (i + 1)); if (m.m) { var t = new Image(); t.src = m.m; t.alt = ''; b.appendChild(t); } b.addEventListener('click', function () { show(i); }); strip.appendChild(b); });
    $('.wd__tag', dlg).textContent = $('.wc__tag', li).textContent; $('.wd__h', dlg).textContent = $('h3', li).textContent; $('.wd__t', dlg).textContent = $('.wc__t > span', li).textContent;
    Array.prototype.forEach.call($('.wc__d', li).children, function (n) {
      if (n.tagName === 'H4') { if (n.textContent.trim() === 'متى') { ch = null; when = 1; return; } ch = document.createElement('li'); var h = document.createElement('h3'); h.textContent = n.textContent; ch.appendChild(h); story.appendChild(ch); } else if (ch) ch.appendChild(n.cloneNode(true)); else if (when === 1) when = n.textContent;
    });
    sum.innerHTML = ''; sums(li).forEach(function (r) { var w = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = r[0]; v.textContent = r[1]; w.appendChild(t); w.appendChild(v); sum.appendChild(w); });
    $('.wd__when', dlg).textContent = when || ''; story.style.setProperty('--n', Math.min(4, story.children.length));
    // الصورة العريضة بتاخد الصف كله، ولو فضلت واحدة لوحدها في الآخر بتاخده برضه
    var rest = media.slice(1).filter(function (m) { return m.s; }), left = 0;
    rest.forEach(function (m, i) { var im = make(m), up = m.h > m.w * 1.2, nx = rest[i + 1], wide = !up && (m.w / m.h > 1.7 || (left % 2 === 0 && (!nx || nx.h > nx.w * 1.2))); im.loading = 'lazy'; if (up) im.className = 'is-up'; if (wide && left % 2 === 0) { im.className = 'is-wide'; im.style.setProperty('--ar', Math.max(1.6, m.w / m.h).toFixed(3)); } else left++; wall.appendChild(im); });
    nav.forEach(function (b) { var o = beside(li, +b.getAttribute('data-d')), c = $('.wd__cov', b); c.innerHTML = ''; c.appendChild(cover(o)); $('b', b).textContent = $('h3', o).textContent; });
    go.href = a.getAttribute('data-go') || 'compass.html#q=' + ({ ads: 1, web: 2, brand: 3, social: 4, video: 5 }[li.getAttribute('data-svc')] || 6); $('span', go).textContent = a.getAttribute('data-got') || 'نفّذ عمل مشابه'; vis.hidden = !li.getAttribute('data-visit'); if (!vis.hidden) vis.href = li.getAttribute('data-visit'); inn.scrollTop = 0; history.replaceState(null, '', '#' + li.id);
    // الفصول والصور بتطلع أول ما توصلها وانت نازل
    if (io) io.disconnect(); if (calm() || !window.IntersectionObserver) return;
    io = new IntersectionObserver(function (es) { var k = 0; es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.remove('is-wait'); gsap.fromTo(e.target, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.95, delay: 0.11 * k++, ease: 'power3.out', clearProps: 'transform,opacity' }); }); }, { root: inn, rootMargin: '0px 0px -8% 0px' });
    $$('li', story).concat($$('img', wall), nav).forEach(function (el) { if (el.closest('.chips')) return; el.classList.add('is-wait'); io.observe(el); });
  }
  function bits() { return [$('.wd__tag', dlg), $('.wd__h', dlg), $('.wd__t', dlg), sum, $('.wd__when', dlg), $('.wd__go', dlg), vis]; }
  // لقطة الافتتاح: الجو بيهدى من قريب، والصورة بتطلع من مكان الكارت (أو من الجنب) لمكانها بميلة خفيفة، والكلام وراها
  function enterDlg(el, r, side) {
    var t = el.getBoundingClientRect(), seen = r && r.width && r.bottom > 0 && r.top < window.innerHeight && t.width;
    gsap.fromTo(amb, { scale: 1.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.7, ease: 'power2.out' });
    gsap.fromTo(el, seen ? { x: r.left + r.width / 2 - t.left - t.width / 2, y: r.top + r.height / 2 - t.top - t.height / 2, scale: r.width / t.width, rotationY: 0, opacity: 0.4 } : { x: -130 * (side || 0), y: side ? 0 : 60, scale: 0.9, rotationY: -16 * (side || 0), opacity: 0 }, { x: 0, y: 0, scale: 1, rotationY: 0, opacity: 1, duration: 1.15, ease: seen ? 'power3.inOut' : 'power3.out' });
    gsap.fromTo($('.wd__halo', dlg), { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 1.4, delay: 0.45, ease: 'power2.out' });
    gsap.fromTo(bits(), { y: 52, opacity: 0 }, { y: 0, opacity: 1, duration: 0.95, delay: seen ? 0.55 : 0.2, stagger: 0.085, ease: 'power3.out', clearProps: 'transform,opacity' });
    if (strip.children.length) gsap.fromTo(strip.children, { y: 26, opacity: 0 }, { y: 0, opacity: 0.55, duration: 0.6, delay: 0.85, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' });
  }
  function open(li, stay) {
    if (dlg.open || busy) return; keep = !!stay; dlg.showModal(); fill(li); root.classList.add('wd-lock'); if (M.lenis) M.lenis.stop(); $('.wd__x', dlg).focus({ preventScroll: true });
    var el = show(0); if (calm()) return;
    gsap.fromTo(inn, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power1.out' }); enterDlg(el, $('.wc__pic', li).getBoundingClientRect());
  }
  function hop(d) {
    if (busy) return; var to = beside(from, d), swap = function () { fill(to); while (to.hidden && grow(STEP)) { /* الكارت يبقى جاهز ورا النافذة */ } var el = show(0); $('.wd__x', dlg).focus({ preventScroll: true }); busy = false; return el; };
    if (calm()) { swap(); return; } busy = true;
    gsap.to(inn, { opacity: 0, duration: 0.3, ease: 'power1.in', onComplete: function () { var el = swap(); gsap.to(inn, { opacity: 1, duration: 0.4, ease: 'power1.out' }); enterDlg(el, null, d); } });
  }
  nav.forEach(function (b) { b.addEventListener('click', function () { hop(+b.getAttribute('data-d')); }); });
  function close() {
    if (!dlg.open || busy) return; busy = true; var end = function () { dlg.close(); if (io) io.disconnect(); box.innerHTML = amb.innerHTML = wall.innerHTML = ''; root.classList.remove('wd-lock'); if (M.lenis) M.lenis.start(); history.replaceState(null, '', location.pathname + location.search); busy = false; if (from && !keep) { var r0 = from.getBoundingClientRect(); if (r0.bottom < 0 || r0.top > window.innerHeight) from.scrollIntoView({ block: 'center' }); $('.wc__a', from).focus({ preventScroll: true }); } };
    if (calm()) return end();
    var el = box.lastElementChild, r = from && $('.wc__pic', from).getBoundingClientRect(), t = el.getBoundingClientRect(), back = t.bottom > 0 && r && r.width && r.bottom > 0 && r.top < window.innerHeight;
    gsap.to(el, back ? { x: '+=' + (r.left + r.width / 2 - t.left - t.width / 2), y: '+=' + (r.top + r.height / 2 - t.top - t.height / 2), scale: r.width / t.width, duration: 0.5, ease: 'power3.inOut' } : { y: 50, scale: 0.94, duration: 0.4, ease: 'power2.in' });
    gsap.to(inn, { opacity: 0, duration: 0.32, delay: 0.2, ease: 'power1.in', onComplete: function () { end(); gsap.set(inn, { clearProps: 'opacity' }); } });
  }
  sec.addEventListener('click', function (e) { var a = e.target.closest('.wc__a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); e.stopPropagation(); open(a.closest('.wc')); });
  // شاشة المشهد في صفحة المواقع بتفتح نافذة العمل اللي عليها، والقفل بيسيب الزائر مكانه
  $$('.sv-scr').forEach(function (a) { a.addEventListener('click', function (e) { var li = document.getElementById(a.getAttribute('href').slice(1)); if (!li) return; e.preventDefault(); e.stopPropagation(); open(li, true); }); });
  // J11: أي حتة فاضية بتقفل النافذة. الصور والكلام والزراير لأ، والتحديد بالماوس مايقفلش
  inn.addEventListener('click', function (e) { if (e.target.closest('button,a,img,video,.wq,h2,h3,p,dl,ul,.wd__tag') || String(window.getSelection())) return; close(); });
  $('.wd__x', dlg).addEventListener('click', close); dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
  dlg.addEventListener('keydown', function (e) { if (media.length < 2) return; if (e.key === 'ArrowLeft') show((cur + 1) % media.length); if (e.key === 'ArrowRight') show((cur + media.length - 1) % media.length); });
  var x0 = null; box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true }); box.addEventListener('touchend', function (e) { if (x0 === null || media.length < 2) return; var d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 46) show((cur + (d > 0 ? 1 : media.length - 1)) % media.length); });
  function hash() { var id = decodeURIComponent(location.hash.slice(1)), li = id && cards.filter(function (c) { return c.id === id; })[0]; if (!li) return; while (li.hidden && grow(STEP)) { /* لحد ما الكارت يبان */ } li.scrollIntoView({ block: 'center' }); open(li); }
  window.addEventListener('hashchange', hash); M.onIntro(function () { setTimeout(hash, 700); });

  /* ───────── الحركة ───────── */
  M.feature(function (env) {
    var c = env.c, off = []; if (c.reduce) { if (tag) tag.classList.add('is-on'); return; }
    if (tabs) {
    if (window.HX) { HX.start('tabs', 'tabs'); HX.light('tabs', 0.8); }
    var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: $('.wt__top', sec), start: 'top bottom', end: 'top 30%', scrub: env.lenis ? true : 0.4 } });
    tl.fromTo($('.wt__glow', sec), { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1 }, 0).fromTo($('.wt__ball', sec), { y: 70 }, { y: 0 }, 0).fromTo($('.wt__me', sec), { y: function () { return $('.wt__top', sec).offsetHeight * 0.95; } }, { y: 0, ease: 'sine.out' }, 0).fromTo(tag, { y: 70 }, { y: 0 }, 0);
    ScrollTrigger.create({ trigger: $('.wt__top', sec), start: 'top 55%', end: 'bottom top', toggleClass: { targets: tag, className: 'is-on' } });
    }
    if (c.desk && c.fine) {
      // الكارت بيميل ناحية الماوس، والصورة جواه بتتحرك عكسه
      var hot = null, mv = function (e) { var a = e.target.closest && e.target.closest('.wc__a'); if (hot && hot !== a) { hot.style.setProperty('--rx', '0deg'); hot.style.setProperty('--ry', '0deg'); } hot = a; if (!a) return; var r = a.getBoundingClientRect(); a.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 11 + 'deg'); a.style.setProperty('--rx', -((e.clientY - r.top) / r.height - 0.5) * 9 + 'deg'); a.style.setProperty('--qx', -((e.clientX - r.left) / r.width - 0.5) * 16 + 'px'); a.style.setProperty('--qy', -((e.clientY - r.top) / r.height - 0.5) * 14 + 'px'); };
      sec.addEventListener('pointermove', mv, { passive: true }); sec.addEventListener('pointerleave', mv); off.push(function () { sec.removeEventListener('pointermove', mv); sec.removeEventListener('pointerleave', mv); if (hot) hot.removeAttribute('style'); });
    }
    return function () { off.forEach(function (f) { f(); }); clearTimeout(poseT); if (window.HX) HX.reset('tabs'); };
  });
})();
