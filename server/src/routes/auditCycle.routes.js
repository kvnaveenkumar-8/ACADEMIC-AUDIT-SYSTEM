const express = require("express");
const router = express.Router();
const {
  getAllCycles, getCycleById, createCycle,
  updateCycle, updateCycleStatus, deleteCycle,
} = require("../controllers/auditCycle.controller");
const { protect, authorize } = require("../middleware/auth.middleware");
const { body } = require("express-validator");
const validate = require("../middleware/validate.middleware");

router.use(protect);

// All logged-in users can list/view cycles
router.get("/", getAllCycles);
router.get("/:id", getCycleById);

// Admin-only
router.post(
  "/",
  authorize("admin"),
  [
    body("name").notEmpty().withMessage("Cycle name is required"),
    body("startDate").isISO8601().withMessage("Valid start date required"),
    body("endDate").isISO8601().withMessage("Valid end date required"),
  ],
  validate,
  createCycle
);
router.put("/:id", authorize("admin"), updateCycle);
router.patch("/:id/status", authorize("admin"), updateCycleStatus);
router.delete("/:id", authorize("admin"), deleteCycle);

module.exports = router;
