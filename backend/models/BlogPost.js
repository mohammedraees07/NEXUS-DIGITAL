const mongoose = require('mongoose');

const blogPostSchema = new mongoose.Schema({
  title: { type: String, required: true },
  excerpt: { type: String, required: true },
  content: { type: String, required: true },
  author: { type: String, default: 'Admin' },
  imageUrl: { type: String, default: 'https://picsum.photos/800/400' },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('BlogPost', blogPostSchema);