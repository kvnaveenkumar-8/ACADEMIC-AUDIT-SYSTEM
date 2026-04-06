const express = require("express");
const router = express.Router();
const {
  adminDashboard, facultyDashboard, reviewerDashboard, complianceReport,
} = require("../controllers/report.controller");
const { protect, authorize } = require("../middleware/auth.middleware");

router.use(protect);

router.get("/admin-dashboard", authorize("admin"), adminDashboard);
router.get("/faculty-dashboard", authorize("faculty"), facultyDashboard);
router.get("/reviewer-dashboard", authorize("reviewer"), reviewerDashboard);
router.get("/compliance/:cycleId", authorize("admin"), complianceReport);

module.exports = router;
