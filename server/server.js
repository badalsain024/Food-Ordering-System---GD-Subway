// Main Server - Express + MongoDB for GD Subway
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/foods', require('./routes/food'));
app.use('/api/orders', require('./routes/orders'));

// Serve frontend pages
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Connect to MongoDB and start server
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅ MongoDB Connected');
    await seedData(); // Seed initial data
    app.listen(process.env.PORT, () =>
      console.log(`🚀 Server running at http://localhost:${process.env.PORT}`)
    );
  })
  .catch(err => console.error('❌ MongoDB Error:', err));

// Seed default admin + food items if DB is empty
async function seedData() {
  const User = require('./models/User');
  const Food = require('./models/Food');

  // Create default admin account
  const adminExists = await User.findOne({ role: 'admin' });
  if (!adminExists) {
    await User.create({
      name: 'Admin',
      email: 'admin@gdsubway.com',
      password: 'admin123',
      role: 'admin'
    });
    console.log('👤 Default admin created: admin@gdsubway.com / admin123');
  }

  // Seed food items if none exist
  const foodCount = await Food.countDocuments();
  if (foodCount === 0) {
    await Food.insertMany([
      // Pizza
      { name: 'Margherita Pizza', description: 'Classic tomato sauce with mozzarella cheese', price: 199, category: 'Pizza', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400', rating: 4.5 },
      { name: 'Pepperoni Pizza', description: 'Loaded with pepperoni and cheese', price: 249, category: 'Pizza', image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400', rating: 4.7 },
      { name: 'BBQ Chicken Pizza', description: 'Smoky BBQ sauce with grilled chicken', price: 279, category: 'Pizza', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', rating: 4.6 },
      // Burger
      { name: 'Classic Beef Burger', description: 'Juicy beef patty with fresh veggies', price: 149, category: 'Burger', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', rating: 4.4 },
      { name: 'Chicken Zinger', description: 'Crispy fried chicken with spicy sauce', price: 169, category: 'Burger', image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400', rating: 4.8 },
      { name: 'Veggie Burger', description: 'Healthy veggie patty with lettuce', price: 129, category: 'Burger', image: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400', rating: 4.2 },
      // Sandwich
      { name: 'Club Sandwich', description: 'Triple-decker with chicken and veggies', price: 139, category: 'Sandwich', image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400', rating: 4.3 },
      { name: 'Grilled Paneer Sandwich', description: 'Spiced paneer with mint chutney', price: 119, category: 'Sandwich', image: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400', rating: 4.5 },
      // Drinks
      { name: 'Mango Shake', description: 'Fresh mango blended with milk', price: 79, category: 'Drinks', image: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=400', rating: 4.6 },
      { name: 'Cold Coffee', description: 'Chilled coffee with ice cream', price: 89, category: 'Drinks', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400', rating: 4.7 },
      { name: 'Fresh Lime Soda', description: 'Refreshing lime with soda water', price: 59, category: 'Drinks', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400', rating: 4.3 },
      // Snacks
      { name: 'French Fries', description: 'Crispy golden fries with ketchup', price: 89, category: 'Snacks', image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400', rating: 4.5 },
      { name: 'Onion Rings', description: 'Crunchy battered onion rings', price: 99, category: 'Snacks', image: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=400', rating: 4.4 },
      // Desserts
      { name: 'Chocolate Brownie', description: 'Warm fudgy brownie with ice cream', price: 109, category: 'Desserts', image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400', rating: 4.8 },
      { name: 'Vanilla Ice Cream', description: 'Creamy vanilla scoops', price: 79, category: 'Desserts', image: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=400', rating: 4.6 }
    ]);
    console.log('🍕 Food items seeded successfully');
  }
}
