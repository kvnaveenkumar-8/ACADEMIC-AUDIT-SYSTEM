const express = require("express");
const router = express.Router();
const {
  submitReview, getReviewsBySubmission, getMyReviews,
  updateReview, getAllReviews,
} = require("../controllers/review.controller");
const { protect, authorize } = require("../middleware/auth.middleware");
const { body } = require("express-validator");
const validate = require("../middleware/validate.middleware");

router.use(protect);

router.get("/", authorize("admin"), getAllReviews);
router.get("/my", authorize("reviewer"), getMyReviews);
router.get("/submission/:submissionId", getReviewsBySubmission);

router.post(
  "/",
  authorize("reviewer", "admin"),
  [
    body("submissionId").notEmpty().withMessage("Submission ID required"),
    body("verdict").isIn(["approved", "revision_required", "rejected"]).withMessage("Invalid verdict"),
    body("feedback").notEmpty().withMessage("Feedback is required"),
  ],
  validate,
  submitReview
);

router.put("/:id", authorize("reviewer"), updateReview);

module.exports = router;
