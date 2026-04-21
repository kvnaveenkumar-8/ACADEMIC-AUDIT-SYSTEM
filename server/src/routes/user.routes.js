const express = require("express");
const router = express.Router();
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

const {
  getAllUsers, getUserById, createUser, updateUser,
  toggleUserStatus, deleteUser, updateProfile, bulkCreateUsers, getNotifications
} = require("../controllers/user.controller");
const { protect, authorize } = require("../middleware/auth.middleware");
const { body } = require("express-validator");
const validate = require("../middleware/validate.middleware");

// All routes require login
router.use(protect);

// Get real-time notifications
router.get("/notifications", getNotifications);

// Faculty / Reviewer can update their own profile
router.put("/profile", updateProfile);

// Admin-only routes
router.get("/", authorize("admin"), getAllUsers);
router.get("/:id", authorize("admin"), getUserById);
router.post("/bulk-upload", authorize("admin"), upload.single("file"), bulkCreateUsers);

router.post(
  "/",
  authorize("admin"),
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email required"),
    body("password").isLength({ min: 6 }).withMessage("Password min 6 chars"),
    body("role").isIn(["admin", "faculty", "reviewer"]).withMessage("Invalid role"),
  ],
  validate,
  createUser
);
router.put("/:id", authorize("admin"), updateUser);
router.patch("/:id/toggle-status", authorize("admin"), toggleUserStatus);
router.delete("/:id", authorize("admin"), deleteUser);

module.exports = router;
