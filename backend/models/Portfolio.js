const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
  title: { type: String, required: true },
  client: { type: String, required: true },
  imageUrl: { type: String, required: true },
  result: { type: String, required: true }, // e.g., "300% ROI"
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Portfolio', portfolioSchema);