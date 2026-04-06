const Course = require("../models/Course.model");

// @desc    Get all courses
// @route   GET /api/courses
// @access  Private
const getAllCourses = async (req, res, next) => {
  try {
    const { faculty, department, semester, academicYear } = req.query;
    const filter = {};

    // Faculty sees only own courses
    if (req.user.role === "faculty") filter.faculty = req.user._id;
    else if (faculty) filter.faculty = faculty;

    if (department) filter.department = department;
    if (semester) filter.semester = semester;
    if (academicYear) filter.academicYear = academicYear;

    const courses = await Course.find(filter)
      .populate("faculty", "name email department")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: courses.length, courses });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Private
const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate("faculty", "name email department designation");
    if (!course) return res.status(404).json({ success: false, message: "Course not found" });
    res.status(200).json({ success: true, course });
  } catch (error) {
    next(error);
  }
};

// @desc    Create course
// @route   POST /api/courses
// @access  Admin
const createCourse = async (req, res, next) => {
  try {
    const existing = await Course.findOne({ code: req.body.code.toUpperCase(), academicYear: req.body.academicYear });
    if (existing) {
      return res.status(400).json({ success: false, message: "Course code already exists for this academic year" });
    }
    const course = await Course.create(req.body);
    res.status(201).json({ success: true, message: "Course created", course });
  } catch (error) {
    next(error);
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Admin
const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!course) return res.status(404).json({ success: false, message: "Course not found" });
    res.status(200).json({ success: true, message: "Course updated", course });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Admin
const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: "Course not found" });
    res.status(200).json({ success: true, message: "Course deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse };
