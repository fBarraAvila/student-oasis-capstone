const express = require("express");
const router = express.Router();
const { getStudySuggestions } = require("../controllers/studyController");

router.get("/api/study-suggestions/:userId", getStudySuggestions);

module.exports = router;