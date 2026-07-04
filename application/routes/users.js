const express = require("express");
const router = express.Router();

const {
    findUserByUsername
} = require("../controllers/userController");


// Get a userId by username
router.get("/api/users/by-username/:username", findUserByUsername);

module.exports = router;