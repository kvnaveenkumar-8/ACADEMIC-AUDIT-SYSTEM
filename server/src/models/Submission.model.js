const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema({
  originalName: String,
  filename: String,
  path: String,
  size: Number,
  uploadedAt: { type: Date, default: Date.now },
});

const submissionSchema = new mongoose.Schema(
  {
    auditCycle: {
      type: String,
      required: [true, "Audit cycle name is required"],
      trim: true,
    },
    faculty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Faculty-entered course details (free text, not from DB)
    courseName: { type: String, required: true, trim: true },
    courseCode: { type: String, required: true, trim: true },
    department:  { type: String, required: true, trim: true },
    semester:    { type: String, required: true, trim: true },
    academicYear:{ type: String, required: true, trim: true },
    numberOfStudents: { type: Number, required: true },

    // Pass percentage data
    passPercentage:  { type: Number, required: true, min: 0, max: 100 },
    failPercentage:  { type: Number, required: true, min: 0, max: 100 },
    absentPercentage:{ type: Number, min: 0, max: 100, default: 0 },
    highestMark:     { type: Number },
    lowestMark:      { type: Number },
    averageMark:     { type: Number },
    gradeDistribution: {
      O:  { type: Number, default: 0 },
      Aplus: { type: Number, default: 0 },
      A:  { type: Number, default: 0 },
      Bplus: { type: Number, default: 0 },
      B:  { type: Number, default: 0 },
      C:  { type: Number, default: 0 },
      F:  { type: Number, default: 0 },
    },

    // Teaching & audit info
    teachingMethodology: { type: String, trim: true },
    syllabusCompletion:  { type: Number, min: 0, max: 100 },
    remarks: { type: String, trim: true },

    documents: [documentSchema],
    status: {
      type: String,
      enum: ["draft", "submitted", "under_review", "approved", "revision_required", "rejected"],
      default: "submitted",
    },
    submittedAt: { type: Date, default: Date.now },
    assignedReviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Submission", submissionSchema);