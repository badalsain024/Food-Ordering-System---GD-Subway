/* ============================================================
   GD Subway - Utility Functions (utils.js)
   Shared helpers used across all pages
   ============================================================ */

/* ---------- Toast Notifications ---------- */
// Show a toast message at bottom-right of screen
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  // Icon based on type
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span> ${message}`;

  container.appendChild(toast);

  // Auto-remove after 3 seconds
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

/* ---------- Page Loader ---------- */
// Hide the page loader once DOM is ready
window.addEventListener('load', () => {
  const loader = document.getElementById('page-loader');
  if (loader) {
    loader.style.opacity = '0';
    setTimeout(() => loader.remove(), 400);
  }
});

/* ---------- Navbar Scroll Effect ---------- */
// Add shadow to navbar when user scrolls down
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (navbar) {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  }
});

/* ---------- Hamburger Menu ---------- */
// Toggle mobile nav links
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  // Close nav when a link is clicked
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

/* ---------- Auth Nav Render ---------- */
// Show login button or user name in navbar based on session
function renderAuthNav() {
  const authNav = document.getElementById('authNav');
  if (!authNav) return;

  const user = JSON.parse(localStorage.getItem('gdUser') || 'null');

  if (user) {
    // Show user avatar + name with dropdown
    authNav.innerHTML = `
      <div class="user-nav" id="userNavDrop">
        <div class="user-nav-btn" onclick="toggleUserDrop()">
          <div class="user-avatar">${user.name[0].toUpperCase()}</div>
          <span>${user.name.split(' ')[0]}</span>
          <span style="font-size:0.7rem">▼</span>
        </div>
        <div class="user-drop hidden" id="userDrop">
          <a href="#" onclick="logoutUser()">🚪 Logout</a>
        </div>
      </div>
    `;
  } else {
    authNav.innerHTML = `<a href="login.html" class="btn btn-primary btn-sm">Login</a>`;
  }
}

function toggleUserDrop() {
  document.getElementById('userDrop')?.classList.toggle('hidden');
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
  if (!e.target.closest('#userNavDrop')) {
    document.getElementById('userDrop')?.classList.add('hidden');
  }
});

function logoutUser() {
  localStorage.removeItem('gdUser');
  localStorage.removeItem('gdToken');
  showToast('Logged out successfully', 'info');
  setTimeout(() => window.location.href = 'index.html', 800);
}

// Run auth nav render on every page
document.addEventListener('DOMContentLoaded', renderAuthNav);

/* ---------- Food Card Builder ---------- */
// Reusable function to build a food card HTML string
function buildFoodCard(food) {
  const id    = food._id || food.id;
  const stars = '⭐'.repeat(Math.round(food.rating || 4));

  return `
    <div class="food-card" data-id="${id}">
      <div class="food-card-img">
        <img
          src="${food.image}"
          alt="${food.name}"
          loading="lazy"
          onerror="this.src='https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400'"
        />
        <span class="food-card-badge">${food.category}</span>
      </div>
      <div class="food-card-body">
        <div class="food-card-name">${food.name}</div>
        <div class="food-card-desc">${food.description || 'Freshly prepared just for you'}</div>
        <div class="food-card-footer">
          <div class="food-price">₹${food.price} <span>/ serving</span></div>
          <div class="food-rating">⭐ ${food.rating || 4.0}</div>
        </div>
        <button
          class="add-cart-btn"
          onclick="addToCart(${JSON.stringify(food).replace(/"/g, '&quot;')})"
          id="cartBtn-${id}"
        >
          🛒 Add to Cart
        </button>
      </div>
    </div>
  `;
}

/* ---------- Format Currency ---------- */
function formatPrice(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

/* ---------- Debounce ---------- */
// Delay function execution (used for search input)
function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
