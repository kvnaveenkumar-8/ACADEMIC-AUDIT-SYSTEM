const Submission = require("../models/Submission.model");
const User = require("../models/User.model");
const Review = require("../models/Review.model");

const adminDashboard = async (req, res, next) => {
  try {
    const [totalFaculty, totalReviewers] = await Promise.all([
      User.countDocuments({ role: "faculty", isActive: true }),
      User.countDocuments({ role: "reviewer", isActive: true }),
    ]);

    const submissionStats = await Submission.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const statMap = {};
    submissionStats.forEach((s) => (statMap[s._id] = s.count));

    // Bar graph data — audits by audit cycle name
    const cycleData = await Submission.aggregate([
      { $group: { _id: "$auditCycle", total: { $sum: 1 },
          approved:  { $sum: { $cond: [{ $eq: ["$status","approved"]  }, 1, 0] } },
          rejected:  { $sum: { $cond: [{ $eq: ["$status","rejected"]  }, 1, 0] } },
          pending:   { $sum: { $cond: [{ $in:  ["$status",["submitted","under_review"]] }, 1, 0] } },
        }
      },
      { $sort: { _id: 1 } },
    ]);

    // Department-wise stats
    const deptProgress = await Submission.aggregate([
      { $group: { _id: "$department",
          submitted: { $sum: 1 },
          approved:  { $sum: { $cond: [{ $eq: ["$status","approved"] }, 1, 0] } },
        }
      },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalFaculty, totalReviewers,
        submissions: {
          total:           Object.values(statMap).reduce((a,b)=>a+b,0),
          submitted:       statMap["submitted"]        || 0,
          underReview:     statMap["under_review"]     || 0,
          approved:        statMap["approved"]         || 0,
          revisionRequired:statMap["revision_required"]|| 0,
          rejected:        statMap["rejected"]         || 0,
        },
        cycleData,
        deptProgress,
      },
    });
  } catch (error) { next(error); }
};

const facultyDashboard = async (req, res, next) => {
  try {
    const submissions = await Submission.find({ faculty: req.user._id }).sort({ createdAt: -1 });
    const statusCount = {};
    submissions.forEach((s) => { statusCount[s.status] = (statusCount[s.status]||0)+1; });
    res.status(200).json({ success: true, stats: {
      totalSubmissions: submissions.length, statusBreakdown: statusCount,
      recentSubmissions: submissions.slice(0,5),
    }});
  } catch (error) { next(error); }
};

const reviewerDashboard = async (req, res, next) => {
  try {
    const [assigned, completed, pending] = await Promise.all([
      Submission.countDocuments({ assignedReviewer: req.user._id }),
      Review.countDocuments({ reviewer: req.user._id }),
      Submission.countDocuments({ assignedReviewer: req.user._id, status: "under_review" }),
    ]);
    const recentReviews = await Review.find({ reviewer: req.user._id })
      .populate("submission")
      .sort({ createdAt: -1 }).limit(5);
    res.status(200).json({ success: true, stats: { assigned, completed, pending, recentReviews } });
  } catch (error) { next(error); }
};

const complianceReport = async (req, res, next) => {
  try {
    const { cycleId } = req.params;
    const allFaculty = await User.find({ role: "faculty", isActive: true });
    const submissions = await Submission.find({ auditCycle: cycleId })
      .populate("faculty", "name email department");
    const submittedIds = [...new Set(submissions.map(s=>s.faculty?._id?.toString()))];
    const notSubmitted = allFaculty.filter(f=>!submittedIds.includes(f._id.toString()));
    res.status(200).json({ success: true,
      totalFaculty: allFaculty.length, submitted: submittedIds.length,
      notSubmitted: notSubmitted.length, submissions,
      pendingFaculty: notSubmitted.map(f=>({ name:f.name, email:f.email, department:f.department })),
    });
  } catch (error) { next(error); }
};

module.exports = { adminDashboard, facultyDashboard, reviewerDashboard, complianceReport };