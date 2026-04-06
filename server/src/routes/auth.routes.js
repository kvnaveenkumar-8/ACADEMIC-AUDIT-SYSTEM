const express = require("express");
const router = express.Router();
const { login, getMe, changePassword } = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth.middleware");
const { body } = require("express-validator");
const validate = require("../middleware/validate.middleware");

// POST /api/auth/login
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Valid email required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  login
);

// GET /api/auth/me
router.get("/me", protect, getMe);

// PUT /api/auth/change-password
router.put(
  "/change-password",
  protect,
  [
    body("currentPassword").notEmpty().withMessage("Current password required"),
    body("newPassword").isLength({ min: 6 }).withMessage("New password must be at least 6 characters"),
  ],
  validate,
  changePassword
);

module.exports = router;
