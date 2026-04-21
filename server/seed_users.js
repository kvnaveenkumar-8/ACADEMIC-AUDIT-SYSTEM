const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./src/models/User.model');

const usersToSeed = [
  // Admin
  { name: 'System Admin', email: 'admin@aams.edu', role: 'admin', department: 'Administration' },
  
  // Faculty
  { name: 'Dr. John Doe', email: 'johndoe@aams.edu', role: 'faculty', department: 'Computer Science' },
  { name: 'Dr. Jane Smith', email: 'janesmith@aams.edu', role: 'faculty', department: 'Information Technology' },
  { name: 'Dr. Robert Brown', email: 'robertbrown@aams.edu', role: 'faculty', department: 'Data Science' },
  
  // Reviewers
  { name: 'Dr. Emily White', email: 'emilywhite@aams.edu', role: 'reviewer', department: 'External Audit' },
  { name: 'Dr. Michael Green', email: 'michaelgreen@aams.edu', role: 'reviewer', department: 'External Audit' },
  { name: 'Dr. Sarah Wilson', email: 'sarahwilson@aams.edu', role: 'reviewer', department: 'External Audit' }
];

async function seedUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB successfully');

    for (let u of usersToSeed) {
      let existingUser = await User.findOne({ email: u.email });
      if (existingUser) {
        existingUser.name = u.name;
        existingUser.role = u.role;
        existingUser.department = u.department;
        existingUser.password = 'password123'; // Will be hashed by pre-save hook
        await existingUser.save();
        console.log(`Updated existing user: ${u.email}`);
      } else {
        const newUser = new User({ ...u, password: 'password123' });
        await newUser.save();
        console.log(`Created new user: ${u.email}`);
      }
    }
    
    console.log('\nAll users created with the password: "password123"');
    
  } catch (error) {
    console.error('Error seeding users:', error);
  } finally {
    process.exit(0);
  }
}

seedUsers();
