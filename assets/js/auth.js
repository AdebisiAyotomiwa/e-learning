/**
 * auth.js — Skillbridge E-Learning
 * Portfolio-safe authentication UX.
 *
 * ARCHITECTURE NOTE (for portfolio / future backend):
 * ─────────────────────────────────────────────────────
 * This file handles all auth UI/UX in the browser.
 * It uses localStorage as a demo store so the experience
 * feels real on a static deployment.
 *
 * When a real backend is added:
 *  - Replace the `DemoAuth.*` calls with fetch() to your API
 *  - The form validation, password toggle, and UX logic
 *    below remain unchanged — just swap the data layer.
 * ─────────────────────────────────────────────────────
 */

(function () {
  'use strict';

  /* ─────────────────────────────────────────────
   * DEMO AUTH STORE (localStorage)
   * Swap these methods for real API calls later.
   * ───────────────────────────────────────────── */
  const DemoAuth = {
    STORAGE_KEY: 'sb_demo_users',

    _getUsers() {
      try {
        return JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || [];
      } catch {
        return [];
      }
    },

    _saveUsers(users) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
    },

    register(name, email, password) {
      const users = this._getUsers();
      if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
        return { ok: false, message: 'An account with this email already exists.' };
      }
      users.push({ name, email: email.toLowerCase(), password }); // plain text for demo only
      this._saveUsers(users);
      sessionStorage.setItem('sb_session', JSON.stringify({ name, email }));
      return { ok: true };
    },

    login(email, password) {
      const users = this._getUsers();
      const user = users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );
      if (!user) return { ok: false, message: 'Incorrect email or password.' };
      sessionStorage.setItem('sb_session', JSON.stringify({ name: user.name, email: user.email }));
      return { ok: true, name: user.name };
    },

    isLoggedIn() {
      return !!sessionStorage.getItem('sb_session');
    },

    logout() {
      sessionStorage.removeItem('sb_session');
    },

    getSession() {
      try {
        return JSON.parse(sessionStorage.getItem('sb_session'));
      } catch {
        return null;
      }
    },
  };

  /* ─────────────────────────────────────────────
   * SHARED UTILITIES
   * ───────────────────────────────────────────── */

  /** Show inline validation feedback on an input */
  function setFieldState(input, isValid, message) {
    const wrapper = input.closest('.mb-3, .mb-2') || input.parentElement;
    input.classList.remove('is-valid', 'is-invalid');
    input.classList.add(isValid ? 'is-valid' : 'is-invalid');

    // Remove existing feedback
    const existing = wrapper.querySelector('.invalid-feedback, .valid-feedback');
    if (existing) existing.remove();

    if (!isValid && message) {
      const fb = document.createElement('div');
      fb.className = 'invalid-feedback';
      fb.textContent = message;
      input.after(fb);
    }
  }

  function clearFieldState(input) {
    input.classList.remove('is-valid', 'is-invalid');
    const wrapper = input.closest('.mb-3, .mb-2') || input.parentElement;
    const fb = wrapper.querySelector('.invalid-feedback, .valid-feedback');
    if (fb) fb.remove();
  }

  /** Validators */
  const Validate = {
    name(value) {
      if (!value.trim()) return 'Full name is required.';
      if (value.trim().length < 2) return 'Name must be at least 2 characters.';
      return null;
    },
    email(value) {
      if (!value.trim()) return 'Email address is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Please enter a valid email address.';
      return null;
    },
    password(value) {
      if (!value) return 'Password is required.';
      if (value.length < 8) return 'Password must be at least 8 characters.';
      return null;
    },
    confirmPassword(value, original) {
      if (!value) return 'Please confirm your password.';
      if (value !== original) return 'Passwords do not match.';
      return null;
    },
  };

  /* ─────────────────────────────────────────────
   * PASSWORD TOGGLE (show / hide)
   * Works on any .password-wrapper containing
   * an <input> and a .password-toggle button.
   * ───────────────────────────────────────────── */
  function initPasswordToggles() {
    document.querySelectorAll('.password-toggle').forEach((btn) => {
      btn.addEventListener('click', function () {
        const wrapper = this.closest('.password-wrapper');
        if (!wrapper) return;
        const input = wrapper.querySelector('input');
        const icon  = this.querySelector('i');
        if (!input) return;

        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        this.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');

        if (icon) {
          icon.classList.toggle('bi-eye',      !isPassword);
          icon.classList.toggle('bi-eye-slash', isPassword);
        }
      });
    });
  }

  /* ─────────────────────────────────────────────
   * PASSWORD STRENGTH METER
   * Looks for #passwordStrengthBar and #passwordStrengthLabel
   * ───────────────────────────────────────────── */
  function initPasswordStrength(passwordInput) {
    const bar   = document.getElementById('passwordStrengthBar');
    const label = document.getElementById('passwordStrengthLabel');
    if (!passwordInput || !bar) return;

    passwordInput.addEventListener('input', function () {
      const score = getPasswordScore(this.value);
      const levels = [
        { width: '0%',   color: '#e0e0e0', text: '' },
        { width: '25%',  color: '#e53e3e', text: 'Weak' },
        { width: '50%',  color: '#dd6b20', text: 'Fair' },
        { width: '75%',  color: '#d69e2e', text: 'Good' },
        { width: '100%', color: '#38a169', text: 'Strong' },
      ];
      const level = levels[score];
      bar.style.width = level.width;
      bar.style.backgroundColor = level.color;
      if (label) {
        label.textContent = level.text;
        label.style.color = level.color;
      }
    });
  }

  function getPasswordScore(password) {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 8)  score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  }

  /* ─────────────────────────────────────────────
   * GOOGLE SIGN-IN PLACEHOLDER
   * Shows an informative toast. Swap for real
   * OAuth (e.g. Firebase / Supabase) later.
   * ───────────────────────────────────────────── */
  function initGoogleAuth() {
    document.querySelectorAll('[data-google-auth]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (window.showToast) {
          window.showToast(
            'Google Sign-In requires a backend integration. Coming soon!',
            'info',
            4000
          );
        }
      });
    });
  }

  /* ─────────────────────────────────────────────
   * SET BUTTON LOADING STATE
   * ───────────────────────────────────────────── */
  function setButtonLoading(btn, loading) {
    if (loading) {
      btn.dataset.originalText = btn.innerHTML;
      btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Please wait…';
      btn.disabled = true;
    } else {
      btn.innerHTML = btn.dataset.originalText || btn.innerHTML;
      btn.disabled = false;
    }
  }

  /* ─────────────────────────────────────────────
   * LOGIN FORM
   * ───────────────────────────────────────────── */
  function initLoginForm() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    const emailInput    = form.querySelector('#email');
    const passwordInput = form.querySelector('#password');
    const submitBtn     = form.querySelector('[type="submit"]');

    // Live validation on blur
    if (emailInput) {
      emailInput.addEventListener('blur', () => {
        const err = Validate.email(emailInput.value);
        err ? setFieldState(emailInput, false, err) : setFieldState(emailInput, true);
      });
      emailInput.addEventListener('input', () => clearFieldState(emailInput));
    }

    if (passwordInput) {
      passwordInput.addEventListener('blur', () => {
        const err = Validate.password(passwordInput.value);
        err ? setFieldState(passwordInput, false, err) : setFieldState(passwordInput, true);
      });
      passwordInput.addEventListener('input', () => clearFieldState(passwordInput));
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // Validate all fields
      const emailErr    = Validate.email(emailInput.value);
      const passwordErr = Validate.password(passwordInput.value);

      if (emailErr) { setFieldState(emailInput, false, emailErr); }
      else          { setFieldState(emailInput, true); }

      if (passwordErr) { setFieldState(passwordInput, false, passwordErr); }
      else             { setFieldState(passwordInput, true); }

      if (emailErr || passwordErr) return;

      // Submit
      setButtonLoading(submitBtn, true);

      // Simulate network delay (remove when connecting real API)
      setTimeout(() => {
        const result = DemoAuth.login(emailInput.value.trim(), passwordInput.value);
        setButtonLoading(submitBtn, false);

        if (result.ok) {
          window.showToast && window.showToast(`Welcome back, ${result.name}!`, 'success');
          setTimeout(() => { window.location.href = '/index.html'; }, 1200);
        } else {
          window.showToast && window.showToast(result.message, 'error');
          setFieldState(emailInput, false, '');
          setFieldState(passwordInput, false, result.message);
        }
      }, 800);
    });
  }

  /* ─────────────────────────────────────────────
   * SIGNUP FORM
   * ───────────────────────────────────────────── */
  function initSignupForm() {
    const form = document.getElementById('signupForm');
    if (!form) return;

    const nameInput     = form.querySelector('#fullName');
    const emailInput    = form.querySelector('#email');
    const passwordInput = form.querySelector('#password');
    const confirmInput  = form.querySelector('#confirmPassword');
    const submitBtn     = form.querySelector('[type="submit"]');
    const termsCheck    = form.querySelector('#terms');

    // Live validation on blur
    const liveValidate = (input, validatorFn, ...args) => {
      if (!input) return;
      input.addEventListener('blur', () => {
        const err = validatorFn(input.value, ...args);
        err ? setFieldState(input, false, err) : setFieldState(input, true);
      });
      input.addEventListener('input', () => clearFieldState(input));
    };

    liveValidate(nameInput,     Validate.name);
    liveValidate(emailInput,    Validate.email);
    liveValidate(passwordInput, Validate.password);

    if (confirmInput && passwordInput) {
      confirmInput.addEventListener('blur', () => {
        const err = Validate.confirmPassword(confirmInput.value, passwordInput.value);
        err ? setFieldState(confirmInput, false, err) : setFieldState(confirmInput, true);
      });
      confirmInput.addEventListener('input', () => clearFieldState(confirmInput));
    }

    // Password strength
    initPasswordStrength(passwordInput);

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // Validate all
      const nameErr     = nameInput     ? Validate.name(nameInput.value) : null;
      const emailErr    = emailInput    ? Validate.email(emailInput.value) : null;
      const passwordErr = passwordInput ? Validate.password(passwordInput.value) : null;
      const confirmErr  = confirmInput  ? Validate.confirmPassword(confirmInput.value, passwordInput.value) : null;

      if (nameErr)     setFieldState(nameInput,     false, nameErr);     else if (nameInput)     setFieldState(nameInput, true);
      if (emailErr)    setFieldState(emailInput,    false, emailErr);    else if (emailInput)    setFieldState(emailInput, true);
      if (passwordErr) setFieldState(passwordInput, false, passwordErr); else if (passwordInput) setFieldState(passwordInput, true);
      if (confirmErr)  setFieldState(confirmInput,  false, confirmErr);  else if (confirmInput)  setFieldState(confirmInput, true);

      if (nameErr || emailErr || passwordErr || confirmErr) return;

      if (termsCheck && !termsCheck.checked) {
        window.showToast && window.showToast('Please accept the Terms & Conditions to continue.', 'error');
        return;
      }

      // Submit
      setButtonLoading(submitBtn, true);

      setTimeout(() => {
        const result = DemoAuth.register(
          nameInput ? nameInput.value.trim() : '',
          emailInput.value.trim(),
          passwordInput.value
        );
        setButtonLoading(submitBtn, false);

        if (result.ok) {
          window.showToast && window.showToast('Account created! Redirecting…', 'success');
          setTimeout(() => { window.location.href = '/index.html'; }, 1200);
        } else {
          window.showToast && window.showToast(result.message, 'error');
          if (emailInput) setFieldState(emailInput, false, result.message);
        }
      }, 800);
    });
  }

  /* ─────────────────────────────────────────────
   * FORGOT PASSWORD LINK — placeholder UX
   * ───────────────────────────────────────────── */
  function initForgotPassword() {
    const link = document.querySelector('[data-forgot-password]');
    if (!link) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.showToast && window.showToast(
        'Password reset requires a backend. For now, try: support@skillbridge.com',
        'info',
        5000
      );
    });
  }

  /* ─────────────────────────────────────────────
   * REDIRECT IF ALREADY LOGGED IN
   * ───────────────────────────────────────────── */
  function redirectIfLoggedIn() {
    if (DemoAuth.isLoggedIn()) {
      const onAuthPage =
        window.location.pathname.includes('login') ||
        window.location.pathname.includes('signup');
      if (onAuthPage) {
        window.location.href = '/index.html';
      }
    }
  }

  /* ─────────────────────────────────────────────
   * UPDATE NAV FOR LOGGED-IN STATE
   * Swaps "Login / Sign Up" for user name + Logout
   * ───────────────────────────────────────────── */
  function updateNavForSession() {
    const session = DemoAuth.getSession();
    const signupLink = document.querySelector('[data-nav="signup"]');
    const loginBtn   = document.querySelector('[data-nav="login"]');

    if (session && signupLink && loginBtn) {
      signupLink.textContent = `Hi, ${session.name.split(' ')[0]}`;
      signupLink.removeAttribute('href');
      signupLink.style.cursor = 'default';

      loginBtn.textContent = 'Logout';
      loginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        DemoAuth.logout();
        window.showToast && window.showToast('You have been logged out.', 'info');
        setTimeout(() => window.location.reload(), 1000);
      });
    }
  }

  /* Navbar scroll — used on auth pages (login/signup) */
  function initAuthNavScroll() {
    const navBar      = document.querySelector('.nav-bar');
    const announceBar = document.getElementById('announceBar');
    if (!navBar) return;

    let navSpacer = null;

    function check() {
      const promoBottom = announceBar
        ? announceBar.getBoundingClientRect().bottom
        : 0;

      const isFixed = navBar.classList.contains('nav-fixed');

      if (promoBottom <= 0 && !isFixed) {
        const navHeight = navBar.offsetHeight;
        navBar.classList.add('nav-fixed');
        navSpacer = document.createElement('div');
        navSpacer.id = 'nav-spacer';
        navSpacer.style.height = navHeight + 'px';
        navBar.parentNode.insertBefore(navSpacer, navBar.nextSibling);

      } else if (promoBottom > 0 && isFixed) {
        navBar.classList.remove('nav-fixed');
        if (navSpacer) { navSpacer.remove(); navSpacer = null; }
      }
    }

    window.addEventListener('scroll', check, { passive: true });
    check();
  }

  initAuthNavScroll();

  /* ─────────────────────────────────────────────
   * INIT ALL
   * ───────────────────────────────────────────── */
  redirectIfLoggedIn();
  initPasswordToggles();
  initGoogleAuth();
  initLoginForm();
  initSignupForm();
  initForgotPassword();
  updateNavForSession();
  initAuthNavScroll();

})();
