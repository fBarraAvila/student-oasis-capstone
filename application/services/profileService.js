const db = require("../config/db");

// Return all profile entries
function fetchProfileEntries(userId) {
    return new Promise((resolve, reject) => {
        const sql = `
        SELECT 
            id,
            email,
            major,
            school_year,
            first_name,
            last_name,
            year,
            gpa,
            academic_challenges,
            interests,
            career_aspirations
        FROM users
        WHERE id = ?
        `;

        db.query(sql, [userId], (err, results) => {
            if(err) {
                return reject(err);
            }
            resolve(results[0] || null);
        });
    });
}


// INSERT a new traked job row or update status
function saveProfileEntries(profileData){
    return new Promise((resolve, reject) => {
        const { 
            userId,
            first_name,
            last_name,
            email,
            major,
            year,
            gpa,
            academic_challenges,
            interests,
            career_aspirations
        } = profileData;

        const sql = `
        UPDATE users
        SET
            first_name = ?,
            last_name = ?,
            email = ?,
            major = ?,
            \`year\` = ?,
            gpa = ?,
            academic_challenges = ?,
            interests = ?,
            career_aspirations = ?
        WHERE id = ?
        `;

        db.query(sql, [
                    first_name,
                    last_name,
                    email,
                    major,
                    year,
                    gpa,
                    academic_challenges,
                    interests,
                    career_aspirations,
                    userId
                ],
                (checkErr, checkResults) =>{
                if(checkErr) {
                    return reject(checkErr);
                }
                resolve();
            }
        );
    });
}


module.exports = {
    fetchProfileEntries,
    saveProfileEntries
}