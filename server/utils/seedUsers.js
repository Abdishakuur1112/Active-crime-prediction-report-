const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/user.model');

const seedDefaultUsers = async () => {
  try {
    // Wait for MongoDB connection to be ready
    await mongoose.connection.db.admin().ping();
    
    // Check if users already exist
    const existingOfficer = await User.findOne({ email: process.env.DEFAULT_OFFICER_EMAIL || 'officer@crimeprediction.com' });
    const existingAdmin = await User.findOne({ email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@crimeprediction.com' });

    // Create or update Officer
    if (!existingOfficer) {
      const officerSalt = await bcrypt.genSalt(10);
      const officerPassword = await bcrypt.hash(process.env.DEFAULT_OFFICER_PASSWORD || 'Officer@123', officerSalt);
      
      const officer = new User({
        name: 'Default Officer',
        email: process.env.DEFAULT_OFFICER_EMAIL || 'officer@crimeprediction.com',
        password: officerPassword,
        role: 'Officer'
      });
      await officer.save();
      console.log('✓ Default Officer created');
    } else {
      // Update password if credentials changed
      const isPasswordValid = await bcrypt.compare(
        process.env.DEFAULT_OFFICER_PASSWORD || 'Officer@123', 
        existingOfficer.password
      );
      if (!isPasswordValid) {
        const officerSalt = await bcrypt.genSalt(10);
        existingOfficer.password = await bcrypt.hash(process.env.DEFAULT_OFFICER_PASSWORD || 'Officer@123', officerSalt);
        await existingOfficer.save();
        console.log('✓ Default Officer password updated');
      }
    }

    // Create or update Admin
    if (!existingAdmin) {
      const adminSalt = await bcrypt.genSalt(10);
      const adminPassword = await bcrypt.hash(process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123', adminSalt);
      
      const admin = new User({
        name: 'Default Admin',
        email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@crimeprediction.com',
        password: adminPassword,
        role: 'Admin'
      });
      await admin.save();
      console.log('✓ Default Admin created');
    } else {
      // Update password if credentials changed
      const isPasswordValid = await bcrypt.compare(
        process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123', 
        existingAdmin.password
      );
      if (!isPasswordValid) {
        const adminSalt = await bcrypt.genSalt(10);
        existingAdmin.password = await bcrypt.hash(process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123', adminSalt);
        await existingAdmin.save();
        console.log('✓ Default Admin password updated');
      }
    }
  } catch (err) {
    console.error('Error seeding default users:', err.message);
  }
};

module.exports = seedDefaultUsers;

