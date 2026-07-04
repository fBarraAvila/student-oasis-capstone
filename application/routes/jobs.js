const express = require("express");
const router = express.Router();

// Import controller functions
const {
  getTrackedJobs,
  updateTrackedJob,
  searchJobs
} = require("../controllers/jobsController");

// Return the logged-in user's Kanban board jobs
router.get("/api/jobs/tracker", getTrackedJobs);

// Create or update the logged-in user's status for a job
router.post("/api/jobs/tracker", updateTrackedJob);

// Search public job listings
router.get("/api/jobs/search", searchJobs);

module.exports = router;