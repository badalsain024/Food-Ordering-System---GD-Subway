/* ============================================================
   GD Subway - Admin Shared JS (admin.js)
   Auth guard, sidebar toggle, logout — shared across admin pages
   ============================================================ */

/* ---------- Admin Auth Guard ---------- */
// Redirect to login if no admin token found
function checkAdminAuth() {
  const token = localStorage.getItem('adminToken');
  if (!token) {
    window.location.href = 'login.html';
  }
}

/* ---------- Sidebar Toggle (Mobile) ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const toggle  = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('adminSidebar');

  if (toggle && sidebar) {
    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
      if (window.innerWidth < 900 &&
          !sidebar.contains(e.target) &&
          !toggle.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    });
  }

  // Logout button
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    showToast('Logged out successfully', 'info');
    setTimeout(() => window.location.href = 'login.html', 600);
  });
});
