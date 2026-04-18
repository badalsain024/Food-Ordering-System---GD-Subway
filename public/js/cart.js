/* ============================================================
   GD Subway - Cart System (cart.js)
   Manages cart state using localStorage
   ============================================================ */

/* ---------- Cart State ---------- */
// Load cart from localStorage on page load
let cart = JSON.parse(localStorage.getItem('gdCart') || '[]');

/* ---------- Save Cart ---------- */
function saveCart() {
  localStorage.setItem('gdCart', JSON.stringify(cart));
  updateCartCount();
}

/* ---------- Update Cart Count Badge ---------- */
function updateCartCount() {
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  const badge = document.getElementById('cartCount');
  if (badge) {
    badge.textContent = total;
    // Animate badge on update
    badge.style.transform = 'scale(1.4)';
    setTimeout(() => badge.style.transform = 'scale(1)', 200);
  }
}

/* ---------- Add Item to Cart ---------- */
function addToCart(food) {
  const id = food._id || food.id;
  const existing = cart.find(item => item.id === id);

  if (existing) {
    // Increase quantity if already in cart
    existing.quantity += 1;
    showToast(`${food.name} quantity updated!`, 'success');
  } else {
    // Add new item
    cart.push({
      id,
      name:     food.name,
      price:    food.price,
      image:    food.image,
      category: food.category,
      quantity: 1
    });
    showToast(`${food.name} added to cart! 🛒`, 'success');
  }

  saveCart();

  // Visual feedback on the button
  const btn = document.getElementById(`cartBtn-${id}`);
  if (btn) {
    btn.classList.add('added');
    btn.textContent = '✓ Added!';
    setTimeout(() => {
      btn.classList.remove('added');
      btn.textContent = '🛒 Add to Cart';
    }, 1500);
  }
}

/* ---------- Remove Item from Cart ---------- */
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
}

/* ---------- Update Item Quantity ---------- */
function updateQuantity(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;

  item.quantity += delta;

  if (item.quantity <= 0) {
    // Remove item if quantity reaches 0
    removeFromCart(id);
  } else {
    saveCart();
  }
}

/* ---------- Clear Entire Cart ---------- */
function clearCart() {
  cart = [];
  saveCart();
}

/* ---------- Get Cart Total ---------- */
function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

/* ---------- Get Cart Item Count ---------- */
function getCartCount() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

// Initialize cart count on every page load
document.addEventListener('DOMContentLoaded', updateCartCount);
