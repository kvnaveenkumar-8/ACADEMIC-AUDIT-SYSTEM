const express = require("express");
const router = express.Router();
const {
  getAllSubmissions, getSubmissionById, createSubmission,
  assignReviewer, deleteSubmission,
} = require("../controllers/submission.controller");
const { protect, authorize } = require("../middleware/auth.middleware");
const upload = require("../config/multer");

router.use(protect);

router.get("/",    getAllSubmissions);
router.get("/:id", getSubmissionById);
router.post("/",   authorize("faculty"), upload.array("documents", 5), createSubmission);
router.patch("/:id/assign", authorize("admin"), assignReviewer);
router.delete("/:id", authorize("faculty","admin"), deleteSubmission);

module.exports = router;
