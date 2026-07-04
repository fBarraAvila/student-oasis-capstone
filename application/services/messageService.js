const db = require("../config/db");

// Return all inbox messages for one user
function getInboxEntries(userId) {
  return new Promise((resolve, reject) => {
    const sql = `
      WITH ranked_messages AS (
        SELECT
          m.message_id,
          m.sender_id,
          m.receiver_id,
          m.subject,
          m.message_body,
          m.is_read,
          m.created_at,

          -- Figure out who the "other user" is in the conversation
          CASE
            WHEN m.sender_id = ? THEN m.receiver_id
            ELSE m.sender_id
          END AS other_user_id,

          ROW_NUMBER() OVER (
            PARTITION BY
              CASE
                WHEN m.sender_id = ? THEN m.receiver_id
                ELSE m.sender_id
              END
            ORDER BY m.created_at DESC, m.message_id DESC
          ) AS rn
        FROM messages m
        WHERE m.sender_id = ? OR m.receiver_id = ?
      )
      SELECT
        rm.message_id,
        rm.sender_id,
        rm.receiver_id,
        rm.subject,
        rm.message_body,
        rm.is_read,
        rm.created_at,
        rm.other_user_id,
        u.username AS other_username,
        u.email AS other_email
      FROM ranked_messages rm
      JOIN users u
        ON rm.other_user_id = u.id
      WHERE rm.rn = 1
      ORDER BY rm.created_at DESC
    `;

    db.query(sql, [userId, userId, userId, userId], (err, results) => {
      if (err) {
        return reject(err);
      }

      resolve(results || []);
    });
  });
}

// Return all messages between two users
function getConversationEntries(fromUserId, otherUserId) {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT
        m.message_id,
        m.sender_id,
        m.receiver_id,
        m.subject,
        m.message_body,
        m.is_read,
        m.created_at
      FROM messages m
      WHERE
        (m.sender_id = ? AND m.receiver_id = ?)
        OR
        (m.sender_id = ? AND m.receiver_id = ?)
      ORDER BY m.created_at ASC
    `;

    db.query(
      sql,
      [fromUserId, otherUserId, otherUserId, fromUserId],
      (err, results) => {
        if (err) {
          return reject(err);
        }

        resolve(results || []);
      }
    );
  });
}

// Insert a new message
function createMessage({ senderId, receiverId, subject, messageBody }) {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO messages (sender_id, receiver_id, subject, message_body)
      VALUES (?, ?, ?, ?)
    `;

    db.query(
      sql,
      [senderId, receiverId, subject, messageBody],
      (err, result) => {
        if (err) {
          return reject(err);
        }

        resolve(result);
      }
    );
  });
}

module.exports = {
  getInboxEntries,
  getConversationEntries,
  createMessage
};