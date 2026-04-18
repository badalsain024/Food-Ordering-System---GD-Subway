/* ============================================================
   GD Subway - Landing Page JS (main.js)
   Handles featured food loading and contact form
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  loadFeaturedFoods();
  setupContactForm();
});

/* ---------- Load Featured Foods ---------- */
// Fetch top 8 food items and render them in the featured grid
async function loadFeaturedFoods() {
  const grid = document.getElementById('featuredGrid');
  if (!grid) return;

  try {
    const res   = await fetch('/api/foods');
    const foods = await res.json();

    // Show only first 8 items as featured
    renderFeaturedGrid(foods.slice(0, 8));
  } catch {
    // Fallback: use hardcoded demo data when backend is not running
    renderFeaturedGrid(getDemoFoods());
  }
}

function renderFeaturedGrid(foods) {
  const grid = document.getElementById('featuredGrid');
  if (!foods.length) {
    grid.innerHTML = '<p style="text-align:center;color:var(--text-muted)">No items available</p>';
    return;
  }
  grid.innerHTML = foods.map(food => buildFoodCard(food)).join('');
}

/* ---------- Contact Form ---------- */
function setupContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Message sent! We\'ll get back to you soon. 📨', 'success');
    form.reset();
  });
}

/* ---------- Demo Food Data (fallback) ---------- */
function getDemoFoods() {
  return [
    { id: '1', name: 'Margherita Pizza',   description: 'Classic tomato sauce with mozzarella cheese',  price: 199, category: 'Pizza',    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400', rating: 4.5 },
    { id: '2', name: 'Chicken Zinger',     description: 'Crispy fried chicken with spicy sauce',         price: 169, category: 'Burger',   image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400', rating: 4.8 },
    { id: '3', name: 'Club Sandwich',      description: 'Triple-decker with chicken and veggies',        price: 139, category: 'Sandwich', image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400', rating: 4.3 },
    { id: '4', name: 'Cold Coffee',        description: 'Chilled coffee with ice cream',                 price: 89,  category: 'Drinks',   image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400', rating: 4.7 },
    { id: '5', name: 'French Fries',       description: 'Crispy golden fries with ketchup',              price: 89,  category: 'Snacks',   image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400', rating: 4.5 },
    { id: '6', name: 'Pepperoni Pizza',    description: 'Loaded with pepperoni and cheese',              price: 249, category: 'Pizza',    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400', rating: 4.7 },
    { id: '7', name: 'Chocolate Brownie',  description: 'Warm fudgy brownie with ice cream',             price: 109, category: 'Desserts', image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400', rating: 4.8 },
    { id: '8', name: 'Mango Shake',        description: 'Fresh mango blended with milk',                 price: 79,  category: 'Drinks',   image: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=400', rating: 4.6 },
  ];
}
