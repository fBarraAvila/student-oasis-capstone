const db = require("../config/db");
const { param } = require("../routes/jobs");

// Return all tracked jobs for a single user
function fetchTrackedJobs(userId) {
    return new Promise((resolve, reject) => {
        const sql = `
        SELECT 
            ujt.tracker_id,
            jl.job_id,
            jl.company_name,
            jl.job_title,
            jl.location,
            jl.logo_url,
            ujt.status
        FROM user_job_tracker ujt
        JOIN job_listings jl
            ON ujt.job_id = jl.job_id
        WHERE ujt.user_id = ?
        ORDER BY ujt.tracker_id DESC
        `;

        db.query(sql, [userId], (err, results) => {
            if(err) {
                return reject(err);
            }
            resolve(results);
        });
    });
}

function getJobById(jobId) {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT
        job_id,
        company_name,
        job_title,
        location,
        logo_url
      FROM job_listings
      WHERE job_id = ?
    `;

    db.query(sql, [jobId], (err, results) => {
      if (err) return reject(err);

      resolve(results[0] || null);
    });
  });
}



// INSERT a new traked job row or update status
function saveTrackedJobs(userId, jobId, status){
    return new Promise((resolve, reject) => {
        const checkSql = `
        SELECT tracker_id
        FROM user_job_tracker
        WHERE user_id = ? AND job_id = ?
        `;

        db.query(checkSql, [userId, jobId], (checkErr, checkResults) =>{
            if(checkErr) {
                return reject(checkErr);
            }

            if(checkResults.length > 0) {
                const updateSql = `
                UPDATE user_job_tracker
                SET status = ?
                WHERE user_id = ? AND job_id = ?
                `;

                db.query(updateSql, [status, userId, jobId], (updateErr) => {
                    if(updateErr) {
                        return reject(updateErr);
                    }

                    resolve();
                });
            } else {
                const insertSql = `
                    INSERT INTO user_job_tracker (user_id, job_id, status)
                    VALUES (?, ?, ?)
                `;

                db.query(insertSql, [userId, jobId, status], (insertErr) => {
                    if(insertErr){
                        return reject(insertErr);
                    }

                    resolve();
                });
            }
        });
    });
}

// Search Public job listings with keyword, pagination, bay area filter
function searchJobListings({ keyword, page, limit, bayAreaOnly }) {
    return new Promise((resolve, reject) => {
        const offset = (page - 1) * limit;
        const searchTerm = `%${keyword}%`;

        const bayAreaCities = [
            "San Francisco",
            "Oakland",
            "San Jose",
            "Berkeley",
            "Palo Alto",
            "Mountain View",
            "Menlo Park",
            "Sunnyvale",
            "Cupertino",
            "Santa Clara"
        ]

        let whereClause = `
        WHERE (
            company_name LIKE ?
            OR job_title LIKE ?
            OR location LIKE ?
        )
        `;

        const params = [searchTerm, searchTerm, searchTerm];

        if(bayAreaOnly){
            const placeholder = bayAreaCities.map(() => "?").join(", ");
            whereClause += ` AND location IN (${placeholders})`;
            params.push(...bayAreaCities);
        }

        const countSql = `
            SELECT COUNT(*) AS total
            FROM job_listings
            ${whereClause}
        `;

        const dataSql = `
            SELECT
                job_id,
                company_name,
                job_title,
                location,
                logo_url
            FROM job_listings
            ${whereClause}
            ORDER BY job_id DESC
            LIMIT ? OFFSET ?
        `;

        db.query(countSql, params, (countErr, countResults) => {
            if(countErr) {
                return reject(countErr);
            }

            const totalResults = countResults[0].total;
            const totalPages = Math.ceil(totalResults / limit);
            
            db.query(dataSql, [...params, limit, offset], (dataErr, results) => {
                if(dataErr){
                    return reject(dataErr);
                }

                resolve({
                    totalResults,
                    currentPage: page,
                    totalPages,
                    jobs: results
                });
            });
        });
    });
}

module.exports = {
    fetchTrackedJobs,
    saveTrackedJobs,
    searchJobListings,
    getJobById
}