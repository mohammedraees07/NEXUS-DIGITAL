
const express = require('express');
const BlogPost = require('../models/BlogPost');
const Contact = require('../models/Contact');
const Service = require('../models/Service');
const Portfolio = require('../models/Portfolio');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// --- PUBLIC ROUTES ---

// Get All Blogs
router.get('/blogs', async (req, res) => {
  try {
    const blogs = await BlogPost.find().sort({ date: -1 });
    res.json(blogs.map(b => ({ id: b._id, ...b.toObject() })));
  } catch (err) {
    res.status(500).json({ message: 'Error fetching blogs' });
  }
});

// Get All Services
router.get('/services', async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: 1 });
    res.json(services.map(s => ({ id: s._id, ...s.toObject() })));
  } catch (err) {
    res.status(500).json({ message: 'Error fetching services' });
  }
});

// Get All Portfolio Items
router.get('/portfolio', async (req, res) => {
  try {
    const items = await Portfolio.find().sort({ createdAt: -1 });
    res.json(items.map(i => ({ id: i._id, ...i.toObject() })));
  } catch (err) {
    res.status(500).json({ message: 'Error fetching portfolio' });
  }
});

// Submit Contact Form
router.post('/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    const newContact = new Contact({ name, email, message });
    await newContact.save();
    res.status(201).json({ message: 'Message received' });
  } catch (err) {
    res.status(500).json({ message: 'Error sending message' });
  }
});


// --- PROTECTED / ADMIN ROUTES ---

// Get All Contacts (Admin)
router.get('/contact', authMiddleware, async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Access denied' });
  
  try {
    const contacts = await Contact.find().sort({ date: -1 });
    res.json(contacts.map(c => ({ id: c._id, ...c.toObject() })));
  } catch (err) {
    res.status(500).json({ message: 'Error fetching contacts' });
  }
});

// Delete Contact (Admin)
router.delete('/contact/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Access denied' });
  try {
    await Contact.findByIdAndDelete(req.params.id);
    res.json({ message: 'Message deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting message' });
  }
});

// Create Blog (Admin)
router.post('/blogs', authMiddleware, async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Access denied' });

  try {
    const newBlog = new BlogPost(req.body);
    await newBlog.save();
    res.json({ id: newBlog._id, ...newBlog.toObject() });
  } catch (err) {
    // Return specific mongoose validation errors if available
    res.status(500).json({ message: err.message || 'Error creating blog' });
  }
});

// Delete Blog (Admin)
router.delete('/blogs/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Access denied' });
  await BlogPost.findByIdAndDelete(req.params.id);
  res.json({ message: 'Blog deleted' });
});

// Create Service (Admin)
router.post('/services', authMiddleware, async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Access denied' });
  try {
    const newService = new Service(req.body);
    await newService.save();
    res.json({ id: newService._id, ...newService.toObject() });
  } catch (err) {
    res.status(500).json({ message: 'Error creating service' });
  }
});

// Delete Service (Admin)
router.delete('/services/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Access denied' });
  await Service.findByIdAndDelete(req.params.id);
  res.json({ message: 'Service deleted' });
});

// Create Portfolio Item (Admin)
router.post('/portfolio', authMiddleware, async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Access denied' });
  try {
    const newItem = new Portfolio(req.body);
    await newItem.save();
    res.json({ id: newItem._id, ...newItem.toObject() });
  } catch (err) {
    res.status(500).json({ message: 'Error creating portfolio item' });
  }
});

// Delete Portfolio Item (Admin)
router.delete('/portfolio/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Access denied' });
  await Portfolio.findByIdAndDelete(req.params.id);
  res.json({ message: 'Item deleted' });
});

module.exports = router;
