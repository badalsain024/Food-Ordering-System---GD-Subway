/* ============================================================
   GD Subway - Auth JS (auth.js)
   Handles login, signup, validation, and session management
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  // If user is already logged in, redirect to home
  const user = localStorage.getItem('gdUser');
  if (user) window.location.href = 'index.html';

  // Check if URL has #signup hash to show signup form
  if (window.location.hash === '#signup') showSignup();

  setupLoginForm();
  setupSignupForm();
  setupPasswordStrength();
});

/* ---------- Tab Switchers ---------- */
function showLogin() {
  document.getElementById('loginForm').classList.remove('hidden');
  document.getElementById('signupForm').classList.add('hidden');
  document.getElementById('loginTab').classList.add('active');
  document.getElementById('signupTab').classList.remove('active');
}

function showSignup() {
  document.getElementById('signupForm').classList.remove('hidden');
  document.getElementById('loginForm').classList.add('hidden');
  document.getElementById('signupTab').classList.add('active');
  document.getElementById('loginTab').classList.remove('active');
}

/* ---------- Toggle Password Visibility ---------- */
function togglePass(inputId, btn) {
  const input = document.getElementById(inputId);
  input.type  = input.type === 'password' ? 'text' : 'password';
  btn.textContent = input.type === 'password' ? '👁️' : '🙈';
}

/* ---------- Email Validation ---------- */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ---------- Login Form ---------- */
function setupLoginForm() {
  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const email    = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    const btn      = document.getElementById('loginBtn');

    // Validate inputs
    let valid = true;

    if (!isValidEmail(email)) {
      document.getElementById('loginEmailErr').classList.remove('hidden');
      valid = false;
    } else {
      document.getElementById('loginEmailErr').classList.add('hidden');
    }

    if (password.length < 6) {
      document.getElementById('loginPassErr').classList.remove('hidden');
      valid = false;
    } else {
      document.getElementById('loginPassErr').classList.add('hidden');
    }

    if (!valid) return;

    // Show loading state
    btn.textContent = 'Logging in...';
    btn.disabled    = true;

    try {
      // Try API login
      const res  = await fetch('/api/auth/login', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (data.token) {
        // Save user session
        localStorage.setItem('gdToken', data.token);
        localStorage.setItem('gdUser', JSON.stringify({ name: data.name, email: data.email }));
        showToast(`Welcome back, ${data.name}! 🎉`, 'success');
        setTimeout(() => window.location.href = 'index.html', 800);
      } else {
        showToast(data.message || 'Invalid credentials', 'error');
        btn.textContent = 'Login →';
        btn.disabled    = false;
      }
    } catch {
      // Demo mode fallback — accept any valid email/password combo
      if (email && password.length >= 6) {
        const name = email.split('@')[0].replace(/[._]/g, ' ');
        const formattedName = name.charAt(0).toUpperCase() + name.slice(1);
        localStorage.setItem('gdUser', JSON.stringify({ name: formattedName, email }));
        showToast(`Welcome, ${formattedName}! 🎉`, 'success');
        setTimeout(() => window.location.href = 'index.html', 800);
      } else {
        showToast('Invalid credentials', 'error');
        btn.textContent = 'Login →';
        btn.disabled    = false;
      }
    }
  });
}

/* ---------- Signup Form ---------- */
function setupSignupForm() {
  document.getElementById('signupForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const name     = document.getElementById('signupName').value.trim();
    const email    = document.getElementById('signupEmail').value.trim();
    const phone    = document.getElementById('signupPhone').value.trim();
    const password = document.getElementById('signupPassword').value.trim();
    const confirm  = document.getElementById('signupConfirm').value.trim();
    const btn      = document.getElementById('signupBtn');

    // Validate all fields
    let valid = true;

    if (!name) {
      document.getElementById('signupNameErr').classList.remove('hidden');
      valid = false;
    } else {
      document.getElementById('signupNameErr').classList.add('hidden');
    }

    if (!isValidEmail(email)) {
      document.getElementById('signupEmailErr').classList.remove('hidden');
      valid = false;
    } else {
      document.getElementById('signupEmailErr').classList.add('hidden');
    }

    if (password.length < 6) {
      document.getElementById('signupPassErr').classList.remove('hidden');
      valid = false;
    } else {
      document.getElementById('signupPassErr').classList.add('hidden');
    }

    if (password !== confirm) {
      document.getElementById('signupConfirmErr').classList.remove('hidden');
      valid = false;
    } else {
      document.getElementById('signupConfirmErr').classList.add('hidden');
    }

    if (!valid) return;

    btn.textContent = 'Creating account...';
    btn.disabled    = true;

    try {
      const res  = await fetch('/api/auth/signup', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ name, email, password, phone })
      });
      const data = await res.json();

      if (data.token) {
        localStorage.setItem('gdToken', data.token);
        localStorage.setItem('gdUser', JSON.stringify({ name: data.name, email: data.email }));
        showToast(`Account created! Welcome, ${data.name}! 🎉`, 'success');
        setTimeout(() => window.location.href = 'index.html', 800);
      } else {
        showToast(data.message || 'Signup failed', 'error');
        btn.textContent = 'Create Account →';
        btn.disabled    = false;
      }
    } catch {
      // Demo mode: create local session
      localStorage.setItem('gdUser', JSON.stringify({ name, email }));
      showToast(`Welcome to GD Subway, ${name}! 🎉`, 'success');
      setTimeout(() => window.location.href = 'index.html', 800);
    }
  });
}

/* ---------- Password Strength Indicator ---------- */
function setupPasswordStrength() {
  const passInput = document.getElementById('signupPassword');
  if (!passInput) return;

  passInput.addEventListener('input', () => {
    const val = passInput.value;
    const bar = document.getElementById('passBar');
    const lbl = document.getElementById('passLabel');

    let strength = 0;
    if (val.length >= 6)                    strength++;
    if (val.length >= 10)                   strength++;
    if (/[A-Z]/.test(val))                  strength++;
    if (/[0-9]/.test(val))                  strength++;
    if (/[^A-Za-z0-9]/.test(val))           strength++;

    const levels = [
      { width: '0%',   color: '',              label: '' },
      { width: '25%',  color: '#fc8181',       label: '😟 Weak' },
      { width: '50%',  color: '#f6ad55',       label: '😐 Fair' },
      { width: '75%',  color: '#68d391',       label: '😊 Good' },
      { width: '100%', color: 'var(--success)', label: '💪 Strong' },
    ];

    const level = levels[Math.min(strength, 4)];
    bar.style.width      = level.width;
    bar.style.background = level.color;
    lbl.textContent      = level.label;
    lbl.style.color      = level.color;
  });
}
