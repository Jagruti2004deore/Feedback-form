require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/event-feedback', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
      console.error(' ADMIN_EMAIL or ADMIN_PASSWORD missing in .env');
      process.exit(1);
    }

    const existingAdmin = await User.findOne({ email: process.env.ADMIN_EMAIL });

    if (existingAdmin) {
      console.log(' Admin user already exists:', existingAdmin.email);
    } else {
      const admin = new User({
        name: 'Admin',
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        role: 'admin',
      });
      await admin.save();
      console.log(' Admin user created successfully:', admin.email);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error(' Error creating admin user:', err.message);
    process.exit(1);
  }
};

createAdmin();
