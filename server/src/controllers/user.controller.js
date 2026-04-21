const User = require("../models/User.model");
const AuditCycle = require("../models/AuditCycle.model");
const Submission = require("../models/Submission.model");
const Review = require("../models/Review.model");

// @desc    Get all users
// @route   GET /api/users
// @access  Admin
const getAllUsers = async (req, res, next) => {
  try {
    const { role, isActive, search } = req.query;
    const filter = {};

    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === "true";
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { department: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Admin
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Create user (admin)
// @route   POST /api/users
// @access  Admin
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, department, designation, phone, qualification, experience, specialization } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: "Email already in use" });
    }

    const user = await User.create({
      name, email, password, role, department, designation,
      phone, qualification, experience, specialization,
    });

    res.status(201).json({ success: true, message: "User created successfully", user });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Admin
const updateUser = async (req, res, next) => {
  try {
    const { password, ...updateData } = req.body; // exclude password here
    const user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, message: "User updated successfully", user });
  } catch (error) {
    next(error);
  }
};

// @desc    Deactivate / Activate user
// @route   PATCH /api/users/:id/toggle-status
// @access  Admin
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    user.isActive = !user.isActive;
    await user.save();
    res.status(200).json({
      success: true,
      message: `User ${user.isActive ? "activated" : "deactivated"} successfully`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Admin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// @desc    Update own profile (faculty / reviewer)
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const allowed = ["name", "phone", "designation", "qualification", "experience", "specialization"];
    const updates = {};
    allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true, runValidators: true,
    });
    res.status(200).json({ success: true, message: "Profile updated", user });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk Create users (CSV)
// @route   POST /api/users/bulk-upload
// @access  Admin
const bulkCreateUsers = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Please upload a CSV file" });
    }

    const csvContent = req.file.buffer.toString("utf-8");
    const lines = csvContent.split(/\r?\n/).filter(line => line.trim().length > 0);
    
    if (lines.length < 2) {
      return res.status(400).json({ success: false, message: "CSV file is empty or missing data rows" });
    }

    const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
    const emailIndex = headers.indexOf("email");
    const nameIndex = headers.indexOf("name");
    const roleIndex = headers.indexOf("role");
    const deptIndex = headers.indexOf("department");

    if (emailIndex === -1 || nameIndex === -1 || roleIndex === -1) {
      return res.status(400).json({ success: false, message: "CSV must contain headers: name, email, role" });
    }

    let createdCount = 0;
    const errors = [];

    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(",");
      const email = parts[emailIndex]?.trim();
      const name = parts[nameIndex]?.trim();
      const role = parts[roleIndex]?.trim().toLowerCase();
      const department = deptIndex !== -1 ? parts[deptIndex]?.trim() : "";

      if (!email || !name || !role) {
         errors.push(`Row ${i + 1}: Missing required fields`);
         continue;
      }
      
      try {
        const existing = await User.findOne({ email });
        if (!existing) {
          await User.create({
            name,
            email,
            role,
            department,
            password: "password123"
          });
          createdCount++;
        } else {
          errors.push(`Row ${i + 1}: Email ${email} already exists`);
        }
      } catch (err) {
        errors.push(`Row ${i + 1}: ${err.message}`);
      }
    }

    res.status(200).json({
      success: true,
      message: `Successfully created ${createdCount} users.`,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get real-time notifications for the logged-in user
// @route   GET /api/users/notifications
// @access  Private
const getNotifications = async (req, res, next) => {
  try {
    const user = req.user;
    const notifications = [];

    if (user.role === 'admin') {
      const recentReviews = await Review.find().sort({ createdAt: -1 }).limit(5).populate('reviewer', 'name').populate('submission', 'courseName');
      recentReviews.forEach(r => {
        notifications.push({
          id: `review-${r._id}`,
          title: 'Review Submitted',
          message: `${r.reviewer?.name || 'A reviewer'} submitted a ${r.verdict.replace('_', ' ')} review for ${r.submission?.courseName || 'a course'}.`,
          date: r.createdAt,
          type: r.verdict === 'approved' ? 'success' : 'warning'
        });
      });
    } else if (user.role === 'reviewer') {
      const cycles = await AuditCycle.find({ assignedReviewers: user._id, status: { $in: ['active'] } });
      cycles.forEach(c => {
        notifications.push({
          id: `cycle-${c._id}`,
          title: 'Audit Cycle Active',
          message: `You are assigned to the active audit cycle: ${c.name}.`,
          date: c.createdAt,
          type: 'info'
        });
      });
      const pendingSubmissions = await Submission.find({ assignedReviewer: user._id, status: 'under_review' });
      if (pendingSubmissions.length > 0) {
        notifications.push({
          id: 'pending-subs',
          title: 'Pending Reviews',
          message: `You have ${pendingSubmissions.length} new submission(s) pending your review.`,
          date: new Date(),
          type: 'warning'
        });
      }
    } else if (user.role === 'faculty') {
      if (user.department) {
        const cycles = await AuditCycle.find({ departments: user.department, status: 'active' });
        cycles.forEach(c => {
          notifications.push({
            id: `fcycle-${c._id}`,
            title: 'Active Audit Cycle',
            message: `A new audit cycle "${c.name}" is now active for your department.`,
            date: c.createdAt,
            type: 'info'
          });
        });
      }
      const subs = await Submission.find({ faculty: user._id, status: { $in: ['approved', 'revision_required', 'rejected'] } }).sort({ updatedAt: -1 }).limit(3);
      subs.forEach(s => {
        notifications.push({
          id: `sub-${s._id}`,
          title: `Submission ${s.status.replace('_', ' ')}`,
          message: `Your audit submission for ${s.courseName} was marked as ${s.status.replace('_', ' ')}.`,
          date: s.updatedAt,
          type: s.status === 'approved' ? 'success' : 'error'
        });
      });
    }

    notifications.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.status(200).json({ success: true, count: notifications.length, notifications });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, toggleUserStatus, deleteUser, updateProfile, bulkCreateUsers, getNotifications };
