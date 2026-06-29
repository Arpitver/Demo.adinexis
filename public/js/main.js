// public/js/main.js

// ---------- Smooth page transitions on internal navigation ----------
(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;

    const href = link.getAttribute('href');
    if (!href || href.startsWith('#')) return;
    if (href.startsWith('mailto:') || href.startsWith('tel:')) return;
    if (link.target === '_blank') return;
    if (link.hasAttribute('download')) return;
    if (href.startsWith('http') && !href.startsWith(window.location.origin)) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;

    e.preventDefault();
    document.body.classList.add('page-exit');
    setTimeout(() => {
      window.location.href = href;
    }, 180);
  });
})();

// ---------- Hero panel subtle 3D tilt (desktop pointer only) ----------
(function () {
  const panel = document.querySelector('.hero-panel');
  if (!panel) return;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none)').matches;
  if (prefersReducedMotion || isTouchDevice) return;

  const MAX_TILT = 4; // degrees, kept small and tasteful

  panel.addEventListener('mousemove', (e) => {
    const rect = panel.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    panel.style.transform = `perspective(900px) rotateY(${x * MAX_TILT}deg) rotateX(${-y * MAX_TILT}deg)`;
  });
  panel.addEventListener('mouseleave', () => {
    panel.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
  });
})();

// ---------- Smooth scroll progress bar ----------
(function () {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);

  function update() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// ---------- Back to top button ----------
(function () {
  const btn = document.createElement('button');
  btn.className = 'back-to-top';
  btn.setAttribute('aria-label', 'Back to top');
  btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(btn);

  function toggleVisibility() {
    if (window.scrollY > 480) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }
  window.addEventListener('scroll', toggleVisibility, { passive: true });
  toggleVisibility();

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

// ---------- Mobile nav toggle (smooth) ----------
(function () {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('mobileMenu');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    toggle.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  // Close menu when a link inside it is clicked (better mobile UX)
  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
})();

// ---------- Scroll reveal (IntersectionObserver) ----------
(function () {
  const targets = document.querySelectorAll('.reveal, .reveal-group');
  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('in-view'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
})();

// ---------- Animated number counters (hero stats, etc.) ----------
(function () {
  const counters = document.querySelectorAll('[data-count-to]');
  if (!counters.length) return;

  function animateCount(el) {
    const target = parseFloat(el.getAttribute('data-count-to'));
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 900;
    const start = performance.now();
    const isInt = Number.isInteger(target);

    function frame(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const current = target * eased;
      el.textContent = prefix + (isInt ? Math.round(current).toLocaleString('en-IN') : current.toFixed(1)) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animateCount);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((el) => observer.observe(el));
})();

// ---------- Active section highlighting on scroll (homepage) ----------
(function () {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === '#' + id);
          });
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );
  sections.forEach((s) => observer.observe(s));
})();

// ---------- Copy-to-clipboard for phone numbers / email ----------
(function () {
  const copyables = document.querySelectorAll('.copyable');
  if (!copyables.length) return;

  copyables.forEach((el) => {
    el.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const text = el.getAttribute('data-copy') || el.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
        showTooltip(el, 'Copied!');
      } catch (err) {
        showTooltip(el, 'Could not copy');
      }
    });
  });

  function showTooltip(el, msg) {
    let tip = el.querySelector('.copy-tooltip');
    if (!tip) {
      tip = document.createElement('span');
      tip.className = 'copy-tooltip';
      el.style.position = el.style.position || 'relative';
      el.appendChild(tip);
    }
    // Elements inside the top contact strip have no room above them — show below instead
    const isNearTop = el.closest('.contact-strip') !== null;
    tip.classList.toggle('below', isNearTop);
    tip.textContent = msg;
    tip.classList.add('show');
    clearTimeout(el._copyTimeout);
    el._copyTimeout = setTimeout(() => tip.classList.remove('show'), 1400);
  }
})();

// ---------- ROI Calculator ----------
(function () {
  const hoursSlider = document.getElementById('hoursSlider');
  const costSlider = document.getElementById('costSlider');
  if (!hoursSlider || !costSlider) return;

  const hoursValue = document.getElementById('hoursValue');
  const costValue = document.getElementById('costValue');
  const yearlyHours = document.getElementById('yearlyHours');
  const yearlyCost = document.getElementById('yearlyCost');
  const resultBox = document.querySelector('.roi-result');

  function formatINR(num) {
    return Math.round(num).toLocaleString('en-IN');
  }

  let pulseTimeout;
  function update() {
    const hours = Number(hoursSlider.value);
    const cost = Number(costSlider.value);
    hoursValue.textContent = `${hours} hrs`;
    costValue.textContent = `₹${formatINR(cost)}`;
    const yHours = hours * 52;
    const yCost = yHours * cost;
    yearlyHours.textContent = formatINR(yHours);
    yearlyCost.textContent = formatINR(yCost);

    if (resultBox) {
      resultBox.classList.add('pulse');
      clearTimeout(pulseTimeout);
      pulseTimeout = setTimeout(() => resultBox.classList.remove('pulse'), 160);
    }
  }

  hoursSlider.addEventListener('input', update);
  costSlider.addEventListener('input', update);
  update();

  // Log anonymized submission once user has interacted, for demand-signal data
  let logged = false;
  function logOnce() {
    if (logged) return;
    logged = true;
    fetch('/api/roi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hoursPerWeek: hoursSlider.value,
        hourlyCost: costSlider.value,
      }),
    }).catch(() => {});
  }
  hoursSlider.addEventListener('change', logOnce);
  costSlider.addEventListener('change', logOnce);
})();

// ---------- Contact form: real-time validation + smooth submit feedback ----------
(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const statusBox = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');
  const nameField = document.getElementById('name');
  const phoneField = document.getElementById('phone');
  const emailField = document.getElementById('email');
  const messageField = document.getElementById('message');

  const ICON_OK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>';

  function setFieldState(field, valid, message) {
    if (!field) return;
    const group = field.closest('.form-group');
    if (!group) return;
    let hint = group.querySelector('.field-hint');
    if (!hint) {
      hint = document.createElement('span');
      hint.className = 'field-hint';
      group.appendChild(hint);
    }
    if (valid === null) {
      group.classList.remove('valid', 'invalid');
      hint.textContent = '';
      hint.className = 'field-hint';
      return;
    }
    group.classList.toggle('valid', valid);
    group.classList.toggle('invalid', !valid);
    hint.textContent = message || '';
    hint.className = 'field-hint ' + (valid ? 'ok' : 'error');
  }

  function validateName() {
    const v = nameField.value.trim();
    if (!v) return setFieldState(nameField, null);
    setFieldState(nameField, v.length >= 2, v.length >= 2 ? '' : 'Please enter your full name');
  }

  function validatePhone() {
    const v = phoneField.value.trim();
    if (!v) return setFieldState(phoneField, null);
    const digits = v.replace(/\D/g, '');
    const ok = digits.length >= 10 && digits.length <= 13;
    setFieldState(phoneField, ok, ok ? '' : 'Enter a valid phone number (10+ digits)');
  }

  function validateEmail() {
    const v = emailField.value.trim();
    if (!v) return setFieldState(emailField, null); // optional field
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    setFieldState(emailField, ok, ok ? '' : 'Enter a valid email address');
  }

  function validateMessage() {
    const v = messageField.value.trim();
    if (!v) return setFieldState(messageField, null);
    const ok = v.length >= 10;
    setFieldState(messageField, ok, ok ? '' : `${10 - v.length} more characters needed`);
  }

  nameField.addEventListener('input', validateName);
  phoneField.addEventListener('input', validatePhone);
  emailField.addEventListener('input', validateEmail);
  messageField.addEventListener('input', validateMessage);

  // Character counter on message field
  if (messageField) {
    const wrap = document.createElement('div');
    wrap.className = 'textarea-wrap';
    messageField.parentNode.insertBefore(wrap, messageField);
    wrap.appendChild(messageField);
    const counter = document.createElement('span');
    counter.className = 'char-counter';
    wrap.appendChild(counter);
    function updateCounter() {
      counter.textContent = `${messageField.value.length} characters`;
    }
    messageField.addEventListener('input', updateCounter);
    updateCounter();
  }

  function setStatus(message, type, iconSvg) {
    statusBox.innerHTML = '';
    statusBox.classList.remove('show', 'success', 'error');
    if (!message) return;
    const iconSpan = document.createElement('span');
    iconSpan.className = 'status-icon';
    iconSpan.innerHTML = iconSvg || '';
    const textSpan = document.createElement('span');
    textSpan.textContent = message;
    statusBox.appendChild(iconSpan);
    statusBox.appendChild(textSpan);
    statusBox.classList.add('show', type);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    validateName();
    validatePhone();
    validateEmail();
    validateMessage();

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    submitBtn.disabled = true;
    const originalLabel = submitBtn.textContent;
    submitBtn.innerHTML = '<span class="btn-spinner"></span> Sending…';
    setStatus('', '');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.ok) {
        setStatus(
          data.message,
          'success',
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>'
        );
        form.reset();
        form.querySelectorAll('.form-group').forEach((g) => g.classList.remove('valid', 'invalid'));
        form.querySelectorAll('.field-hint').forEach((h) => (h.textContent = ''));
        const counter = form.querySelector('.char-counter');
        if (counter) counter.textContent = '0 characters';
      } else {
        setStatus(
          data.error || 'Something went wrong. Please try again or message us on WhatsApp.',
          'error',
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg>'
        );
      }
    } catch (err) {
      setStatus(
        'Network error. Please check your connection or message us on WhatsApp directly.',
        'error',
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg>'
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });
})();
