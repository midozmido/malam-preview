/* مَعْلَم — التصميم الأول: كود الصفحات الداخلية.
   فلتر الأعمال، بوصلة القرار، فورم التواصل، نسخ الرابط والطباعة: شغالين من غير GSAP.
   والحركة (علامة السؤال، إبرة البوصلة، قرص المواسم) بتتسجل في MALAM.feature وبتشتغل جوه نظام الحركة المشترك. */
(function () {
  'use strict';
  var M = window.MALAM; if (!M) return;
  var $ = M.$, $$ = M.$$;
  var WA = 'https://wa.me/966551706099';
  var refresh = function () { if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh(); };
  var canAnim = function () { return typeof gsap !== 'undefined' && !M.reduce.matches && document.documentElement.classList.contains('mo'); };

  /* ───────── رسالة صغيرة تحت (بعد نسخ الرابط) ───────── */
  var toast = $('.toast'), toastT = 0;
  function say() {
    if (!toast) return;
    toast.classList.add('is-on'); clearTimeout(toastT);
    toastT = setTimeout(function () { toast.classList.remove('is-on'); }, 2200);
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, no) {
      var t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); ok(); } catch (err) { no(err); }
      document.body.removeChild(t);
    });
  }
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () { copy(location.href).then(say, function () {}); });
  });
  $$('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });

  /* ───────── صفحة مفتوحة على قسم (legal.html#terms): أول فتحة من غير كاش كانت بتقف فوق ─────────
     حساب ScrollTrigger وقت التحميل بيلغي نزول المتصفح للقسم. بعد التحميل لو لسه في أول الصفحة ومحدش لمس حاجة، بننزل إحنا. */
  (function () {
    var t = null, touched = false;
    try { t = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (err) {}
    if (!t) return;
    ['wheel', 'touchstart', 'mousedown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { touched = true; }, { passive: true, once: true }); });
    var land = function () {
      if (touched || window.scrollY > 2 || t.getBoundingClientRect().top < window.innerHeight * 0.3) return;
      if (M.lenis) M.lenis.scrollTo(t, { immediate: true, force: true }); else t.scrollIntoView();
    };
    window.addEventListener('load', function () { [80, 500, 1300].forEach(function (ms) { setTimeout(land, ms); }); });
  })();

  /* ───────── الأعمال: فلتر الخدمة ───────── */
  var filt = $('.filt');
  if (filt) {
    var cases = $$('.case'), empty = $('.filt__empty'), fbtns = $$('button[data-f]', filt);
    var applyFilter = function (f) {
      var n = 0;
      cases.forEach(function (c) { var show = f === 'all' || c.getAttribute('data-svc') === f; c.hidden = !show; if (show) n++; });
      fbtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-f') === f ? 'true' : 'false'); });
      if (empty) empty.hidden = n > 0;
      refresh();
    };
    fbtns.forEach(function (b) { b.addEventListener('click', function () { applyFilter(b.getAttribute('data-f')); }); });
    var reset = empty && $('button', empty);
    if (reset) reset.addEventListener('click', function () { applyFilter('all'); if (fbtns[0]) fbtns[0].focus(); });
  }

  /* ───────── بوصلة القرار ─────────
     خطوة 1: حيرة أو اتنين. خطوة 2: وضعكم اليوم. خطوة 3: نتيجة أول حيرة، والاختيارات بتتكتب في الرابط بس (#q=1,3&s=2). */
  var cmp = $('.cmp'), stage = cmp && $('.cmp__stage', cmp);
  if (stage) (function () {
    var steps = $$('.cmp__step', stage), count = $('.cmp__count', stage), pips = $$('.cmp__pips i', stage);
    var opts1 = $$('.cmp__opt[data-q]', stage), opts2 = $$('.cmp__opt[data-s]', stage);
    var next1 = $('[data-next="2"]', stage), next2 = $('[data-next="3"]', stage);
    var out = $('.cmp__out', stage), bank = $('.cmp__bank', cmp), line = $('.cmp__stageline', stage);
    var q = [], s = 0;
    var label = function (b) { var t = ''; if (!b) return t; Array.prototype.forEach.call(b.childNodes, function (n) { if (n.nodeType === 3) t += n.textContent; }); return t.trim(); };
    var byQ = function (n) { return opts1.filter(function (b) { return +b.getAttribute('data-q') === n; })[0]; };
    var byS = function (n) { return opts2.filter(function (b) { return +b.getAttribute('data-s') === n; })[0]; };

    function paint() {
      opts1.forEach(function (b) { b.setAttribute('aria-pressed', q.indexOf(+b.getAttribute('data-q')) > -1 ? 'true' : 'false'); });
      opts2.forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-s') === s ? 'true' : 'false'); });
      if (next1) next1.disabled = !q.length;
      if (next2) next2.disabled = !s;
    }
    function result() {
      var old = $('.res', out); if (old) bank.appendChild(old);
      var r = document.getElementById('r' + q[0]); if (!r) return;
      var o2 = byS(s), two = $('.res__two', r), cta = $('.res__cta', r);
      if (line) line.textContent = o2 ? o2.getAttribute('data-line') || '' : '';
      if (two) two.textContent = q[1] ? 'واخترت بعد «' + label(byQ(q[1])) + '». نحطها في نفس الجلسة عشان ما تنحل وحدة على حساب الثانية.' : '';
      if (cta) cta.href = WA + '?text=' + encodeURIComponent((cta.getAttribute('data-msg') || '').replace('[خيار الخطوة 2]', label(o2)));
      out.appendChild(r);
    }
    function go(n, quiet) {
      if (n === 3) result();
      steps.forEach(function (st, i) { st.hidden = i !== n - 1; });
      if (count) count.textContent = n + ' من 3';
      pips.forEach(function (p, i) { p.classList.toggle('is-on', i < n); });
      if (!quiet || n === 3) try { history.replaceState(null, '', n === 3 ? '#q=' + q.join(',') + '&s=' + s : location.pathname + location.search); } catch (err) {}
      var st = steps[n - 1], h = st && $('h2', st);
      refresh();   // قبل النزول الناعم: التحديث بيرجّع مكان السكرول وبيلغي أي نزول شغال
      if (!quiet) {
        if (canAnim()) gsap.fromTo(st.children, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: 'power3.out', overwrite: true, clearProps: 'transform,opacity' });   // شفافية بس: visibility بتمنع الفوكس
        if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
        var top = stage.getBoundingClientRect().top;
        if (top < 0 || top > window.innerHeight * 0.5) M.scrollTo(cmp);
      }
    }
    opts1.forEach(function (b) {
      b.addEventListener('click', function () {
        var n = +b.getAttribute('data-q'), i = q.indexOf(n);
        if (i > -1) q.splice(i, 1); else if (q.length < 2) q.push(n); else q[1] = n;   // تالت اختيار بياخد مكان التاني
        paint();
      });
    });
    opts2.forEach(function (b) { b.addEventListener('click', function () { s = +b.getAttribute('data-s'); paint(); }); });
    $$('[data-next]', stage).forEach(function (b) { b.addEventListener('click', function () { if (!b.disabled) go(+b.getAttribute('data-next')); }); });
    $$('[data-back]', stage).forEach(function (b) { b.addEventListener('click', function () { go(+b.getAttribute('data-back')); }); });
    $$('[data-restart]', stage).forEach(function (b) { b.addEventListener('click', function () { q = []; s = 0; paint(); go(1); }); });

    // رابط متشارك: نرجّع الاختيارات ونفتح على النتيجة
    var m = /q=([1-6])(?:,([1-6]))?&s=([1-3])/.exec(location.hash);
    if (m) {
      q = [+m[1]]; if (m[2] && m[2] !== m[1]) q.push(+m[2]); s = +m[3];
      paint(); go(3, true);
      cmp.scrollIntoView();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { cmp.scrollIntoView(); });
    } else { paint(); go(1, true); }
  })();

  /* ───────── ابدأ: فورم تجريبي (بيتحقق وبيعرض رسالة الوصول، ومابيبعتش ولا بيخزن حاجة) ───────── */
  var frm = $('.frm');
  if (frm) (function () {
    var done = $('.st__done'), btn = $('button[type="submit"]', frm), btnText = btn && $('span', btn);
    var digits = function (v) { return v.replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[\s\-()]/g, ''); };
    var check = function (f) {
      var inp = $('input,textarea', f), err = $('.frm__err', f), v = inp.value.trim(), msg = '';
      if (!v) msg = inp.getAttribute('data-empty') || '';
      else if (inp.type === 'tel' && !/^(\+?966|00966|0)5\d{8}$/.test(digits(v))) msg = inp.getAttribute('data-bad') || '';
      f.classList.toggle('is-bad', !!msg);
      inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg;
      return !msg;
    };
    var fields = $$('.frm__f', frm);
    fields.forEach(function (f) {
      var inp = $('input,textarea', f);
      inp.addEventListener('input', function () { if (f.classList.contains('is-bad')) check(f); });
    });
    frm.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = fields.filter(function (f) { return !check(f); });
      if (bad.length) { $('input,textarea', bad[0]).focus(); return; }
      if (btn) { btn.disabled = true; if (btnText) btnText.textContent = btn.getAttribute('data-busy') || btnText.textContent; }
      setTimeout(function () {
        frm.hidden = true;
        var h = $('.st__form > h2'); if (h) h.hidden = true;
        if (done) {
          done.hidden = false;
          refresh();
          var dh = $('h3', done); if (dh) { dh.setAttribute('tabindex', '-1'); dh.focus({ preventScroll: true }); }
          // الفورم أطول من رسالة الوصول: لو العنوان بقى ورا الهيدر أو برّه الشاشة نرجّع له
          var dr = dh ? dh.getBoundingClientRect() : null;
          if (dr && (dr.top < 120 || dr.bottom > window.innerHeight)) M.scrollTo($('.st__form') || done);
          if (canAnim()) gsap.fromTo(done.children, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' });
        }
      }, 900);
    });
  })();

  /* ───────── مَعالِم السنة: اختيار الموسم في الختام بيكتب اسمه في رسالة الواتساب ───────── */
  var pick = $('.fin__pick');
  if (pick) (function () {
    var orb = $('[data-season-cta]'), base = orb && orb.getAttribute('data-msg');
    $$('button', pick).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', pick).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        if (orb && base) orb.href = WA + '?text=' + encodeURIComponent(base.replace('[اسم الموسم]', b.textContent.trim()));
      });
    });
  })();

  /* ───────── الخدمات: الفهرس اللازق، والفتح والقفل ─────────
     من غير جافاسكربت أو مع تقليل الحركة كل التفاصيل مفتوحة. غير كده: أول خدمة مفتوحة، واللي جاي على رابطها بتتفتح له. */
  var SV = (function () {
    var items = $$('[data-sv]').map(function (el) {
      var more = $('.sv__more', el);
      return { id: el.id, el: el, more: more, btn: $('.svt', el), kids: $$('.sv__label,.sv__list > li,.sv__meas,.sv__step,.sv3__d > ul > li,.sv3__m,.sv3__e > *', more), open: true, tl: null };
    });
    if (!items.length) return null;
    var six = $('.six'), links = six ? $$('a', six) : [], dot = six && $('.six__dot', six), cur = -1, last = null, going = 0, rt = 0;
    var byId = function (id) { return items.filter(function (it) { return it.id === id; })[0]; };

    // بعد ما الطول يتغير بنعيد حساب الحركة، بس نستنى أي نزول شغال يخلص عشان مانقطعوش
    function relay() {
      clearTimeout(rt);
      rt = setTimeout(function () { if (Date.now() < going) return relay(); refresh(); }, 90);
    }
    function mark(it, on) {
      it.open = on; it.el.classList.toggle('is-open', on);
      it.btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      $('.svt__o', it.btn).setAttribute('aria-hidden', on ? 'true' : 'false');
      $('.svt__c', it.btn).setAttribute('aria-hidden', on ? 'false' : 'true');
      if (on) last = it; else if (last === it) last = null;
    }
    function hide(it) { it.more.setAttribute('hidden', 'until-found'); }   // «ابحث في الصفحة» بيلاقي الكلام المقفول وبيفتحه
    function set(it, on, fast) {
      if (it.open === on) return;
      mark(it, on);
      if (it.tl) { it.tl.kill(); it.tl = null; }
      it.kids.forEach(function (k) { k._up = true; });
      if (fast || !canAnim()) {
        it.more.style.height = ''; it.more.classList.remove('is-run');
        if (typeof gsap !== 'undefined') gsap.set(it.kids, { clearProps: 'transform,opacity' });
        if (on) it.more.removeAttribute('hidden'); else hide(it);
        relay(); return;
      }
      var fresh = it.more.hasAttribute('hidden');
      it.more.removeAttribute('hidden'); it.more.classList.add('is-run');
      gsap.killTweensOf(it.kids);
      if (on) {
        if (fresh) { gsap.set(it.more, { height: 0 }); gsap.set(it.kids, { opacity: 0, y: 34 }); }
        it.tl = gsap.timeline({ onComplete: function () { it.more.classList.remove('is-run'); gsap.set(it.more, { clearProps: 'height' }); gsap.set(it.kids, { clearProps: 'transform,opacity' }); it.tl = null; relay(); } })
          .to(it.more, { height: it.more.scrollHeight, duration: 0.85, ease: 'power3.inOut' }, 0)
          .to(it.kids, { opacity: 1, y: 0, duration: 0.8, stagger: 0.055, ease: 'power3.out' }, 0.26);
      } else {
        it.tl = gsap.timeline({ onComplete: function () { hide(it); it.more.classList.remove('is-run'); gsap.set(it.more, { clearProps: 'height' }); gsap.set(it.kids, { clearProps: 'transform,opacity' }); it.tl = null; relay(); } })
          .to(it.kids, { opacity: 0, y: -14, duration: 0.3, stagger: { each: 0.02, from: 'end' }, ease: 'power2.in' }, 0)
          .to(it.more, { height: 0, duration: 0.7, ease: 'power3.inOut' }, 0.16);
      }
    }

    items.forEach(function (it, i) {
      mark(it, true);
      if (!M.reduce.matches && document.documentElement.classList.contains('mo') && i > 0 && location.hash !== '#' + it.id) { mark(it, false); hide(it); }
      it.btn.addEventListener('click', function () { set(it, !it.open); });
      it.more.addEventListener('beforematch', function () { set(it, true, true); });
    });
    last = null;

    // أي لينك على خدمة في نفس الصفحة (الفهرس، الأسئلة، الفوتر): بيفتحها، والنزول نفسه في core.js
    var toItem = function (a) {
      var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (err) { return null; }
      return u.origin === location.origin && u.pathname === location.pathname && u.hash.length > 1 ? byId(u.hash.slice(1)) : null;
    };
    document.addEventListener('click', function (e) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href*="#"]'), it = a && toItem(a); if (!it) return;
      going = Date.now() + 1900;
      set(it, true); paint(items.indexOf(it));
      if (e.detail === 0) { var h = $('h2', it.el); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }   // جاي من الكيبورد: الفوكس يكمل من الخدمة
    });
    // السهم «رجوع» بين خدمتين: المتصفح بيرجّع رقم السكرول القديم، والأطوال اتغيرت بالفتح، فبننزل على الخدمة نفسها
    window.addEventListener('hashchange', function () { var it = byId(location.hash.slice(1)); if (!it) return; going = Date.now() + 1900; set(it, true); paint(items.indexOf(it)); setTimeout(function () { M.scrollTo(it.el); }, 80); });   // 80: لينيس يقرا المكان الجديد الأول

    // Esc بيقفل الخدمة اللي الفوكس فيها، أو آخر واحدة اتفتحت لو لسه قدام العين
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || document.documentElement.classList.contains('menu-open')) return;
      var it = items.filter(function (x) { return x.open && x.el.contains(document.activeElement); })[0];
      if (!it && last) { var r = last.el.getBoundingClientRect(); if (r.bottom > 0 && r.top < window.innerHeight) it = last; }
      if (!it) return;
      set(it, false); it.btn.focus({ preventScroll: true });
      if (it.btn.getBoundingClientRect().top < 150) { going = Date.now() + 1900; M.scrollTo(it.el); }
    }, true);

    // الخدمة اللي قدام العين متعلّمة في الفهرس
    function paint(i) {
      if (i !== cur) { cur = i; links.forEach(function (a, k) { if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
      var a = links[i]; if (a && dot) dot.style.setProperty('--x', (a.offsetLeft + a.offsetWidth / 2) + 'px');
    }
    if (six && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (Date.now() < going) return;
        es.forEach(function (en) { if (en.isIntersecting) paint(items.map(function (x) { return x.el; }).indexOf(en.target)); });
      }, { rootMargin: '-44% 0px -55% 0px' });
      items.forEach(function (it) { io.observe(it.el); });
      paint(0);
      var q = $('.qidx'), fin = $('.fin'), up = false, tick = 0;
      var look = function () {
        tick = 0; var vh = window.innerHeight, on = q.getBoundingClientRect().bottom < vh * 0.42 && fin.getBoundingClientRect().top > vh * 0.6;
        if (on !== up) { up = on; six.classList.toggle('is-up', on); }
        if (going && Date.now() > going) {           // النزول من الفهرس خلص: العلامة ترجع تتبع العين
          going = 0; var y = vh * 0.45;
          items.forEach(function (it, i) { var r = it.el.getBoundingClientRect(); if (r.top <= y && r.bottom > y) paint(i); });
        }
      };
      window.addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(look); }, { passive: true });
      window.addEventListener('resize', function () { look(); paint(cur); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { paint(cur); });
      look();
    }
    return { items: items };
  })();

  /* ───────── الدرب المنقّط: خيط القصة بين الأقسام ─────────
     data-trail = نقط بالنسبة المئوية من أول الدرب لآخره. النقطة البرتقالي بتمشي عليه مع السكرول، والعلم بيتغرس في آخره. */
  function trail(box) {
    var svg = $('svg', box), run = $('.trl__dot', box), flag = $('.trl__flag', box), pts = [], dots = [], tab = [], n = 0, shown = -1, v0 = 0;
    var path = $('path', svg), g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    svg.appendChild(g); box.classList.add('is-js');
    function build() {
      var w = box.offsetWidth, h = box.offsetHeight; if (!w || !h) return;
      var src = (window.innerWidth < 1024 && box.getAttribute('data-trail-m')) || box.getAttribute('data-trail');
      pts = src.split(' ').map(function (p) { p = p.split(','); return [p[0] / 100 * w, p[1] / 100 * h]; });
      var d = 'M' + pts[0].join(' ');
      for (var i = 0; i < pts.length - 1; i++) {
        var a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c;
        d += 'C' + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + ' ' + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + ' ' + (c[0] - (e[0] - b[0]) / 6).toFixed(1) + ' ' + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + ' ' + c[0].toFixed(1) + ' ' + c[1].toFixed(1);
      }
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); path.setAttribute('d', d);
      var L = path.getTotalLength(); n = Math.max(8, Math.round(L / 13)); tab = []; g.textContent = ''; dots = []; shown = -1;
      for (var k = 0; k <= n; k++) {
        var p = path.getPointAtLength(L * k / n), o = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        o.setAttribute('cx', p.x.toFixed(1)); o.setAttribute('cy', p.y.toFixed(1)); o.setAttribute('r', 1.9); g.appendChild(o); dots.push(o); tab.push(p);
      }
      set(v0);
    }
    function set(v) {
      v0 = v; if (!tab.length) return;
      var f = v * n, i = Math.min(n - 1, Math.floor(f)), t = f - i, a = tab[i], b = tab[i + 1], on = Math.floor(f + 0.001);
      if (run) run.style.transform = 'translate3d(' + (a.x + (b.x - a.x) * t).toFixed(1) + 'px,' + (a.y + (b.y - a.y) * t).toFixed(1) + 'px,0) rotate(45deg)';
      if (run) run.style.opacity = v > 0.004 ? 1 : 0;
      if (on !== shown) { for (var k = Math.max(0, Math.min(on, shown)); k <= Math.min(n, Math.max(on, shown)); k++) dots[k].setAttribute('class', k <= on ? 'on' : ''); shown = on; }
      if (flag) flag.classList.toggle('is-up', v > 0.965);
    }
    return { box: box, build: build, set: set };
  }
  var trails = $$('.trl').map(trail);

  /* ───────── مشاهد الخدمات: لوب كل مشهد (بيشتغل بس وهو قدام العين) ───────── */
  var scenes = {
    ads: function (art) {                      // الريالات ماشية على الدروب لحد الهدف
      var rails = $$('.rail', art).map(function (p) { var L = p.getTotalLength(), t = []; for (var i = 0; i <= 90; i++) t.push(p.getPointAtLength(L * i / 90)); return t; });
      var coins = $$('.coins rect', art), px = { t: 0 }, rings = $$('.aim circle', art);
      var put = function () {
        coins.forEach(function (c, i) {
          var u = (px.t + i * 0.137 + (i % 5) * 0.21) % 1, tb = rails[i % 5], f = u * 90, k = Math.min(89, f | 0), a = tb[k], b = tb[k + 1], s = u > 0.88 ? (1 - u) / 0.12 : Math.min(1, u * 9);
          c.setAttribute('transform', 'translate(' + (a.x + (b.x - a.x) * (f - k)).toFixed(1) + ' ' + (a.y + (b.y - a.y) * (f - k)).toFixed(1) + ') rotate(45) scale(' + s.toFixed(2) + ')');
        });
      };
      put();
      return [gsap.to(px, { t: 1, duration: 11, ease: 'none', repeat: -1, onUpdate: put }),
        gsap.fromTo(rings, { scale: 1, svgOrigin: '214 270' }, { scale: 1.06, svgOrigin: '214 270', duration: 1.5, stagger: { each: 0.22, from: 'end' }, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
        gsap.to($('.core', art), { y: -10, rotation: 5, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 })];
    },
    web: function (art) {
      return [gsap.fromTo($('.load', art), { scaleX: 0, transformOrigin: '100% 50%' }, { scaleX: 1, transformOrigin: '100% 50%', duration: 3.4, ease: 'power2.inOut', repeat: -1, repeatDelay: 1.4 }),
        gsap.fromTo($('.ph__s', art), { yPercent: 0 }, { yPercent: -34, duration: 6, ease: 'power1.inOut', yoyo: true, repeat: -1, repeatDelay: 0.8 })];
    },
    brand: function (art) {
      return [gsap.fromTo($('.outl', art), { x: 0, y: 0 }, { x: -16, y: -20, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
        gsap.fromTo($$('.node rect', art), { opacity: 0.35 }, { opacity: 1, duration: 1.1, stagger: { each: 0.28, yoyo: true, repeat: -1 }, ease: 'sine.inOut' }),
        gsap.to($('.gl', art), { rotation: -3, y: 8, duration: 4.2, ease: 'sine.inOut', yoyo: true, repeat: -1 })];
    },
    social: function (art) {
      return [gsap.timeline({ repeat: -1, repeatDelay: 1.2 }).fromTo($$('.cl.on', art), { opacity: 0.14 }, { opacity: 1, duration: 0.7, stagger: 0.32, ease: 'power2.out' }).to($$('.cl.on', art), { opacity: 0.14, duration: 0.8, stagger: 0.05 }, '+=1.6'),
        gsap.fromTo($('.bub', art), { y: 8 }, { y: -10, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1 })];
    },
    video: function (art) {
      return [gsap.fromTo($('.vf img', art), { xPercent: -7, scale: 1 }, { xPercent: 9, scale: 1.12, duration: 11, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
        gsap.fromTo($('.vf__sun', art), { y: 34 }, { y: -26, duration: 11, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
        gsap.fromTo($('.crn', art), { scale: 1, svgOrigin: '320 260' }, { scale: 1.035, svgOrigin: '320 260', duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
        gsap.to($('.ly--play .core', art), { rotation: 90, duration: 14, ease: 'none', repeat: -1 })];
    }
  };

  /* ───────── الحركة ───────── */
  M.feature(function (env) {
    var c = env.c, cleanups = [];

    // علامة السؤال اللي بتفقد خطّافها أول ما قسمها يدخل
    $$('[data-in]').forEach(function (el) {
      if (c.reduce) { el.classList.add('is-in'); return; }
      ScrollTrigger.create({ trigger: el, start: 'top 70%', once: true, onEnter: function () { el.classList.add('is-in'); } });
    });

    // مشهد الخدمات: مع السكرول الخطّاف بيقع وتفضل النقطة
    var hook = $('.art-q__hook'), qdot = $('.art-q__dot');
    if (hook && qdot && !c.reduce) {
      var sc = hook.closest('.scene'), st = { trigger: sc, start: 'top top', end: 'bottom 25%', scrub: env.SCRUB };
      gsap.fromTo(hook, { yPercent: 0, rotation: 0, autoAlpha: 1 }, { yPercent: 60, rotation: -70, autoAlpha: 0, ease: 'none', transformOrigin: '70% 100%', scrollTrigger: st });
      gsap.fromTo(qdot, { rotation: 45, scale: 1 }, { rotation: 45, scale: 1.3, ease: 'none', scrollTrigger: st });
    }

    // إبرة البوصلة: بتلف ناحية الماوس على الديسكتوب، وبتتمايل بهدوء على اللمس
    var needle = $('.art-compass__needle');
    if (needle && !c.reduce) {
      gsap.set(needle, { rotation: 32 });
      if (c.desk && c.fine) {
        var art = needle.parentNode, ang = 32, to = gsap.quickTo(needle, 'rotation', { duration: 0.9, ease: 'power3' });
        var mv = function (e) {
          var r = art.getBoundingClientRect(), a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI + 90;
          ang += ((a - ang) % 360 + 540) % 360 - 180;     // أقصر لفة، من غير ما الإبرة تلف لفة كاملة
          to(ang);
        };
        window.addEventListener('pointermove', mv, { passive: true });
        cleanups.push(function () { window.removeEventListener('pointermove', mv); });
      } else {
        gsap.fromTo(needle, { rotation: 18 }, { rotation: 46, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      }
    }

    // قرص المواسم: على الديسكتوب واقف جنب القايمة وبيلف على الموسم اللي قدامك، وعلى الموبايل بيلف وهو معدي
    var sea = $('.sea'), dialEl = sea && $('.dial', sea), api = dialEl && dialEl._dial;
    if (api) {
      var core = $('.dial__core', dialEl), sns = $$('.sn', sea), prox = { r: 0 };
      var setN = function (i) { if (core) core.setAttribute('data-n', ('0' + (i + 1)).slice(-2)); };
      var idx = function (rot) { return ((Math.round(-rot / api.step) % api.n) + api.n) % api.n; };
      if (!c.reduce && c.desk) {
        sea.classList.add('is-sync');
        var on = function (i) {
          sns.forEach(function (sn, k) { sn.classList.toggle('is-on', k === i); });
          setN(i);
          gsap.to(prox, { r: -i * api.step, duration: 0.9, ease: 'power3.out', overwrite: true, onUpdate: function () { api.set(prox.r); } });
        };
        on(0);
        sns.forEach(function (sn, i) {
          ScrollTrigger.create({ trigger: sn, start: 'top 55%', end: 'bottom+=10 55%', onToggle: function (s) { if (s.isActive) on(i); } });
        });
        cleanups.push(function () { sea.classList.remove('is-sync'); sns.forEach(function (sn) { sn.classList.remove('is-on'); }); api.set(0); setN(0); });
      } else if (!c.reduce) {
        gsap.fromTo(prox, { r: api.step }, {
          r: -api.step * (api.n - 2), ease: 'none', onUpdate: function () { api.set(prox.r); setN(idx(prox.r)); },
          scrollTrigger: { trigger: dialEl, start: 'top 92%', end: 'bottom 8%', scrub: 0.5 }
        });
        cleanups.push(function () { api.set(0); setN(0); });
      }
    }

    // مشهد «ابدأ»: الكوكب بيطلع والنور وراه، وبعده صاحب العلم والإشارة. ومع السكرول المشهد كله بينزل أبطأ من الكلام
    var rise = $('.rise');
    if (rise && !c.reduce) {
      var rp = $('.rise__planet', rise), rs = $('.rise__sun', rise), rm = $('.rise__man', rise), rg = $('.rise__sign', rise);
      if (window.HX) { HX.start('start', 'greet'); cleanups.push(function () { HX.reset('start'); }); }
      if (!rise._in && window.scrollY < window.innerHeight * 0.7) {
        rise._in = true;
        gsap.timeline({ delay: 0.15 })
          .fromTo(rp, { y: 150 }, { y: 0, duration: 2, ease: 'power3.out' }, 0)
          .fromTo(rs, { scale: 0.55, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 2.2, ease: 'power2.out' }, 0)
          .fromTo(rm, { y: 150, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 2, ease: 'power3.out' }, 0)
          .fromTo(rg, { x: 16, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out' }, 1.5);
      }
      gsap.fromTo(rise, { y: 0 }, { y: 90, ease: 'none', scrollTrigger: { trigger: rise.parentNode, start: 'top top', end: 'bottom top', scrub: env.SCRUB } });
    }

    /* ═════ طبقة الحركة المشتركة بين الصفحات الداخلية ═════
       ملحوظة: مفيش once على أي محفّز معاه أنيميشن هنا. once بيمسح المحفّز وهو بيتعمل لو الصفحة اتفتحت من نصها
       (رابط زي services.html#video)، والمسح ده كان بيلخبط ترتيب ScrollTrigger وبيوقف باقي حركة الصفحة بخطأ. من غيره بتشتغل مرة واحدة برضه. */
    trails.forEach(function (t) { t.build(); t.set(c.reduce ? 1 : 0); });
    var rebuild = function () { trails.forEach(function (t) { t.build(); }); };
    ScrollTrigger.addEventListener('refreshInit', rebuild);
    cleanups.push(function () { ScrollTrigger.removeEventListener('refreshInit', rebuild); });
    if (c.reduce) return function () { cleanups.forEach(function (fn) { fn(); }); };

    /* بعد تدوير الجهاز: المحفّزات بتتعمل والمكتبة لسه شايفة طول الشاشة القديم، فالحركة بتتحط على نسبة غلط
       (العنوان باهت والصورة مزحزحة وانت في أول الصفحة)، ولما الحساب يتصلح الحركة نفسها ماكانتش بترجع. بعد كل حساب بنطابق الاتنين. */
    var match = function () {
      ScrollTrigger.getAll().forEach(function (t) {
        var a = t.animation, s; if (!a || !t.vars.scrub || Math.abs(a.totalProgress() - t.progress) < 0.002) return;
        s = t.getTween && t.getTween(); if (s) s.pause();
        a.totalProgress(t.progress);
      });
    };
    ScrollTrigger.addEventListener('refresh', match);
    cleanups.push(function () { ScrollTrigger.removeEventListener('refresh', match); });

    var amp = c.desk ? 46 : 24, live = new Map();
    // اللوبات بتشتغل واللي بيتفرج قدامها بس
    var eye = new IntersectionObserver(function (es) {
      es.forEach(function (en) { en.target.classList.toggle('is-live', en.isIntersecting); (live.get(en.target) || []).forEach(function (tw) { tw.paused(!en.isIntersecting); }); });
    }, { rootMargin: '12% 0px 12% 0px' });
    var watch = function (el, tws) { if (tws) { tws.forEach(function (t) { t.pause(); }); live.set(el, tws); } eye.observe(el); };
    cleanups.push(function () { eye.disconnect(); });
    $$('.bgp,.trl,[data-live]').forEach(function (el) { watch(el); });
    $$('.bgp').forEach(function (el) { gsap.fromTo(el, { y: -amp }, { y: amp, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: env.SCRUB } }); });

    // طبقات بعمق مختلف: الأقرب للعين بيتحرك أكتر
    $$('[data-d]').forEach(function (el) {
      var d = +el.getAttribute('data-d'), st = el.closest('[data-stage],.svart') || el.closest('section'), top = !!el.closest('.scene');
      gsap.fromTo(el, { y: top ? 0 : amp * d }, { y: -amp * d * (top ? 1.6 : 1), ease: 'none', scrollTrigger: { trigger: top ? el.closest('.scene') : st, start: top ? 'top top' : 'top bottom', end: 'bottom top', scrub: env.SCRUB } });
    });

    // الكلام بيبهت بهدوء وهو داخل تحت الهيدر
    $$('[data-leave],.sv__head,.sv3__h,.story__grid,.next__in').forEach(function (el) {
      gsap.fromTo(el, { opacity: 1 }, { opacity: 0.08, ease: 'none', scrollTrigger: { trigger: el, start: 'bottom 28%', end: 'bottom 8%', scrub: env.SCRUB } });
    });

    // الميل ناحية الماوس (ديسكتوب بس)
    if (c.desk && c.fine) $$('.svart,[data-tilt]').forEach(function (el) {
      var host = el.closest('section,article'), rx = gsap.quickTo(el, 'rotationX', { duration: 1.1, ease: 'power3' }), ry = gsap.quickTo(el, 'rotationY', { duration: 1.1, ease: 'power3' });
      gsap.set(el, { transformPerspective: 1100 });
      var mv = function (e) { var r = host.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 9); rx(-((e.clientY - r.top) / r.height - 0.5) * 7); };
      var out = function () { rx(0); ry(0); };
      host.addEventListener('pointermove', mv, { passive: true }); host.addEventListener('pointerleave', out);
      cleanups.push(function () { host.removeEventListener('pointermove', mv); host.removeEventListener('pointerleave', out); });
    });

    // مشاهد الخدمات: بتتركّب طبقة طبقة، وبعدها لوبها الخاص
    $$('.svart').forEach(function (art) {
      var key = art.className.replace(/.*svart--(\w+).*/, '$1'), T0 = { trigger: art, start: 'top 84%' };
      var tl = gsap.timeline({ scrollTrigger: T0 });
      tl.fromTo($$('.ly', art), { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 1.3, stagger: 0.16, ease: 'power3.out' }, 0);
      if (key === 'brand') tl.fromTo($$('.outl path', art), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2, stagger: 0.25, ease: 'power2.inOut' }, 0.2).fromTo($('.gl', art), { opacity: 0 }, { opacity: 1, duration: 1.2 }, 1.2);
      if (key === 'web') tl.fromTo($$('.grow > *', art), { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.09 }, 0.7);
      if (key === 'social') tl.fromTo($$('.cl', art), { opacity: 0 }, { opacity: function (i, el) { return el.classList.contains('on') ? 0.14 : 1; }, duration: 0.5, stagger: 0.025 }, 0.1);
      if (key === 'consult') {
        var tang = $('.tang', art), L = tang.getTotalLength(), run = $('.run', art), fg = $('.flagp', art), pr = { v: 0 };
        tang.style.strokeDasharray = L;
        var draw = function () { var p = tang.getPointAtLength(L * pr.v); tang.style.strokeDashoffset = L * (1 - pr.v); run.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px)'; };
        draw();
        tl.to(pr, { v: 1, duration: 3.4, ease: 'power2.inOut', onUpdate: draw }, 0.3).fromTo($$('.pole,.up', fg), { scaleY: 0, svgOrigin: '0 2' }, { scaleY: 1, svgOrigin: '0 2', duration: 0.9, ease: 'back.out(1.6)' }, 3.4);
        cleanups.push(function () { tang.style.strokeDasharray = tang.style.strokeDashoffset = ''; run.style.transform = ''; });
      }
      watch(art, scenes[key] ? scenes[key](art) : null);
    });

    // تفاصيل الخدمة المفتوحة من الأول: بتطلع مع السكرول
    if (SV) {
      var firstKids = []; SV.items.forEach(function (it) { if (it.open) it.kids.forEach(function (k) { if (!k._up) firstKids.push(k); }); });
      if (firstKids.length) {
        gsap.set(firstKids, { opacity: 0, y: 34 });
        ScrollTrigger.batch(firstKids, { start: 'top 92%', once: true, onEnter: function (b) { b = b.filter(function (k) { return !k._up; }); b.forEach(function (k) { k._up = true; }); if (b.length) gsap.to(b, { opacity: 1, y: 0, duration: 0.9 * M.pace(), stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity' }); } });
      }
    }

    // الدرب: النقطة بتمشي مع السكرول
    trails.forEach(function (t) {
      var p = { v: 0 }, sel = t.box.getAttribute('data-from'), trg = (sel && t.box.closest(sel)) || t.box;
      gsap.to(p, { v: 1, ease: 'none', onUpdate: function () { t.set(p.v); }, scrollTrigger: { trigger: trg, start: t.box.getAttribute('data-start') || 'top 88%', end: t.box.getAttribute('data-end') || 'bottom 46%', scrub: env.SCRUB } });
    });

    // الصورة بتتحرك ببطء جوه إطارها مع السكرول، والإطار بيتكشف وهو داخل
    $$('[data-pan]').forEach(function (el) {
      var v = +el.getAttribute('data-pan'), sc = el.closest('.scene');
      gsap.fromTo(el, { yPercent: sc ? 0 : -v }, { yPercent: v, ease: 'none', scrollTrigger: { trigger: sc || el.parentNode, start: sc ? 'top top' : 'top bottom', end: 'bottom top', scrub: env.SCRUB } });
    });
    $$('[data-rv]').forEach(function (el, i) {
      var pan = $('.pan', el);
      gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 90%' } })
        .fromTo(el, { opacity: 0, scale: 0.86, rotation: i % 2 ? 4 : -4 }, { opacity: 1, scale: 1, rotation: 0, duration: 1.5, ease: 'power3.out', clearProps: 'transform,opacity' }, 0)
        .fromTo(pan, { scale: 1.32 }, { scale: 1, duration: 1.9, ease: 'power3.out' }, 0);
    });
    // عناصر صغيرة بتطلع ورا بعض
    $$('[data-pop]').forEach(function (el) {
      gsap.fromTo(el.children, { opacity: 0, y: 18, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.07, ease: 'back.out(1.5)', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 90%' } });
    });
    // كلام الافتتاح بيبعد ويبهت والصفحة طالعة
    $$('.scene__in').forEach(function (el) {
      gsap.fromTo(el, { y: 0, opacity: 1 }, { y: -50, opacity: 0, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'bottom 74%', end: 'bottom 16%', scrub: env.SCRUB } });
    });
    // الورق المرتّب في مشروع المحاسبين: السطور بتترص مكانها
    var cs2 = $('.cs2');
    if (cs2) {
      gsap.timeline({ scrollTrigger: { trigger: cs2, start: 'top 90%' } })
        .fromTo($$('.cs2__k rect,.cs2__v rect', cs2), { opacity: 0, x: function (i) { return i % 2 ? 60 : -46; } }, { opacity: 1, x: 0, duration: 1.1, stagger: 0.06, ease: 'power3.out' }, 0.2)
        .fromTo($('.cs2__l', cs2), { opacity: 0 }, { opacity: 1, duration: 0.9 }, 0.5);
      watch(cs2, [gsap.timeline({ repeat: -1, repeatDelay: 0.8 }).to($('.cs2__d', cs2), { y: 46, duration: 0.9, ease: 'power2.inOut' }).to($('.cs2__d', cs2), { y: 92, duration: 0.9, ease: 'power2.inOut' }, '+=.5').to($('.cs2__d', cs2), { y: 138, duration: 0.9, ease: 'power2.inOut' }, '+=.5').to($('.cs2__d', cs2), { y: 0, duration: 1.2, ease: 'power3.inOut' }, '+=.5')]);
    }
    // خانات الفورم بتدخل ورا بعض (شفافية بس، عشان الفوكس يفضل شغال)
    var fields = $$('.frm > *');
    if (fields.length) gsap.fromTo(fields, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.frm', start: 'top 86%' } });
    // المواسم: سطور الموسم بتطلع ورا بعض، والعلامة بتتزحلق في اللي قدامك (على اللمس كمان)
    $$('.sn').forEach(function (sn) {
      gsap.fromTo($$('.sn__top,dl > div', sn), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: sn, start: 'top 84%' } });
      ScrollTrigger.create({ trigger: sn, start: 'top 62%', end: 'bottom 38%', toggleClass: 'is-near' });
    });

    return function () { cleanups.forEach(function (fn) { fn(); }); };
  });
})();
