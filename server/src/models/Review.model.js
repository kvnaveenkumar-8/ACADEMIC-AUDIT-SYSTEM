const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    submission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Submission",
      required: true,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    verdict: {
      type: String,
      enum: ["approved", "revision_required", "rejected"],
      required: true,
    },
    feedback: {
      type: String,
      trim: true,
      required: [true, "Feedback is required"],
    },
    // Star ratings 1-5 per criterion
    starRatings: {
      teachingQuality:     { type: Number, min: 1, max: 5 },
      syllabusCompletion:  { type: Number, min: 1, max: 5 },
      studentPerformance:  { type: Number, min: 1, max: 5 },
      documentation:       { type: Number, min: 1, max: 5 },
      overallRating:       { type: Number, min: 1, max: 5 },
    },
    overallScore: { type: Number, min: 1, max: 5 },
    reviewedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Auto-compute overallScore as average of starRatings
reviewSchema.pre("save", function (next) {
  const r = this.starRatings;
  if (r) {
    const vals = [r.teachingQuality, r.syllabusCompletion, r.studentPerformance, r.documentation, r.overallRating].filter(Boolean);
    if (vals.length) {
      this.overallScore = parseFloat((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1));
    }
  }
  next();
});

module.exports = mongoose.model("Review", reviewSchema);