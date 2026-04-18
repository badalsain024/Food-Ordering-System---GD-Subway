// Food Model - stores all menu items
const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true },
  category: {
    type: String,
    required: true,
    enum: ['Pizza', 'Burger', 'Sandwich', 'Drinks', 'Snacks', 'Desserts']
  },
  image: { type: String, required: true }, // URL of food image
  rating: { type: Number, default: 4.0, min: 1, max: 5 },
  isAvailable: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Food', foodSchema);
