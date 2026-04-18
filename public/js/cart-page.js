/* ============================================================
   GD Subway - Cart Page JS (cart-page.js)
   Renders cart items, handles quantity, promo codes, totals
   ============================================================ */

const DELIVERY_FEE = 30;
let discount = 0;

document.addEventListener('DOMContentLoaded', () => {
  renderCartPage();
  setupPromoCode();
  setupClearCart();
});

/* ---------- Render Full Cart Page ---------- */
function renderCartPage() {
  const layout   = document.getElementById('cartLayout');
  const emptyDiv = document.getElementById('emptyCart');
  const list     = document.getElementById('cartItemsList');

  if (!cart.length) {
    // Show empty state
    layout.classList.add('hidden');
    emptyDiv.classList.remove('hidden');
    return;
  }

  layout.classList.remove('hidden');
  emptyDiv.classList.add('hidden');

  // Update item count
  document.getElementById('itemCount').textContent = getCartCount();

  // Render each cart item
  list.innerHTML = cart.map(item => `
    <div class="cart-item" id="item-${item.id}">
      <img
        src="${item.image}"
        alt="${item.name}"
        class="cart-item-img"
        onerror="this.src='https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400'"
      />
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-cat">${item.category}</div>
        <div class="cart-item-price">₹${item.price} × ${item.quantity} = <strong>₹${item.price * item.quantity}</strong></div>
      </div>
      <div class="cart-item-actions">
        <button class="remove-btn" onclick="handleRemove('${item.id}')" title="Remove item">✕</button>
        <div class="qty-control">
          <button class="qty-btn" onclick="handleQty('${item.id}', -1)">−</button>
          <span class="qty-value" id="qty-${item.id}">${item.quantity}</span>
          <button class="qty-btn" onclick="handleQty('${item.id}', +1)">+</button>
        </div>
      </div>
    </div>
  `).join('');

  updateSummary();
}

/* ---------- Handle Quantity Change ---------- */
function handleQty(id, delta) {
  updateQuantity(id, delta);

  // If item was removed (qty hit 0), re-render
  const stillExists = cart.find(i => i.id === id);
  if (!stillExists) {
    renderCartPage();
    return;
  }

  // Otherwise just update the qty display and summary
  const qtyEl = document.getElementById(`qty-${id}`);
  if (qtyEl) qtyEl.textContent = cart.find(i => i.id === id).quantity;

  // Update price display
  const item = cart.find(i => i.id === id);
  const itemEl = document.getElementById(`item-${id}`);
  if (itemEl && item) {
    itemEl.querySelector('.cart-item-price').innerHTML =
      `₹${item.price} × ${item.quantity} = <strong>₹${item.price * item.quantity}</strong>`;
  }

  document.getElementById('itemCount').textContent = getCartCount();
  updateSummary();
}

/* ---------- Handle Remove ---------- */
function handleRemove(id) {
  const itemEl = document.getElementById(`item-${id}`);
  if (itemEl) {
    // Animate out before removing
    itemEl.style.opacity = '0';
    itemEl.style.transform = 'translateX(-30px)';
    itemEl.style.transition = 'all 0.3s ease';
    setTimeout(() => {
      removeFromCart(id);
      renderCartPage();
    }, 300);
  }
}

/* ---------- Update Order Summary ---------- */
function updateSummary() {
  const subtotal = getCartTotal();
  const total    = subtotal + DELIVERY_FEE - discount;

  document.getElementById('subtotal').textContent    = `₹${subtotal}`;
  document.getElementById('deliveryFee').textContent = `₹${DELIVERY_FEE}`;
  document.getElementById('totalAmount').textContent = `₹${total}`;

  if (discount > 0) {
    document.getElementById('discountRow').classList.remove('hidden');
    document.getElementById('discountAmt').textContent = `-₹${discount}`;
  }
}

/* ---------- Promo Code ---------- */
function setupPromoCode() {
  document.getElementById('applyPromo').addEventListener('click', () => {
    const code = document.getElementById('promoInput').value.trim().toUpperCase();

    // Valid promo codes
    const promoCodes = {
      'STUDENT20': 0.20,  // 20% off
      'WELCOME10': 0.10,  // 10% off
      'GDSUBWAY':  0.15   // 15% off
    };

    if (promoCodes[code]) {
      discount = Math.round(getCartTotal() * promoCodes[code]);
      showToast(`Promo applied! You saved ₹${discount} 🎉`, 'success');
      updateSummary();
    } else {
      showToast('Invalid promo code', 'error');
    }
  });
}

/* ---------- Clear Cart Button ---------- */
function setupClearCart() {
  document.getElementById('clearCartBtn')?.addEventListener('click', () => {
    if (confirm('Clear all items from cart?')) {
      clearCart();
      renderCartPage();
      showToast('Cart cleared', 'info');
    }
  });
}
