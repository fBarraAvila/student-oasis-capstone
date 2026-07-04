const express = require("express");
const router = express.Router();

// Import controller function
const { 
        renderProfile,
        getProfileEntries,
        updateProfileEntries
 } = require("../controllers/profileController");

// Render the profile page
router.get("/profile", renderProfile);

// Return a user's profile data as JSON
router.get("/api/profile/:userId", getProfileEntries);

// Update a user's profile data
router.post("/api/profile", updateProfileEntries);


 module.exports = router;