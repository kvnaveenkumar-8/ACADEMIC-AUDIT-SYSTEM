const Submission = require("../models/Submission.model");

// GET all submissions — role filtered
const getAllSubmissions = async (req, res, next) => {
  try {
    const { status } = req.query;
    let filter = {};
    if (req.user.role === "faculty")   filter.faculty = req.user._id;
    if (req.user.role === "reviewer")  filter.assignedReviewer = req.user._id;
    if (status) filter.status = status;

    const submissions = await Submission.find(filter)
      .populate("faculty", "name email department designation")
      .populate("assignedReviewer", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: submissions.length, submissions });
  } catch (error) { next(error); }
};

// GET single submission
const getSubmissionById = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate("faculty", "name email department designation phone")
      .populate("assignedReviewer", "name email");

    if (!submission) return res.status(404).json({ success: false, message: "Submission not found" });

    if (req.user.role === "faculty" && submission.faculty._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Access denied" });

    res.status(200).json({ success: true, submission });
  } catch (error) { next(error); }
};

// POST create submission (faculty)
const createSubmission = async (req, res, next) => {
  try {
    const {
      auditCycle, courseName, courseCode, department, semester, academicYear,
      numberOfStudents, passPercentage, failPercentage, absentPercentage,
      highestMark, lowestMark, averageMark, gradeDistribution,
      teachingMethodology, syllabusCompletion, remarks,
    } = req.body;

    const documents = (req.files || []).map((f) => ({
      originalName: f.originalname,
      filename: f.filename,
      path: f.path,
      size: f.size,
    }));

    const submission = await Submission.create({
      auditCycle, courseName, courseCode, department, semester, academicYear,
      numberOfStudents: Number(numberOfStudents),
      passPercentage: Number(passPercentage),
      failPercentage: Number(failPercentage),
      absentPercentage: Number(absentPercentage) || 0,
      highestMark: highestMark ? Number(highestMark) : undefined,
      lowestMark:  lowestMark  ? Number(lowestMark)  : undefined,
      averageMark: averageMark ? Number(averageMark) : undefined,
      gradeDistribution: gradeDistribution ? JSON.parse(gradeDistribution) : undefined,
      teachingMethodology, syllabusCompletion: syllabusCompletion ? Number(syllabusCompletion) : undefined,
      remarks, documents,
      faculty: req.user._id,
      status: "submitted",
    });

    res.status(201).json({ success: true, message: "Submission created successfully", submission });
  } catch (error) { next(error); }
};

// PATCH assign reviewer (admin)
const assignReviewer = async (req, res, next) => {
  try {
    const { reviewerId } = req.body;
    const submission = await Submission.findByIdAndUpdate(
      req.params.id,
      { assignedReviewer: reviewerId, status: "under_review" },
      { new: true }
    ).populate("assignedReviewer", "name email");
    if (!submission) return res.status(404).json({ success: false, message: "Submission not found" });
    res.status(200).json({ success: true, message: "Reviewer assigned", submission });
  } catch (error) { next(error); }
};

// DELETE submission
const deleteSubmission = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.id);
    if (!submission) return res.status(404).json({ success: false, message: "Submission not found" });
    if (req.user.role === "faculty" && submission.faculty.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Access denied" });
    await submission.deleteOne();
    res.status(200).json({ success: true, message: "Submission deleted" });
  } catch (error) { next(error); }
};

module.exports = { getAllSubmissions, getSubmissionById, createSubmission, assignReviewer, deleteSubmission };