/* ============================================================
   GD Subway - Checkout Page JS (checkout.js)
   Renders order summary and handles order placement
   ============================================================ */

const DELIVERY_FEE = 30;

document.addEventListener('DOMContentLoaded', () => {
  // Redirect to cart if cart is empty
  if (!cart.length) {
    showToast('Your cart is empty!', 'error');
    setTimeout(() => window.location.href = 'cart.html', 1000);
    return;
  }

  // Pre-fill user details if logged in
  prefillUserDetails();
  renderCheckoutItems();
  setupPaymentOptions();
  setupPlaceOrder();
});

/* ---------- Pre-fill User Details ---------- */
function prefillUserDetails() {
  const user = JSON.parse(localStorage.getItem('gdUser') || 'null');
  if (!user) return;

  const nameEl = document.getElementById('fullName');
  if (nameEl && user.name) nameEl.value = user.name;
}

/* ---------- Render Checkout Items ---------- */
function renderCheckoutItems() {
  const container = document.getElementById('checkoutItems');
  const discount  = parseInt(sessionStorage.getItem('cartDiscount') || '0');

  container.innerHTML = cart.map(item => `
    <div class="co-item">
      <img
        src="${item.image}"
        alt="${item.name}"
        onerror="this.src='https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400'"
      />
      <div class="co-item-info">
        <div class="co-item-name">${item.name}</div>
        <div class="co-item-qty">Qty: ${item.quantity}</div>
      </div>
      <div class="co-item-price">₹${item.price * item.quantity}</div>
    </div>
  `).join('');

  const subtotal = getCartTotal();
  const total    = subtotal + DELIVERY_FEE - discount;

  document.getElementById('coSubtotal').textContent = `₹${subtotal}`;
  document.getElementById('coTotal').textContent    = `₹${total}`;

  if (discount > 0) {
    document.getElementById('coDiscountRow').classList.remove('hidden');
    document.getElementById('coDiscount').textContent = `-₹${discount}`;
  }
}

/* ---------- Payment Option Selection ---------- */
function setupPaymentOptions() {
  document.querySelectorAll('.payment-option').forEach(option => {
    option.addEventListener('click', () => {
      document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('active'));
      option.classList.add('active');
      option.querySelector('input[type="radio"]').checked = true;
    });
  });
}

/* ---------- Place Order ---------- */
function setupPlaceOrder() {
  document.getElementById('placeOrderBtn').addEventListener('click', async () => {
    // Validate required fields
    const name    = document.getElementById('fullName').value.trim();
    const phone   = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    const payment = document.querySelector('input[name="payment"]:checked')?.value || 'Cash on Delivery';

    if (!name || !phone || !address) {
      showToast('Please fill in all delivery details', 'error');
      return;
    }

    if (!/^\+?[\d\s-]{10,}$/.test(phone)) {
      showToast('Please enter a valid phone number', 'error');
      return;
    }

    const btn = document.getElementById('placeOrderBtn');
    btn.textContent = 'Placing Order...';
    btn.disabled    = true;

    // Animate progress steps
    document.getElementById('step2').classList.add('active');
    setTimeout(() => document.getElementById('step3').classList.add('active'), 500);

    const discount = parseInt(sessionStorage.getItem('cartDiscount') || '0');
    const total    = getCartTotal() + DELIVERY_FEE - discount;

    const orderData = {
      items: cart.map(item => ({
        food:     item.id,
        name:     item.name,
        price:    item.price,
        quantity: item.quantity,
        image:    item.image
      })),
      totalAmount:   total,
      address:       `${address}, ${document.getElementById('city').value}, ${document.getElementById('pincode').value}`,
      phone,
      paymentMethod: payment
    };

    try {
      const token = localStorage.getItem('gdToken');
      const res   = await fetch('/api/orders', {
        method:  'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization:  'Bearer ' + token
        },
        body: JSON.stringify(orderData)
      });
      const data = await res.json();

      if (res.ok) {
        // Save order ID for confirmation page
        sessionStorage.setItem('lastOrder', JSON.stringify({ orderId: data._id }));
        clearCart();
        setTimeout(() => window.location.href = 'order-confirm.html', 600);
      } else {
        throw new Error(data.message);
      }
    } catch {
      // Demo mode: simulate order placement
      const demoId = 'GDS' + Date.now().toString().slice(-6);
      sessionStorage.setItem('lastOrder', JSON.stringify({ orderId: demoId }));
      clearCart();
      setTimeout(() => window.location.href = 'order-confirm.html', 600);
    }
  });
}
