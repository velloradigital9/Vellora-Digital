/* ==========================================================
   VELLORA DIGITAL — script.js
   Vanilla JS, no dependencies.
   ========================================================== */
(function () {
  'use strict';

  /* ----------------------------------------------------------
     CONFIG — edit these two values before going live
     ----------------------------------------------------------
     CONTACT_EMAIL : the address shown on the site and used for
                     the email-draft fallback.
     FORM_ENDPOINT : optional. Paste the URL of a real form
                     service (e.g. Formspree: https://formspree.io/f/xxxx).
                     When empty, the form opens the visitor's email
                     app with a pre-filled draft and says so honestly
                     (nothing is "sent" until they press Send).
     ---------------------------------------------------------- */
  var CONFIG = {
    CONTACT_EMAIL: 'velloradigital0@gmail.com',
    FORM_ENDPOINT: 'https://formspree.io/f/xnpvqedr'
  };

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Contact email + footer year ---------- */
  $$('[data-contact-email]').forEach(function (a) {
    a.textContent = CONFIG.CONTACT_EMAIL;
    a.setAttribute('href', 'mailto:' + CONFIG.CONTACT_EMAIL);
  });
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header: solid background after scrolling ---------- */
  var header = $('.site-header');
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile navigation ---------- */
  var toggle = $('.menu-toggle');
  var nav = $('#primary-nav');
  var MOBILE_MQ = window.matchMedia('(max-width: 960px)');

  function setNav(open) {
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    // Hide off-screen links from keyboard / screen readers when collapsed on mobile
    if (MOBILE_MQ.matches) {
      if (open) nav.removeAttribute('inert'); else nav.setAttribute('inert', '');
    } else {
      nav.removeAttribute('inert');
    }
  }
  function syncNavMode() {
    if (!MOBILE_MQ.matches) {
      document.body.classList.remove('nav-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      nav.removeAttribute('inert');
    } else if (!document.body.classList.contains('nav-open')) {
      nav.setAttribute('inert', '');
    }
  }
  syncNavMode();
  if (MOBILE_MQ.addEventListener) MOBILE_MQ.addEventListener('change', syncNavMode);
  else MOBILE_MQ.addListener(syncNavMode);

  toggle.addEventListener('click', function () {
    setNav(toggle.getAttribute('aria-expanded') !== 'true');
  });
  $$('a', nav).forEach(function (link) {
    link.addEventListener('click', function () { if (MOBILE_MQ.matches) setNav(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
      setNav(false);
      toggle.focus();
    }
  });

  /* ---------- Smooth scroll (respects reduced motion; keeps focus sensible) ---------- */
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    var id = link.getAttribute('href');
    if (id.length < 2) return;
    var target = document.getElementById(id.slice(1));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    if (history.pushState) history.pushState(null, '', id);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { revealObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Active nav link (scrollspy) ---------- */
  var spyLinks = $$('.nav-list .nav-link');
  var spyMap = {};
  spyLinks.forEach(function (l) { spyMap[l.getAttribute('href').slice(1)] = l; });
  // Sections that belong to a nav item
  var spyGroups = { home: 'home', services: 'services', portfolio: 'portfolio', process: 'portfolio', about: 'about', why: 'about', contact: 'contact' };

  function setActive(sectionId) {
    var key = spyGroups[sectionId];
    spyLinks.forEach(function (l) { l.removeAttribute('aria-current'); });
    if (key && spyMap[key]) spyMap[key].setAttribute('aria-current', 'true');
  }
  if ('IntersectionObserver' in window) {
    var visible = {};
    var spyObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting ? en.intersectionRatio : 0; });
      var best = null, bestVal = 0;
      Object.keys(visible).forEach(function (id) { if (visible[id] > bestVal) { best = id; bestVal = visible[id]; } });
      if (best) setActive(best);
    }, { rootMargin: '-35% 0px -45% 0px', threshold: [0, 0.1, 0.5, 1] });
    Object.keys(spyGroups).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) spyObs.observe(s);
    });
  }

  /* ---------- Project dialog ---------- */
  var lastOpener = null;
  $$('[data-open-dialog]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dlg = document.getElementById(btn.getAttribute('data-open-dialog'));
      if (!dlg) return;
      lastOpener = btn;
      if (typeof dlg.showModal === 'function') dlg.showModal();
      else dlg.setAttribute('open', '');
    });
  });
  $$('dialog').forEach(function (dlg) {
    dlg.addEventListener('click', function (e) {
      // Close on backdrop click or on any [data-close-dialog] control
      var closer = e.target.closest('[data-close-dialog]');
      if (e.target === dlg || closer) {
        var isAnchor = closer && closer.tagName === 'A';
        if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
        if (!isAnchor && lastOpener) lastOpener.focus();
      }
    });
  });

  /* ---------- Contact form ---------- */
  var form = $('#contact-form');
  var statusBox = $('#form-status');
  var submitBtn = $('#f-submit');
  var submitLabel = submitBtn.innerHTML;

  var rules = {
    name: function (v) {
      if (!v.trim()) return 'Please enter your full name.';
      if (v.trim().length < 2) return 'Your name looks too short.';
      return '';
    },
    email: function (v) {
      if (!v.trim()) return 'Please enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())) return 'Please enter a valid email address.';
      return '';
    },
    type: function (v) { return v ? '' : 'Please choose a type of project.'; },
    message: function (v) {
      if (!v.trim()) return 'Please describe your project.';
      if (v.trim().length < 20) return 'Please add a little more detail (at least 20 characters).';
      return '';
    },
    consent: function (checked) { return checked ? '' : 'Please confirm so we can reply to your inquiry.'; }
  };

  function fieldEl(name) { return form.elements[name]; }
  function errEl(name) { return document.getElementById('f-' + name + '-err'); }

  function validateField(name) {
    var el = fieldEl(name);
    if (!el || !rules[name]) return true;
    var msg = rules[name](name === 'consent' ? el.checked : el.value);
    var err = errEl(name);
    if (msg) {
      el.setAttribute('aria-invalid', 'true');
      err.textContent = msg;
      err.hidden = false;
    } else {
      el.removeAttribute('aria-invalid');
      err.textContent = '';
      err.hidden = true;
    }
    return !msg;
  }

  Object.keys(rules).forEach(function (name) {
    var el = fieldEl(name);
    if (!el) return;
    el.addEventListener('blur', function () { if (el.value || name === 'consent' || el.hasAttribute('aria-invalid')) validateField(name); });
    el.addEventListener(name === 'type' || name === 'consent' ? 'change' : 'input', function () {
      if (el.getAttribute('aria-invalid') === 'true') validateField(name);
    });
  });

  function showStatus(kind, title, body, extraNode) {
    statusBox.className = 'form-status is-' + kind;
    statusBox.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    statusBox.innerHTML = '';
    var strong = document.createElement('strong');
    strong.textContent = title;
    var p = document.createElement('span');
    p.textContent = body;
    statusBox.appendChild(strong);
    statusBox.appendChild(p);
    if (extraNode) statusBox.appendChild(extraNode);
    statusBox.hidden = false;
    statusBox.focus();
  }

  function collect() {
    return {
      name: form.elements.name.value.trim(),
      business: form.elements.business.value.trim(),
      email: form.elements.email.value.trim(),
      type: form.elements.type.value,
      budget: form.elements.budget.value || 'Not specified',
      message: form.elements.message.value.trim()
    };
  }

  function plainText(d) {
    return [
      'Name: ' + d.name,
      'Business: ' + (d.business || '—'),
      'Email: ' + d.email,
      'Project type: ' + d.type,
      'Estimated budget: ' + d.budget,
      '',
      d.message
    ].join('\n');
  }

  function setBusy(busy) {
    submitBtn.disabled = busy;
    submitBtn.innerHTML = busy ? 'Sending…' : submitLabel;
  }

  // Path A: a real form service is configured
  function sendToEndpoint(d) {
    setBusy(true);
    var controller = 'AbortController' in window ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 15000) : null;
    fetch(CONFIG.FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(d),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      form.reset();
      showStatus('success', 'Thank you, your inquiry has been sent.', 'We will review the details and get back to you at the email address you provided.');
    }).catch(function () {
      showStatus('error', 'Something went wrong.', 'Your message could not be sent. Please try again, or write to us directly at ' + CONFIG.CONTACT_EMAIL + '.');
    }).then(function () {
      if (timer) clearTimeout(timer);
      setBusy(false);
    });
  }

  // Path B: no backend configured — open an email draft; be explicit that nothing is sent yet
  function openEmailDraft(d) {
    var subject = 'Project inquiry' + (d.business ? ' — ' + d.business : ' — ' + d.name);
    var href = 'mailto:' + CONFIG.CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(plainText(d));

    var actions = document.createElement('div');
    actions.className = 'status-actions';

    var again = document.createElement('a');
    again.className = 'btn btn-ghost btn-sm';
    again.href = href;
    again.textContent = 'Open email draft again';
    actions.appendChild(again);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      var copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'btn btn-ghost btn-sm';
      copy.textContent = 'Copy message';
      copy.addEventListener('click', function () {
        navigator.clipboard.writeText(plainText(d)).then(function () {
          copy.textContent = 'Copied';
        }, function () {
          copy.textContent = 'Copy failed';
        });
      });
      actions.appendChild(copy);
    }

    showStatus(
      'success',
      'Your email draft is ready.',
      'We opened your email app with the inquiry filled in. It has not been sent yet: please press Send in your email app to deliver it to ' + CONFIG.CONTACT_EMAIL + '. If nothing opened, use the buttons below.',
      actions
    );
    window.location.href = href;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Honeypot: silently ignore bot submissions
    if (form.elements.website && form.elements.website.value) return;

    var firstInvalid = null;
    ['name', 'email', 'type', 'message', 'consent'].forEach(function (n) {
      if (!validateField(n) && !firstInvalid) firstInvalid = fieldEl(n);
    });

    if (firstInvalid) {
      showStatus('error', 'Please check the form.', 'Some fields need your attention before we can continue.');
      firstInvalid.focus();
      return;
    }

    statusBox.hidden = true;
    var data = collect();
    if (CONFIG.FORM_ENDPOINT) sendToEndpoint(data);
    else openEmailDraft(data);
  });
})();
