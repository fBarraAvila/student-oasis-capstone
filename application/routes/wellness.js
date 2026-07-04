const express = require("express");
const router = express.Router();

// Import controller function
const { 
    createWellnessEntry,
    getWellnessEntriesByUser
} = require("../controllers/wellnessController");

// Create a new wellness checkin
router.post("/api/wellness", createWellnessEntry);

// Fetch all wellness entries for on user
router.get("/api/wellness/:userId", getWellnessEntriesByUser);

module.exports = router;