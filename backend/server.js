require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs'); // Required for seeding admin
const User = require('./models/User'); // Required for seeding admin

// Environment Variable Validation
const requiredEnv = ['MONGO_URI', 'JWT_SECRET', 'API_KEY', 'STRIPE_SECRET_KEY'];
const missingEnv = requiredEnv.filter(key => !process.env[key]);

if (missingEnv.length > 0) {
  console.error("❌ CRITICAL ERROR: Missing Environment Variables");
  console.error(`Please check your backend/.env file. Missing: ${missingEnv.join(', ')}`);
}

const authRoutes = require('./routes/auth');
const aiRoutes = require('./routes/ai');
const userRoutes = require('./routes/users');
const paymentRoutes = require('./routes/payments');
const contentRoutes = require('./routes/content');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Allow frontend to talk to backend
// INCREASED LIMIT TO SUPPORT IMAGE UPLOADS
app.use(express.json({ limit: '50mb' })); 
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// --- SEEDING FUNCTION ---
const createDefaultAdmin = async () => {
  try {
    const adminEmail = 'admin@nexus.com';
    const adminPass = 'admin123';
    
    // Check if the specific admin email exists
    let adminUser = await User.findOne({ email: adminEmail });
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPass, salt);

    if (!adminUser) {
      // Create new if doesn't exist
      adminUser = new User({
        name: 'Nexus Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'ADMIN',
        subscriptionTier: 'AGENCY'
      });
      await adminUser.save();
      console.log('──────────────────────────────────────────────────────────');
      console.log('👤 Admin Account Created Successfully');
    } else {
      // Force update existing account to ensure access
      adminUser.password = hashedPassword;
      adminUser.role = 'ADMIN'; // Ensure role is ADMIN
      adminUser.subscriptionTier = 'AGENCY';
      await adminUser.save();
      console.log('──────────────────────────────────────────────────────────');
      console.log('👤 Admin Account Reset/Updated');
    }

    console.log(`📧 Email:    ${adminEmail}`);
    console.log(`🔑 Password: ${adminPass}`);
    console.log('──────────────────────────────────────────────────────────');
    
  } catch (err) {
    console.error('Error seeding admin:', err);
  }
};

// Database Connection
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅ MongoDB Connected');
    await createDefaultAdmin(); // Run seed check on startup
  })
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
    console.log('   Ensure MongoDB is running locally or your Atlas URI is correct.');
  });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/users', userRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/content', contentRoutes);

// Basic Health Check
app.get('/', (req, res) => {
  res.send({ status: 'Online', message: 'Nexus Digital API is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});