/* ============================================================
   GD Subway - Menu Page JS (menu.js)
   Handles food loading, search, filter, and sort
   ============================================================ */

let allFoods = [];       // All foods from API
let activeCategory = 'All'; // Currently selected category

document.addEventListener('DOMContentLoaded', () => {
  // Check if URL has a category param (e.g. menu.html?cat=Pizza)
  const params = new URLSearchParams(window.location.search);
  const catParam = params.get('cat');
  if (catParam) {
    activeCategory = catParam;
    // Highlight the correct tab
    document.querySelectorAll('.cat-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.cat === catParam);
    });
  }

  loadMenuFoods();
  setupSearch();
  setupCategoryTabs();
  setupSort();
});

/* ---------- Load Foods from API ---------- */
async function loadMenuFoods() {
  try {
    const res   = await fetch('/api/foods');
    allFoods    = await res.json();
  } catch {
    // Use demo data if API is unavailable
    allFoods = getDemoMenuFoods();
  }
  applyFilters();
}

/* ---------- Apply All Filters ---------- */
// Combines category, search, and sort to render filtered results
function applyFilters() {
  const search  = document.getElementById('searchInput').value.toLowerCase().trim();
  const sortVal = document.getElementById('sortSelect').value;

  let filtered = [...allFoods];

  // Category filter
  if (activeCategory !== 'All') {
    filtered = filtered.filter(f => f.category === activeCategory);
  }

  // Search filter
  if (search) {
    filtered = filtered.filter(f =>
      f.name.toLowerCase().includes(search) ||
      f.category.toLowerCase().includes(search) ||
      (f.description || '').toLowerCase().includes(search)
    );
  }

  // Sort
  if (sortVal === 'price-asc')  filtered.sort((a, b) => a.price - b.price);
  if (sortVal === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  if (sortVal === 'rating')     filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));

  renderMenu(filtered);
}

/* ---------- Render Menu Grid ---------- */
function renderMenu(foods) {
  const grid  = document.getElementById('menuGrid');
  const empty = document.getElementById('emptyState');
  const count = document.getElementById('resultsCount');

  count.textContent = `Showing ${foods.length} item${foods.length !== 1 ? 's' : ''}`;

  if (!foods.length) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  grid.innerHTML = foods.map(food => buildFoodCard(food)).join('');
}

/* ---------- Search Setup ---------- */
function setupSearch() {
  const input = document.getElementById('searchInput');
  const clear = document.getElementById('searchClear');

  // Debounced search for performance
  const debouncedFilter = debounce(applyFilters, 300);

  input.addEventListener('input', () => {
    clear.classList.toggle('hidden', !input.value);
    debouncedFilter();
  });

  clear.addEventListener('click', () => {
    input.value = '';
    clear.classList.add('hidden');
    applyFilters();
    input.focus();
  });
}

/* ---------- Category Tabs ---------- */
function setupCategoryTabs() {
  document.querySelectorAll('.cat-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeCategory = tab.dataset.cat;
      applyFilters();
    });
  });
}

/* ---------- Sort ---------- */
function setupSort() {
  document.getElementById('sortSelect').addEventListener('change', applyFilters);
}

/* ---------- Reset All Filters ---------- */
function resetFilters() {
  document.getElementById('searchInput').value = '';
  document.getElementById('sortSelect').value  = '';
  document.getElementById('searchClear').classList.add('hidden');
  activeCategory = 'All';
  document.querySelectorAll('.cat-tab').forEach(t => t.classList.toggle('active', t.dataset.cat === 'All'));
  applyFilters();
}

/* ---------- Demo Food Data ---------- */
function getDemoMenuFoods() {
  return [
    { id: '1',  name: 'Margherita Pizza',    description: 'Classic tomato sauce with mozzarella cheese',  price: 199, category: 'Pizza',    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400', rating: 4.5 },
    { id: '2',  name: 'Pepperoni Pizza',     description: 'Loaded with pepperoni and cheese',              price: 249, category: 'Pizza',    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400', rating: 4.7 },
    { id: '3',  name: 'BBQ Chicken Pizza',   description: 'Smoky BBQ sauce with grilled chicken',          price: 279, category: 'Pizza',    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', rating: 4.6 },
    { id: '4',  name: 'Classic Beef Burger', description: 'Juicy beef patty with fresh veggies',           price: 149, category: 'Burger',   image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', rating: 4.4 },
    { id: '5',  name: 'Chicken Zinger',      description: 'Crispy fried chicken with spicy sauce',         price: 169, category: 'Burger',   image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400', rating: 4.8 },
    { id: '6',  name: 'Veggie Burger',       description: 'Healthy veggie patty with lettuce',             price: 129, category: 'Burger',   image: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400', rating: 4.2 },
    { id: '7',  name: 'Club Sandwich',       description: 'Triple-decker with chicken and veggies',        price: 139, category: 'Sandwich', image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400', rating: 4.3 },
    { id: '8',  name: 'Grilled Paneer',      description: 'Spiced paneer with mint chutney',               price: 119, category: 'Sandwich', image: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400', rating: 4.5 },
    { id: '9',  name: 'Mango Shake',         description: 'Fresh mango blended with milk',                 price: 79,  category: 'Drinks',   image: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=400', rating: 4.6 },
    { id: '10', name: 'Cold Coffee',         description: 'Chilled coffee with ice cream',                 price: 89,  category: 'Drinks',   image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400', rating: 4.7 },
    { id: '11', name: 'Fresh Lime Soda',     description: 'Refreshing lime with soda water',               price: 59,  category: 'Drinks',   image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400', rating: 4.3 },
    { id: '12', name: 'French Fries',        description: 'Crispy golden fries with ketchup',              price: 89,  category: 'Snacks',   image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400', rating: 4.5 },
    { id: '13', name: 'Onion Rings',         description: 'Crunchy battered onion rings',                  price: 99,  category: 'Snacks',   image: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=400', rating: 4.4 },
    { id: '14', name: 'Chocolate Brownie',   description: 'Warm fudgy brownie with ice cream',             price: 109, category: 'Desserts', image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400', rating: 4.8 },
    { id: '15', name: 'Vanilla Ice Cream',   description: 'Creamy vanilla scoops',                         price: 79,  category: 'Desserts', image: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=400', rating: 4.6 },
  ];
}
