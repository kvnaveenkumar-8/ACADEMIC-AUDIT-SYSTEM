const mongoose = require("mongoose");
const path = require("path");

require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const User = require("../models/User.model");
const AuditCycle = require("../models/AuditCycle.model");
const Course = require("../models/Course.model");

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ MongoDB Atlas connected for seeding");
};

const seed = async () => {
  try {
    await connectDB();

    // Clear database
    await User.deleteMany({});
    await AuditCycle.deleteMany({});
    await Course.deleteMany({});

    console.log("🗑 Old data removed");

    /*
    =========================
    CREATE USERS
    =========================
    */

    const admin = await User.create({
      name: "System Admin",
      email: "admin@aams.com",
      password: "123456",
      role: "admin",
      department: "Administration",
      designation: "System Administrator"
    });

    const reviewer = await User.create({
      name: "Audit Reviewer",
      email: "reviewer@aams.com",
      password: "123456",
      role: "reviewer",
      department: "Quality Assurance",
      designation: "Academic Reviewer"
    });

    const faculty1 = await User.create({
      name: "Dr John Faculty",
      email: "faculty1@aams.com",
      password: "123456",
      role: "faculty",
      department: "Computer Science",
      designation: "Assistant Professor",
      qualification: "PhD",
      experience: "8 Years",
      specialization: "Data Structures"
    });

    const faculty2 = await User.create({
      name: "Dr Sarah Faculty",
      email: "faculty2@aams.com",
      password: "123456",
      role: "faculty",
      department: "Computer Science",
      designation: "Associate Professor",
      qualification: "PhD",
      experience: "12 Years",
      specialization: "Machine Learning"
    });

    console.log("👥 Users created");

    /*
    =========================
    CREATE AUDIT CYCLE
    =========================
    */

    const auditCycle = await AuditCycle.create({
      name: "Academic Audit 2025",
      description: "Annual Academic Audit for Teaching Quality",
      startDate: new Date("2025-01-01"),
      endDate: new Date("2025-12-31"),
      status: "active",
      createdBy: admin._id,
      departments: ["Computer Science"],
      assignedReviewers: [reviewer._id]
    });

    console.log("📅 Audit cycle created");

    /*
    =========================
    CREATE COURSES
    =========================
    */

    await Course.create([
      {
        code: "CS101",
        name: "Programming Fundamentals",
        department: "Computer Science",
        semester: "1",
        credits: 4,
        hoursPerWeek: 5,
        type: "Theory",
        faculty: faculty1._id,
        studentCount: 60,
        academicYear: "2024-25"
      },
      {
        code: "CS201",
        name: "Data Structures",
        department: "Computer Science",
        semester: "2",
        credits: 4,
        hoursPerWeek: 5,
        type: "Theory",
        faculty: faculty1._id,
        studentCount: 58,
        academicYear: "2024-25"
      },
      {
        code: "CS301",
        name: "Machine Learning",
        department: "Computer Science",
        semester: "5",
        credits: 3,
        hoursPerWeek: 3,
        type: "Elective",
        faculty: faculty2._id,
        studentCount: 42,
        academicYear: "2024-25"
      }
    ]);

    console.log("📚 Courses created");

    console.log("\n✅ DATABASE SEEDED SUCCESSFULLY\n");

    console.log("🔑 LOGIN DETAILS\n");

    console.log("ADMIN");
    console.log("Email: admin@aams.com");
    console.log("Password: 123456\n");

    console.log("FACULTY");
    console.log("Email: faculty1@aams.com");
    console.log("Password: 123456\n");

    console.log("FACULTY");
    console.log("Email: faculty2@aams.com");
    console.log("Password: 123456\n");

    console.log("REVIEWER");
    console.log("Email: reviewer@aams.com");
    console.log("Password: 123456\n");

    process.exit();

  } catch (err) {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  }
};

seed();