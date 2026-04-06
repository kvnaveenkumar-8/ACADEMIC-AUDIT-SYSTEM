const Review = require("../models/Review.model");
const Submission = require("../models/Submission.model");

// POST submit review
const submitReview = async (req, res, next) => {
  try {
    const { submissionId, verdict, feedback, starRatings } = req.body;

    const submission = await Submission.findById(submissionId);
    if (!submission) return res.status(404).json({ success: false, message: "Submission not found" });

    if (req.user.role === "reviewer" &&
        submission.assignedReviewer?.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Not assigned to this submission" });

    const existing = await Review.findOne({ submission: submissionId, reviewer: req.user._id });
    if (existing) return res.status(400).json({ success: false, message: "Already reviewed this submission" });

    const review = await Review.create({
      submission: submissionId,
      reviewer: req.user._id,
      verdict, feedback, starRatings,
    });

    const statusMap = { approved: "approved", revision_required: "revision_required", rejected: "rejected" };
    await Submission.findByIdAndUpdate(submissionId, { status: statusMap[verdict] });

    res.status(201).json({ success: true, message: "Review submitted", review });
  } catch (error) { next(error); }
};

// GET reviews for a submission
const getReviewsBySubmission = async (req, res, next) => {
  try {
    const reviews = await Review.find({ submission: req.params.submissionId })
      .populate("reviewer", "name email department")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: reviews.length, reviews });
  } catch (error) { next(error); }
};

// GET my reviews (reviewer)
const getMyReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ reviewer: req.user._id })
      .populate("submission")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, reviews });
  } catch (error) { next(error); }
};

// GET all reviews (admin)
const getAllReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate("reviewer", "name email department")
      .populate("submission")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: reviews.length, reviews });
  } catch (error) { next(error); }
};

// PUT update review
const updateReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: "Review not found" });
    if (review.reviewer.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Access denied" });

    const { verdict, feedback, starRatings } = req.body;
    if (verdict) review.verdict = verdict;
    if (feedback) review.feedback = feedback;
    if (starRatings) review.starRatings = starRatings;
    await review.save();

    if (verdict) {
      const statusMap = { approved: "approved", revision_required: "revision_required", rejected: "rejected" };
      await Submission.findByIdAndUpdate(review.submission, { status: statusMap[verdict] });
    }
    res.status(200).json({ success: true, message: "Review updated", review });
  } catch (error) { next(error); }
};

module.exports = { submitReview, getReviewsBySubmission, getMyReviews, getAllReviews, updateReview };