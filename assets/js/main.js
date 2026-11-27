/* ==========================================================================
   GENAWY CONTRACTING — سكربت الموقع
   ========================================================================== */
(function () {
  'use strict';

  var DOC = document;
  var root = DOC.documentElement;

  /* ---------------- 1) مبدّل اللغة (عربي / إنجليزي) ---------------- */
  var STORAGE_KEY = 'genawy_lang';

  function currentLang() {
    return root.getAttribute('lang') === 'en' ? 'en' : 'ar';
  }

  function applyLang(lang) {
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

    var nodes = DOC.querySelectorAll('[data-en][data-ar]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var value = (lang === 'ar') ? el.getAttribute('data-ar') : el.getAttribute('data-en');
      if (!value) continue;
      if (el.hasAttribute('data-attr')) {
        el.setAttribute(el.getAttribute('data-attr'), value);
      } else {
        el.textContent = value;
      }
    }

    var title = DOC.querySelector('title[data-en][data-ar]');
    if (title) title.textContent = lang === 'ar' ? title.getAttribute('data-ar') : title.getAttribute('data-en');

    var desc = DOC.querySelector('meta[name="description"]');
    if (desc && desc.getAttribute('data-en') && desc.getAttribute('data-ar')) {
      desc.setAttribute('content', lang === 'ar' ? desc.getAttribute('data-ar') : desc.getAttribute('data-en'));
    }

    var buttons = DOC.querySelectorAll('.lang-switch button');
    for (var b = 0; b < buttons.length; b++) {
      buttons[b].classList.toggle('is-active', buttons[b].getAttribute('data-lang') === lang);
    }

    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* التخزين غير متاح */ }
  }

  function initLang() {
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) { saved = null; }
    if (!saved) saved = 'ar';
    applyLang(saved);

    var buttons = DOC.querySelectorAll('.lang-switch button');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        applyLang(this.getAttribute('data-lang'));
      });
    }
  }

  /* ---------------- 2) قائمة الجوال ---------------- */
  function initNav() {
    var burger = DOC.querySelector('.burger');
    var nav = DOC.querySelector('.nav');
    if (!burger || !nav) return;

    var backdrop = DOC.createElement('div');
    backdrop.className = 'nav-backdrop';
    DOC.body.appendChild(backdrop);

    function close() {
      nav.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
    function open() {
      nav.classList.add('is-open');
      backdrop.classList.add('is-open');
      burger.setAttribute('aria-expanded', 'true');
    }

    burger.addEventListener('click', function () {
      nav.classList.contains('is-open') ? close() : open();
    });
    backdrop.addEventListener('click', close);
    DOC.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    var links = nav.querySelectorAll('a');
    for (var i = 0; i < links.length; i++) links[i].addEventListener('click', close);
  }

  /* ---------------- 3) ترويسة لاصقة + رجوع للأعلى ---------------- */
  function initSticky() {
    var header = DOC.querySelector('.header');
    var top = DOC.querySelector('.fab--top');
    function onScroll() {
      if (header) header.classList.toggle('is-stuck', window.scrollY > 20);
      if (top) top.classList.toggle('is-visible', window.scrollY > 500);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (top) {
      top.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ---------------- 4) ظهور العناصر عند التمرير ---------------- */
  function initReveal() {
    var items = DOC.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      for (var i = 0; i < items.length; i++) items[i].classList.add('is-in');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    for (var j = 0; j < items.length; j++) io.observe(items[j]);
  }

  /* ---------------- 5) عدّادات الإحصاء ---------------- */
  function initCounters() {
    var nums = DOC.querySelectorAll('[data-count]');
    if (!nums.length) return;

    function run(el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var suffix = el.getAttribute('data-suffix') || '';
      var duration = 1400;
      var start = null;

      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        var value = target * eased;
        el.textContent = (Number.isInteger(target) ? Math.round(value) : value.toFixed(1)) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) {
      for (var i = 0; i < nums.length; i++) nums[i].textContent = nums[i].getAttribute('data-count') + (nums[i].getAttribute('data-suffix') || '');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    for (var j = 0; j < nums.length; j++) io.observe(nums[j]);
  }

  /* ---------------- 6) تصفية المشاريع ---------------- */
  function initFilters() {
    var chips = DOC.querySelectorAll('.filter');
    var cards = DOC.querySelectorAll('.project');
    if (!chips.length || !cards.length) return;

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('is-active'); });
        chip.classList.add('is-active');
        var key = chip.getAttribute('data-filter');
        cards.forEach(function (card) {
          var cats = (card.getAttribute('data-cat') || '').split(' ');
          card.classList.toggle('is-hidden', key !== 'all' && cats.indexOf(key) === -1);
        });
      });
    });
  }

  /* ---------------- 7) الأسئلة الشائعة ---------------- */
  function initAccordion() {
    var items = DOC.querySelectorAll('.faq__item');
    for (var i = 0; i < items.length; i++) {
      (function (item) {
        var btn = item.querySelector('.faq__q');
        var panel = item.querySelector('.faq__a');
        if (!btn || !panel) return;
        btn.addEventListener('click', function () {
          var isOpen = item.classList.contains('is-open');
          for (var j = 0; j < items.length; j++) {
            items[j].classList.remove('is-open');
            var p = items[j].querySelector('.faq__a');
            if (p) p.style.maxHeight = null;
          }
          if (!isOpen) {
            item.classList.add('is-open');
            panel.style.maxHeight = panel.scrollHeight + 'px';
          }
        });
      })(items[i]);
    }
  }

  /* ---------------- 8) نموذج التواصل → واتساب ---------------- */
  function initForm() {
    var form = DOC.querySelector('#contactForm');
    if (!form) return;
    var status = form.querySelector('.form-status');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var name = (data.get('name') || '').toString().trim();
      var phone = (data.get('phone') || '').toString().trim();
      var service = (data.get('service') || '').toString().trim();
      var message = (data.get('message') || '').toString().trim();

      if (!name || !phone) {
        if (status) {
          status.textContent = root.getAttribute('lang') === 'en'
            ? 'Please fill in your name and phone number.'
            : 'يرجى تعبئة الاسم ورقم الجوال.';
          status.classList.add('is-visible');
        }
        return;
      }

      var text = root.getAttribute('lang') === 'en'
        ? 'Hello Genawy Contracting, I would like a quotation.\nName: ' + name + '\nPhone: ' + phone +
          (service ? '\nService: ' + service : '') + (message ? '\nDetails: ' + message : '')
        : 'مرحبًا جيناوي جيكتراكنج، أرغب بطلب عرض سعر.\nالاسم: ' + name + '\nالجوال: ' + phone +
          (service ? '\nالخدمة: ' + service : '') + (message ? '\nالتفاصيل: ' + message : '');

      if (status) {
        status.textContent = root.getAttribute('lang') === 'en'
          ? 'Opening WhatsApp… we will reply shortly.'
          : 'جارٍ فتح واتساب… سيتم الرد عليك قريبًا.';
        status.classList.add('is-visible');
      }

      window.open('https://wa.me/966541117573?text=' + encodeURIComponent(text), '_blank');
    });
  }

  /* ---------------- 9) سنة التذييل ---------------- */
  function initYear() {
    var el = DOC.querySelector('[data-year]');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------------- تشغيل ---------------- */
  function boot() {
    DOC.body.classList.add('js');
    initLang();
    initNav();
    initSticky();
    initReveal();
    initCounters();
    initFilters();
    initAccordion();
    initForm();
    initYear();
  }

  if (DOC.readyState === 'loading') DOC.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
