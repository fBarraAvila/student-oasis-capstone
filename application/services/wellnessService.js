const db = require("../config/db");

// Handle database access
// Saves a single wellness entry to database
function saveWellnessEntry(userId, color){
    return new Promise((resolve, reject) => {
        const sql = `
        INSERT INTO wellness_pulse (user_id, mood_rating)
        VALUES (?, ?)
        `;
    

        db.query(sql, [userId, color], (err, result) => {
            if(err) {
                return reject(err);
            }
            // Return new entry ID back to controller
            resolve(result.insertId);
            
        })
    })
}

function fetchWellnessEntriesByUser(userId) {
    return new Promise((resolve, reject) => {
        const sql = `
        SELECT entry_id, user_id, mood_rating, created_at
        FROM wellness_pulse
        WHERE user_id = ?
        ORDER BY created_at DESC
        `;

        db.query(sql, [userId], (err, results) => {
            if(err) {
                return reject(err);
            }

            resolve(results);
        })
    })
}

module.exports = { saveWellnessEntry, fetchWellnessEntriesByUser };
