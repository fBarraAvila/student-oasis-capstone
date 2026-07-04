const db = require("../config/db");


function getuserByUsername(username){
    return new Promise((resolve, reject) => {
        const sql = `
        SELECT id, username, email 
        FROM users
        WHERE username = ?
        LIMIT 1
        `;


        db.query(sql, [username], (err, results) => {
            if(err) return reject(err);
            resolve(results[0] || null);
        });
        
    });
}


module.exports = {getuserByUsername};