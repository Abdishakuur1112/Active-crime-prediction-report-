require('dotenv').config();
const connectDB = require('./config/db');
const seedDefaultUsers = require('./utils/seedUsers');

const runSeed = async () => {
  try {
    // Connect to database
    await connectDB();

    // Seed default users
    await seedDefaultUsers();

    console.log('\n=== Default Credentials ===');
    console.log('Officer Email:', process.env.DEFAULT_OFFICER_EMAIL || 'officer@crimeprediction.com');
    console.log('Officer Password:', process.env.DEFAULT_OFFICER_PASSWORD || 'Officer@123');
    console.log('Admin Email:', process.env.DEFAULT_ADMIN_EMAIL || 'admin@crimeprediction.com');
    console.log('Admin Password:', process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123');
    console.log('==========================\n');

    process.exit(0);
  } catch (err) {
    console.error('Error running seed script:', err.message);
    process.exit(1);
  }
};

runSeed();

