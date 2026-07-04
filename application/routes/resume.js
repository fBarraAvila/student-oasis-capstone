const express = require("express");
const router = express.Router();
const { renderResumeBuilder, generateResume, } = require("../controllers/resumeController");


router.post("/api/resume/generate", generateResume);

module.exports = router;