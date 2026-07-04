const express = require("express");
const router = express.Router();

// Import controller functions
const {
        renderMessagesPage,
        getInbox,
        getConversation,
        sendMessage
} = require("../controllers/messageController.js");

// Render the Message page
router.get("/messages", renderMessagesPage);

// Return users existing messages
router.get("/api/messages", getInbox);

// Return direct messages between logged in user and another user
router.get("/api/messages/conversation/:otherUserId", getConversation);

// Send a message
router.post("/api/messages", sendMessage);


module.exports = router;