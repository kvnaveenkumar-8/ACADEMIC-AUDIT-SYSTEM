const AuditCycle = require("../models/AuditCycle.model");
const Submission = require("../models/Submission.model");

// @desc    Get all audit cycles
// @route   GET /api/audit-cycles
// @access  Private
const getAllCycles = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const cycles = await AuditCycle.find(filter)
      .populate("createdBy", "name email")
      .populate("assignedReviewers", "name email department")
      .sort({ createdAt: -1 });

    // Attach submission counts
    const cyclesWithCounts = await Promise.all(
      cycles.map(async (cycle) => {
        const totalSubmissions = await Submission.countDocuments({ auditCycle: cycle._id });
        const approvedSubmissions = await Submission.countDocuments({ auditCycle: cycle._id, status: "approved" });
        return { ...cycle.toObject(), totalSubmissions, approvedSubmissions };
      })
    );

    res.status(200).json({ success: true, count: cycles.length, cycles: cyclesWithCounts });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single audit cycle
// @route   GET /api/audit-cycles/:id
// @access  Private
const getCycleById = async (req, res, next) => {
  try {
    const cycle = await AuditCycle.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("assignedReviewers", "name email department");
    if (!cycle) return res.status(404).json({ success: false, message: "Audit cycle not found" });
    res.status(200).json({ success: true, cycle });
  } catch (error) {
    next(error);
  }
};

// @desc    Create audit cycle
// @route   POST /api/audit-cycles
// @access  Admin
const createCycle = async (req, res, next) => {
  try {
    const { name, description, startDate, endDate, departments, assignedReviewers } = req.body;

    if (new Date(endDate) <= new Date(startDate)) {
      return res.status(400).json({ success: false, message: "End date must be after start date" });
    }

    const cycle = await AuditCycle.create({
      name, description, startDate, endDate,
      departments, assignedReviewers,
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, message: "Audit cycle created", cycle });
  } catch (error) {
    next(error);
  }
};

// @desc    Update audit cycle
// @route   PUT /api/audit-cycles/:id
// @access  Admin
const updateCycle = async (req, res, next) => {
  try {
    const cycle = await AuditCycle.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!cycle) return res.status(404).json({ success: false, message: "Audit cycle not found" });
    res.status(200).json({ success: true, message: "Cycle updated", cycle });
  } catch (error) {
    next(error);
  }
};

// @desc    Change cycle status
// @route   PATCH /api/audit-cycles/:id/status
// @access  Admin
const updateCycleStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ["upcoming", "active", "completed", "cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value" });
    }
    const cycle = await AuditCycle.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!cycle) return res.status(404).json({ success: false, message: "Audit cycle not found" });
    res.status(200).json({ success: true, message: `Cycle status updated to '${status}'`, cycle });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete audit cycle
// @route   DELETE /api/audit-cycles/:id
// @access  Admin
const deleteCycle = async (req, res, next) => {
  try {
    const submissionCount = await Submission.countDocuments({ auditCycle: req.params.id });
    if (submissionCount > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete cycle with existing submissions",
      });
    }
    const cycle = await AuditCycle.findByIdAndDelete(req.params.id);
    if (!cycle) return res.status(404).json({ success: false, message: "Audit cycle not found" });
    res.status(200).json({ success: true, message: "Audit cycle deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllCycles, getCycleById, createCycle, updateCycle, updateCycleStatus, deleteCycle };
