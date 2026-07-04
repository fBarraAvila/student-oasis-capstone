const db = require("../config/db");

/*
    Search Service
    This function handles all backend logic for searching jobs

    It takes care of 
    - Validating inputs
    - Building SQL queries
    - Handling logged-in vs public search
    - Pagination logic
    - Returning formatted results

    This function does not render HTML it only returns data.
    The controller decides how to use this data.
*/
function searchJobsForPage({ keyword, category, page, limit, userId }) {
    return new Promise((resolve, reject) =>{

        /*
            normalize values
            - Ensures values exist 
            - Prevents bad inputs
         */
        const safeKeyword = (keyword || "").trim();
        const safeCategory = (category || "all").trim().toLowerCase();

        // Ensures page is always at least 1
        const safePageInput = Math.max(parseInt(page) || 1, 1);

        // Only allows specific page sizes
        const allowedLimits = [5, 10, 20, 50];
        const requestedLimit = parseInt(limit) || 5;
        const safeLimit = allowedLimits.includes(requestedLimit) ? requestedLimit : 5;

        // Validation reject searches over 40 characters
        if(safeKeyword.length > 40) {
            return resolve({
                results: [],
                resultCount: 0,
                totalResults: 0,
                currentPage: 1,
                totalPages: 0,
                limit: safeLimit,
                keyword: safeKeyword,
                category: safeCategory,
                error: "Search cannot exceed 40 characters."
            });
        }

        // *** Prepare search values ***

        // Used for SQL LIKE matching partial match
        const offset = (safePageInput - 1) * safeLimit;
        
        // Pagination offset calculatiuon
        const searchTerm = `%${safeKeyword}%`;

        // Check if user is logged in
        const currentUserId = userId || null;

        // Build a base WHERE clause applies to logged in and non logged in users
        let whereClause = `
        WHERE (
            jl.company_name LIKE ?
            OR jl.job_title LIKE ?
            OR jl.location LIKE ?
        )
        `;

        // Values used to replace ? placeholders safely
        const baseParams = [searchTerm, searchTerm, searchTerm];

        // Category filter only applies to tracked job status for logged in users
        if(safeCategory !== "all" && currentUserId) {
            whereClause += ` AND ujt.status = ?`;
            baseParams.push(safeCategory);
        }

        /* *** Prepare query variables ***
            - countSql : used to calculate total results
            - dataSql : used to fetch actual data
        */
        let countSql;
        let dataSql;
        let countParams;
        let dataParams;

        /* This is our logged in user search
            - Joins job_listing with user_job_tracker
            - Show personalized job status
        */
        if(currentUserId) {
            // Count total matching rows
            countSql = `
            SELECT COUNT(*) AS total
            FROM job_listings jl
            LEFT JOIN user_job_tracker ujt
                ON jl.job_id = ujt.job_id
                AND ujt.user_id = ?
                ${whereClause}
            `;

            // Fetch actual result rows
            dataSql = `
            SELECT 
                jl.job_id,
                jl.company_name,
                jl.job_title,
                jl.location,
                jl.logo_url,
                ujt.status
            FROM job_listings jl
            LEFT JOIN user_job_tracker ujt
                ON jl.job_id = ujt.job_id
                AND ujt.user_id = ?
            ${whereClause}
            ORDER BY jl.job_id DESC
            LIMIT ? OFFSET ?
            `;

            // First parameter is user ID
            countParams = [currentUserId, ...baseParams];
            dataParams = [currentUserId, ...baseParams, safeLimit, offset];
        } else {
            // public search no tracker used NOT LOGGED IN
            const publicWhereClause = `
            WHERE (
            company_name LIKE ?
            OR job_title LIKE ?
            OR location LIKE ?
            )
            `;

            // Count query
            countSql = `
            SELECT COUNT(*) AS total
            FROM job_listings
            ${publicWhereClause}
            `;

            // Data query
            dataSql = `
            SELECT 
                job_id,
                company_name,
                job_title,
                location,
                logo_url,
                NULL AS status
            FROM job_listings
            ${publicWhereClause}
            ORDER BY job_id DESC
            LIMIT ? OFFSET ?
            `;

            countParams = [searchTerm, searchTerm, searchTerm];
            dataParams = [searchTerm, searchTerm, searchTerm, safeLimit, offset];
        }

        /*
            Safety check prevents crashes if something went wrong above
        */
       if(!countSql || !dataSql || !countParams || !dataParams){
        return reject(new Error("Search service failed to build SQL correctly."));
       }

        /*
            Execute count query
            need to run this first to get:
                - total number of results
                - total pages
        */
        db.query(countSql, countParams, (countErr, countResults) => {
            if(countErr){
                return reject(countErr);
            }

            const totalResults = countResults[0].total;
            // Calcualte toatl pages
            const totalPages = Math.ceil(totalResults / safeLimit);

            /*
                Fix invlaid page numbers
                if user tries page 10 but only 5 pages exist we clamp it to the last vaild page
            */
            const safePage = totalPages > 0 && safePageInput > totalPages
                ? totalPages
                : safePageInput;

            const safeOffset = (safePage - 1) * safeLimit;

            /*
                Update paramas with safe offset 
            */
            if(currentUserId) {
                dataParams = [currentUserId, ...baseParams, safeLimit, safeOffset];
            } else {
                dataParams = [searchTerm, searchTerm, searchTerm, safeLimit, safeOffset];
            }

            // Main data query
            db.query(dataSql, dataParams, (dataErr, results) => {
                if(dataErr) {
                    return reject(dataErr);
                }
                
                /*
                    Return final structured Data
                    this object is sent to our EJS or our API
                */
                resolve({
                    results,
                    resultCount: results.length,
                    totalResults,
                    currentPage: safePage,
                    totalPages,
                    limit: safeLimit,
                    keyword: safeKeyword,
                    category: safeCategory,
                    error: null
                });
            });
        });
    });
}

module.exports = { searchJobsForPage };