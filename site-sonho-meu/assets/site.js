/* Casa de Repouso Sonho Meu */
(function () {
  'use strict';
  var WA = '5541999481513';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  };
  function openWA(text) {
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
    var w = window.open(url, '_blank', 'noopener');
    if (!w) { window.location.href = url; }
  }

  /* header */
  var hdr = $('.hdr');
  function onScrollHdr() { if (hdr) hdr.classList.toggle('is-solid', window.scrollY > 24); }
  window.addEventListener('scroll', onScrollHdr, { passive: true });
  onScrollHdr();

  /* menu */
  var menu = $('.menu');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    var b = $('.burger'); if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { var c = $('.menu-close'); if (c) c.focus(); }
  }
  $$('.burger').forEach(function (b) { b.addEventListener('click', function () { setMenu(true); }); });
  $$('.menu-close').forEach(function (b) { b.addEventListener('click', function () { setMenu(false); }); });
  $$('.menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* hero slideshow */
  $$('[data-hero]').forEach(function (frame) {
    var slides = $$('.hero-slide', frame), thumbs = $$('.hero-thumb', frame), i = 0, t = null;
    var DUR = 6500;
    frame.style.setProperty('--dur', DUR + 'ms');
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
      thumbs.forEach(function (b, k) {
        b.classList.remove('is-on'); void b.offsetWidth;
        b.classList.toggle('is-on', k === i);
        b.setAttribute('aria-pressed', k === i ? 'true' : 'false');
      });
      schedule();
    }
    function schedule() {
      clearTimeout(t);
      if (reduce || frame.classList.contains('is-paused')) return;
      t = setTimeout(function () { show(i + 1); }, DUR);
    }
    thumbs.forEach(function (b, k) { b.addEventListener('click', function () { show(k); }); });
    frame.addEventListener('mouseenter', function () { frame.classList.add('is-paused'); clearTimeout(t); });
    frame.addEventListener('mouseleave', function () { frame.classList.remove('is-paused'); schedule(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(t); else schedule(); });
    show(0);
  });

  /* tabs */
  $$('[data-tabs]').forEach(function (root) {
    var tabs = $$('[role="tab"]', root), ind = $('.tab-ind', root);
    function place(tab) {
      if (!ind || !tab) return;
      ind.style.width = tab.offsetWidth + 'px';
      ind.style.transform = 'translateX(' + (tab.offsetLeft) + 'px)';
    }
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) {
          p.hidden = !on;
          if (on) { p.classList.remove('is-entering'); void p.offsetWidth; p.classList.add('is-entering'); }
        }
      });
      place(tab);
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(k + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(k - 1 + tabs.length) % tabs.length];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    var first = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    place(first);
    window.addEventListener('resize', function () { place($('[aria-selected="true"]', root)); });
    root._place = function () { place($('[aria-selected="true"]', root)); };
  });

  /* scroll effects: expand, parallax, story */
  var expands = $$('[data-expand]');
  var pars = $$('[data-parallax]');
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function frame() {
    var vh = window.innerHeight;
    expands.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (!r.height) return;
      var total = r.height - vh;
      var p = clamp(-r.top / (total * .62), 0, 1);
      var e = 1 - Math.pow(1 - p, 2.2);
      var narrow = window.innerWidth < 820;
      el.style.setProperty('--p', e.toFixed(4));
      el.style.setProperty('--iy', ((narrow ? 26 : 24) * (1 - e)).toFixed(3));
      el.style.setProperty('--ix', ((narrow ? 7 : 30) * (1 - e)).toFixed(3));
      el.style.setProperty('--rr', (32 * (1 - e)).toFixed(2));
      el.style.setProperty('--o2', clamp((e - .72) / .28, 0, 1).toFixed(3));
    });
    pars.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh || !r.height) return;
      var c = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.setProperty('--py', (c * -60).toFixed(1));
    });
  }
  var ticking = false;
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; frame(); }); } }
  if (!reduce) { window.addEventListener('scroll', req, { passive: true }); window.addEventListener('resize', req); }
  else { expands.forEach(function (el) { el.style.setProperty('--p', 1); el.style.setProperty('--iy', 0); el.style.setProperty('--ix', 0); el.style.setProperty('--rr', 0); el.style.setProperty('--o2', 1); }); }
  frame();

  /* reveal */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 }) : null;
  $$('.rv, .heart-line').forEach(function (el) { if (io && !reduce) io.observe(el); else el.classList.add('is-in'); });

  /* story chapters */
  $$('[data-story]').forEach(function (root) {
    var imgs = $$('.story-media img', root), chs = $$('.chapter', root), cnt = $('.story-media .count', root);
    if (!('IntersectionObserver' in window)) { chs.forEach(function (c) { c.classList.add('is-on'); }); return; }
    var sio = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var k = chs.indexOf(en.target);
        chs.forEach(function (c, j) { c.classList.toggle('is-on', j === k); });
        imgs.forEach(function (im, j) { im.classList.toggle('is-on', j === k); });
        if (cnt) cnt.textContent = (k + 1) + ' de ' + chs.length;
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    chs.forEach(function (c) { sio.observe(c); });
  });

  /* gallery filter + lightbox */
  $$('[data-gallery]').forEach(function (root) {
    var items = $$('.gal-item', root), filters = $$('.filter', root);
    filters.forEach(function (f) {
      f.addEventListener('click', function () {
        var cat = f.getAttribute('data-f');
        filters.forEach(function (x) { x.setAttribute('aria-pressed', x === f ? 'true' : 'false'); });
        items.forEach(function (it) {
          var show = cat === 'todos' || (it.getAttribute('data-cat') || '').indexOf(cat) > -1;
          it.classList.toggle('is-out', !show);
        });
      });
    });
    var lb = $('.lb'), lbImg = $('.lb-stage img', lb), lbCap = $('.lb-cap', lb), lbCnt = $('.lb-count', lb), cur = 0, list = [], last = null;
    function visible() { return items.filter(function (x) { return !x.classList.contains('is-out'); }); }
    function render() {
      var it = list[cur];
      lbImg.src = it.getAttribute('data-full');
      lbImg.alt = it.querySelector('img').alt;
      lbCap.textContent = it.getAttribute('data-cap') || '';
      lbCnt.textContent = (cur + 1) + ' / ' + list.length;
    }
    function open(it) {
      list = visible(); cur = list.indexOf(it); last = it; render();
      lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
      document.documentElement.style.overflow = 'hidden';
      $('.lb-close', lb).focus();
    }
    function close() {
      lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true');
      document.documentElement.style.overflow = '';
      if (last) last.focus();
    }
    function step(d) { cur = (cur + d + list.length) % list.length; render(); }
    items.forEach(function (it) { it.addEventListener('click', function () { open(it); }); });
    $('.lb-close', lb).addEventListener('click', close);
    $('.lb-prev', lb).addEventListener('click', function () { step(-1); });
    $('.lb-next', lb).addEventListener('click', function () { step(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-stage')) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    });
  });

  /* reviews */
  $$('[data-reviews]').forEach(function (root) {
    var revs = $$('.rev', root), dots = $$('.rev-dots button', root), i = 0, t = null;
    function show(n) {
      i = (n + revs.length) % revs.length;
      revs.forEach(function (r, k) { r.classList.toggle('is-on', k === i); r.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
      dots.forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      clearTimeout(t);
      if (!reduce) t = setTimeout(function () { show(i + 1); }, 8000);
    }
    $('.rev-prev', root).addEventListener('click', function () { show(i - 1); });
    $('.rev-next', root).addEventListener('click', function () { show(i + 1); });
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
    root.addEventListener('mouseenter', function () { clearTimeout(t); });
    root.addEventListener('mouseleave', function () { show(i); });
    show(0);
  });

  /* visit planner */
  $$('[data-planner]').forEach(function (root) {
    var wrap = $('.days', root);
    var wd = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
    var wdl = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    var now = new Date(), chosenDay = null, chosenPer = null;
    var start = now.getHours() >= 16 ? 1 : 0;
    for (var k = 0; k < 7; k++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + start + k);
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'day'; b.setAttribute('aria-pressed', 'false');
      var lbl = (start + k === 0) ? 'hoje' : (start + k === 1 ? 'amanhã' : wd[d.getDay()]);
      b.innerHTML = '<small>' + lbl + '</small><b>' + d.getDate() + '</b>';
      var dd = ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2);
      b.setAttribute('data-txt', (start + k === 0 ? 'hoje, ' : start + k === 1 ? 'amanhã, ' : '') + wdl[d.getDay()] + ', ' + dd);
      b.setAttribute('aria-label', wdl[d.getDay()] + ', ' + dd);
      wrap.appendChild(b);
    }
    $$('.day', root).forEach(function (b, k) {
      b.addEventListener('click', function () {
        chosenDay = b.getAttribute('data-txt');
        $$('.day', root).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      });
      if (k === 0) b.click();
    });
    $$('.period', root).forEach(function (p) {
      p.addEventListener('click', function () {
        chosenPer = p.getAttribute('data-txt');
        $$('.period', root).forEach(function (x) { x.setAttribute('aria-pressed', x === p ? 'true' : 'false'); });
      });
    });
    $('form', root).addEventListener('submit', function (e) {
      e.preventDefault();
      var name = ($('[name="nome"]', root).value || '').trim();
      var msg = 'Olá! ' + (name ? 'Meu nome é ' + name + '. ' : '') + 'Gostaria de visitar a Casa de Repouso Sonho Meu' +
        (chosenDay ? ' ' + chosenDay : '') + (chosenPer ? ', ' + chosenPer : '') + '. Pode confirmar o horário?';
      openWA(msg);
    });
  });

  /* generic WhatsApp forms */
  $$('form[data-wa]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var kind = f.getAttribute('data-wa');
      var v = function (n) { var el = f.elements[n]; return el ? (el.value || '').trim() : ''; };
      var msg;
      if (kind === 'trabalho') {
        msg = 'Olá! Quero me candidatar para trabalhar na Casa de Repouso Sonho Meu.\nNome: ' + v('nome') +
          '\nTelefone: ' + v('telefone') + '\nFunção: ' + v('funcao') + (v('experiencia') ? '\nExperiência: ' + v('experiencia') : '') +
          '\nVou enviar meu currículo aqui na conversa.';
      } else {
        msg = 'Olá! ' + (v('nome') ? 'Meu nome é ' + v('nome') + '. ' : '') + v('mensagem');
      }
      openWA(msg);
    });
  });

  /* map on demand */
  $$('[data-map]').forEach(function (m) {
    var b = $('.map-load', m);
    if (!b) return;
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = m.getAttribute('data-map');
      f.title = 'Mapa: Rua Bruno Lobo, 858, Bairro Alto, Curitiba';
      f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      m.appendChild(f); b.remove();
    });
  });

  /* cookies */
  var ck = $('.cookie');
  if (ck && !store.get('sm-cookies')) {
    setTimeout(function () { ck.classList.add('is-on'); }, 1200);
    $('button', ck).addEventListener('click', function () { store.set('sm-cookies', '1'); ck.classList.remove('is-on'); });
  }

  /* review mode router (one file with all pages) */
  var routes = $$('.route');
  if (routes.length) {
    var names = routes.map(function (r) { return r.getAttribute('data-route'); });
    var current = 'inicio';
    function go(initial) {
      var h = (window.location.hash || '#inicio').slice(1);
      var target = null, page = h;
      if (names.indexOf(h) < 0) {
        var el = document.getElementById(h);
        var holder = el ? el.closest('.route') : null;
        page = holder ? holder.getAttribute('data-route') : (el ? current : 'inicio');
        target = el;
      }
      current = page;
      routes.forEach(function (r) { r.hidden = r.getAttribute('data-route') !== page; });
      var active = routes[names.indexOf(page)];
      if (active && active.getAttribute('data-title')) document.title = active.getAttribute('data-title');
      $$('[data-nav]').forEach(function (a) {
        if (a.getAttribute('data-nav') === page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      if (target) { setTimeout(function () { target.scrollIntoView({ behavior: initial ? 'auto' : 'smooth' }); }, 30); }
      else window.scrollTo(0, 0);
      $$('[data-tabs]').forEach(function (t) { if (t._place) t._place(); });
      frame();
    }
    window.addEventListener('hashchange', function () { go(false); });
    go(true);
  }
})();
