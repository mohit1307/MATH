(() => {
  'use strict';

  /* ============================================
     INIT STAGGER INDICES (used by CSS animation-delay)
  ============================================ */
  document.querySelectorAll('[data-stagger]').forEach(el => {
    el.style.setProperty('--stagger-index', el.getAttribute('data-stagger'));
  });

  /* ============================================
     ENTRANCE: turn on the sparkle border shortly after card appears
  ============================================ */
  const shell = document.getElementById('authShell');
  window.requestAnimationFrame(() => {
    setTimeout(() => shell.classList.add('borns'), 650);
  });

  /* ============================================
     TAB / SLIDE SWITCHING
  ============================================ */
  const tabs = document.getElementById('tabs');
  const viewport = document.getElementById('viewport');
  const track = document.getElementById('track');
  const panels = document.querySelectorAll('.panel');
  const allTabButtons = document.querySelectorAll('[data-target]');

  let current = 'login';
  let animating = false;

  function measureHeight(panelName){
    const panel = document.querySelector(`.panel[data-panel="${panelName}"]`);
    return panel.querySelector('.panel-content').offsetHeight;
  }

  function setInitialHeight(){
    viewport.style.height = measureHeight(current) + 'px';
  }
  setInitialHeight();
  window.addEventListener('resize', () => {
    if (!animating) viewport.style.height = measureHeight(current) + 'px';
  });

  function goTo(target){
    if (target === current || animating) return;
    animating = true;

    const outgoing = document.querySelector(`.panel[data-panel="${current}"]`);
    const incoming = document.querySelector(`.panel[data-panel="${target}"]`);

    // set height to target panel's natural height, animate together with slide
    viewport.style.height = measureHeight(target) + 'px';

    // trigger slide + tab indicator
    if (target === 'signup'){
      viewport.classList.add('to-signup');
      tabs.classList.add('to-signup');
    } else {
      viewport.classList.remove('to-signup');
      tabs.classList.remove('to-signup');
    }

    // swap active state: outgoing fades immediately (handled by CSS :not(.is-active)),
    // incoming becomes active so its staggered children animate in as it slides into view
    outgoing.classList.remove('is-active');
    incoming.classList.add('is-active');

    document.querySelectorAll('.tab').forEach(t => {
      t.classList.toggle('is-active', t.dataset.target === target);
    });

    current = target;

    setTimeout(() => { animating = false; }, 850);
  }

  allTabButtons.forEach(btn => {
    btn.addEventListener('click', () => goTo(btn.dataset.target));
  });

  /* ============================================
     PASSWORD SHOW / HIDE
  ============================================ */
  document.querySelectorAll('.toggle-pass').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      const eye = btn.querySelector('.icon-eye');
      const eyeOff = btn.querySelector('.icon-eye-off');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      eye.style.display = show ? 'none' : 'block';
      eyeOff.style.display = show ? 'block' : 'none';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  /* ============================================
     VALIDATION HELPERS
  ============================================ */
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setFieldState(fieldEl, state){
    // state: 'error' | 'valid' | 'neutral'
    fieldEl.classList.remove('has-error', 'is-valid');
    if (state === 'error') fieldEl.classList.add('has-error');
    if (state === 'valid') fieldEl.classList.add('is-valid');
  }

  function validateEmailField(input){
    const field = input.closest('.field');
    const val = input.value.trim();
    if (val === '') { setFieldState(field, 'neutral'); return false; }
    const ok = emailRe.test(val);
    setFieldState(field, ok ? 'valid' : 'error');
    return ok;
  }

  function validateRequiredField(input, minLen = 1){
    const field = input.closest('.field');
    const val = input.value.trim();
    if (val === '') { setFieldState(field, 'neutral'); return false; }
    const ok = val.length >= minLen;
    setFieldState(field, ok ? 'valid' : 'error');
    return ok;
  }

  function validateConfirm(passInput, confirmInput){
    const field = confirmInput.closest('.field');
    if (confirmInput.value === '') { setFieldState(field, 'neutral'); return false; }
    const ok = confirmInput.value === passInput.value && confirmInput.value.length > 0;
    setFieldState(field, ok ? 'valid' : 'error');
    return ok;
  }

  /* live validation: login */
  const loginEmail = document.getElementById('loginEmail');
  const loginPassword = document.getElementById('loginPassword');
  loginEmail.addEventListener('input', () => validateEmailField(loginEmail));
  loginEmail.addEventListener('blur', () => validateEmailField(loginEmail));
  loginPassword.addEventListener('input', () => validateRequiredField(loginPassword, 1));

  /* live validation: signup */
  const fullName = document.getElementById('fullName');
  const signupEmail = document.getElementById('signupEmail');
  const signupPassword = document.getElementById('signupPassword');
  const confirmPassword = document.getElementById('confirmPassword');

  fullName.addEventListener('input', () => validateRequiredField(fullName, 2));
  signupEmail.addEventListener('input', () => validateEmailField(signupEmail));

  /* password strength meter */
  const strengthBar = document.querySelector('.strength');
  const strengthLabel = document.querySelector('.strength-label');

  function scorePassword(pw){
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return Math.min(score, 4);
  }

  const strengthLabels = ['', 'Weak password', 'Fair password', 'Good password', 'Strong password'];

  signupPassword.addEventListener('input', () => {
    const val = signupPassword.value;
    const field = signupPassword.closest('.field');
    strengthBar.className = 'strength';
    if (val === ''){
      strengthLabel.textContent = 'Password strength';
      setFieldState(field, 'neutral');
    } else {
      const score = scorePassword(val);
      if (score > 0) strengthBar.classList.add('s' + score);
      strengthLabel.textContent = strengthLabels[score] || 'Weak password';
      const ok = val.length >= 8;
      setFieldState(field, ok ? 'valid' : 'error');
    }
    if (confirmPassword.value !== '') validateConfirm(signupPassword, confirmPassword);
  });

  confirmPassword.addEventListener('input', () => validateConfirm(signupPassword, confirmPassword));

  /* ============================================
     RIPPLE EFFECT
  ============================================ */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.4;
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      btn.style.position = btn.style.position || 'relative';
      btn.style.overflow = 'hidden';
      btn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });

  /* ============================================
     FORM SUBMISSION (simulated, front-end only)
  ============================================ */
  function shakeInvalidFields(fields){
    fields.forEach(f => {
      f.classList.remove('has-error');
      void f.offsetWidth; // restart animation
      f.classList.add('has-error');
    });
  }

  function runSubmit(button, isValid, invalidFields){
    if (!isValid){
      shakeInvalidFields(invalidFields);
      return;
    }
    button.classList.add('is-loading');
    const spinner = document.createElement('span');
    spinner.className = 'spinner';
    button.appendChild(spinner);

    setTimeout(() => {
      button.classList.remove('is-loading');
      button.classList.add('is-success');
      spinner.remove();
      setTimeout(() => {
        button.classList.remove('is-success');
      }, 1900);
    }, 1100);
  }

  document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const emailOk = validateEmailField(loginEmail);
    const passOk = validateRequiredField(loginPassword, 1);
    const button = e.target.querySelector('.btn-primary');
    const invalid = [];
    if (!emailOk) invalid.push(loginEmail.closest('.field'));
    if (!passOk) invalid.push(loginPassword.closest('.field'));
    runSubmit(button, emailOk && passOk, invalid);
  });

  document.getElementById('signupForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const nameOk = validateRequiredField(fullName, 2);
    const emailOk = validateEmailField(signupEmail);
    const passOk = signupPassword.value.length >= 8;
    setFieldState(signupPassword.closest('.field'), passOk ? 'valid' : 'error');
    const confirmOk = validateConfirm(signupPassword, confirmPassword);
    const button = e.target.querySelector('.btn-primary');
    const invalid = [];
    if (!nameOk) invalid.push(fullName.closest('.field'));
    if (!emailOk) invalid.push(signupEmail.closest('.field'));
    if (!passOk) invalid.push(signupPassword.closest('.field'));
    if (!confirmOk) invalid.push(confirmPassword.closest('.field'));
    runSubmit(button, nameOk && emailOk && passOk && confirmOk, invalid);
  });

  /* ============================================
     AMBIENT PARTICLE BACKGROUND (lightweight canvas)
  ============================================ */
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let W, H, dpr;

  function resizeCanvas(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeParticles(){
    const count = Math.min(60, Math.floor((W * H) / 26000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.6 + 0.4,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
      a: Math.random() * 0.5 + 0.15,
      hue: [ '99,102,241', '139,92,246', '6,182,212' ][Math.floor(Math.random() * 3)]
    }));
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tick(){
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue},${p.a})`;
      ctx.shadowColor = `rgba(${p.hue},0.9)`;
      ctx.shadowBlur = 4;
      ctx.fill();
    });
    if (!reduceMotion) requestAnimationFrame(tick);
  }

  resizeCanvas();
  makeParticles();
  if (!reduceMotion) requestAnimationFrame(tick); else tick();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resizeCanvas();
      makeParticles();
      if (!animating) viewport.style.height = measureHeight(current) + 'px';
    }, 180);
  });
})();