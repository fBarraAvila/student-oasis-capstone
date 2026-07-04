const {
  getInboxEntries,
  getConversationEntries,
  createMessage
} = require("../services/messageService");

// Render the initial messages page
async function renderMessagesPage(req, res) {
  try {
    const fromUserId = req.session.userId;

    /*
        Grab messages for logged in user
            m.message_id,
            m.subject,
            m.message_body,
            m.is_read,
            m.created_at,
            u.username AS sender_username,
            u.email AS sender_email
    */
    const messageEntries = await getInboxEntries(fromUserId);

    return res.render("pages/messages", {
      user: req.session.user || null,
      messageEntries: messageEntries || []
    });

  } catch (error) {
    console.log("renderMessagesPage error:", error);

    return res.status(500).render("pages/messages", {
      user: req.session.user || null,
      messageEntries: [],
      error: "Server error while fetching inbox messages."
    });
  }
}

// Optional API endpoint if you still want JSON later
async function getInbox(req, res) {
  try {
    const fromUserId = req.session.userId;

    if (!fromUserId) {
      return res.status(401).json({
        success: false,
        message: "You must be logged in."
      });
    }

    const messageEntries = await getInboxEntries(fromUserId);

    return res.json({
      success: true,
      messageEntries
    });
  } catch (error) {
    console.log("getInbox error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching inbox messages."
    });
  }
}

// Stub functions for later
async function getConversation(req, res) {
  try {
    const fromUserId = req.session.userId;
    const otherUserId = parseInt(req.params.otherUserId);

    if (!fromUserId) {
      return res.status(401).json({
        success: false,
        message: "You must be logged in."
      });
    }

    if (!otherUserId) {
      return res.status(400).json({
        success: false,
        message: "Invalid otherUserId."
      });
    }

    const conversationEntries = await getConversationEntries(fromUserId, otherUserId);

    return res.json({
      success: true,
      conversationEntries: conversationEntries || []
    });
  } catch (error) {
    console.log("getConversation error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching conversation."
    });
  }
}

// Send a user a message
async function sendMessage(req, res) {
  try {
    // Sender should come from session, not frontend
    const senderId = req.session.userId;

    const { receiverId, subject, messageBody } = req.body;

    // Validate logged-in session
    if (!senderId) {
      return res.status(401).json({
        success: false,
        message: "You must be logged in."
      });
    }

    // Validate required fields
    if (!receiverId || !messageBody) {
      return res.status(400).json({
        success: false,
        message: "receiverId and messageBody are required."
      });
    }

    // Prevent sending a message to yourself
    if (Number(senderId) === Number(receiverId)) {
      return res.status(400).json({
        success: false,
        message: "You cannot send a message to yourself."
      });
    }

    // Optional length checks
    if (messageBody.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 1000 characters."
      });
    }

    if (subject && subject.length > 255) {
      return res.status(400).json({
        success: false,
        message: "Subject cannot exceed 255 characters."
      });
    }

    const result = await createMessage({
      senderId,
      receiverId,
      subject: subject || "",
      messageBody
    });

    return res.json({
      success: true,
      message: "Message sent successfully.",
      messageId: result.insertId
    });
  } catch (error) {
    console.log("sendMessage error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while sending message."
    });
  }
}

module.exports = {
  renderMessagesPage,
  getInbox,
  getConversation,
  sendMessage
};