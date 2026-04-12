const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');

const seedAdmin = async () => {
  try {
    await connectDB();
    console.log('DB connected for seeding...');

    const adminEmail = 'admin@kundutech.com';
    const adminPassword = 'admin123';
    const adminExists = await User.findOne({ email: adminEmail });

    if (adminExists) {
      console.log('Admin already exists!');
      process.exit(0);
    }

    const adminUser = await User.create({
      name: 'Admin User',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      emailVerified: true,
      isActive: true
    });

    console.log('Admin created successfully!');
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
    console.log('Login at: http://localhost:3000/auth/login');
    console.log('Redirects to /admin/dashboard');
  } catch (err) {
    console.error('Error seeding admin:', err);
  } finally {
    await mongoose.connection.close();
    console.log('DB connection closed.');
  }
};

seedAdmin();
