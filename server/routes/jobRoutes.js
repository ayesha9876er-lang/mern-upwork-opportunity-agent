
const express = require("express");
const router = express.Router();

const {
  createJob,
  getJobs,
  getJobById,
  matchJobs,
  createJobProposal,
  saveJobProposal,
  updateJobStatus,
} = require("../controllers/jobController");

const { protect } = require("../middleware/authMiddleware");

// Create Job
router.post("/", protect, createJob);

// Get All Jobs
router.get("/", protect, getJobs);

// Match Jobs
router.get("/match", protect, matchJobs);

// Generate Proposal
router.post("/:id/proposal", protect, createJobProposal);

// Save Proposal
router.put("/:id/proposal", protect, saveJobProposal);

// Update Job Status
router.put("/:id/status", protect, updateJobStatus);

// Get Single Job
router.get("/:id", protect, getJobById);

module.exports = router;
