const mongoose = require("mongoose");

const auditCycleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Cycle name is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },
    status: {
      type: String,
      enum: ["upcoming", "active", "completed", "cancelled"],
      default: "upcoming",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Departments included in this cycle
    departments: [{ type: String }],
    // Reviewers assigned globally for this cycle
    assignedReviewers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("AuditCycle", auditCycleSchema);
