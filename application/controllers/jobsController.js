const {
    fetchTrackedJobs,
    saveTrackedJobs,
    searchJobListings
} = require("../services/jobsService");


// GET /api/jobs/tracker
// Returns all tracked jobs for the logged-in user
async function getTrackedJobs(req, res) {
  try {
    const userId = req.session.user?.id || req.session.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User must be logged in to view tracked jobs."
      });
    }

    const jobs = await fetchTrackedJobs(userId);

    return res.json({
      success: true,
      jobs
    });

  } catch (error) {
    console.log("getTrackedJobs error: ", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching tracked jobs."
    });
  }
}

// POST /api/jobs/tracker
// Adds or updates the logged-in user's status for one job
async function updateTrackedJob(req, res) {
  try {
    const userId = req.session.user?.id || req.session.userId;
    const { jobId, status } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User must be logged in to update tracked jobs."
      });
    }

    if (!jobId || !status) {
      return res.status(400).json({
        success: false,
        message: "jobId and status are required."
      });
    }

    const statusMap = {
      applied: "Applied",
      interview: "Interview",
      interviewing: "Interview",
      offer: "Offer",
      denied: "Denied"
    };

    const normalizedStatus = statusMap[String(status).toLowerCase()];

    if (!normalizedStatus) {
      return res.status(400).json({
        success: false,
        message: "Invalid status."
      });
    }

    await saveTrackedJobs(userId, jobId, normalizedStatus);

    return res.json({
      success: true,
      message: "Job tracker updated.",
      status: normalizedStatus
    });

  } catch (error) {
    console.log("updateTrackedJob error: ", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating job tracker."
    });
  }
}

// GET /api/jobs/search
// search over job_listings
async function searchJobs(req, res) {
    try{
        const keyword = (req.query.keyword || "").trim();
        const page = Math.max(parseInt(req.query.page) || 1, 1);

        const allowedLimits = [5, 10, 20, 50];
        const requestedLimit = parseInt(req.query.limit) || 5;
        const limit = allowedLimits.includes(requestedLimit) ? requestedLimit : 5;

        const bayAreaOnly = req.query.bayAreaOnly === "true";

        // Milestone 3 reject search longer than 40 characters
        if(keyword.length > 40){
            return res.status(400).json({
                success: false,
                message: "Search query must be under 40 characters!"
            });
        }

        const result = await searchJobListings({
            keyword,
            page,
            limit,
            bayAreaOnly
        });

        return res.json({
            success: true,
            ...result
        });
    }catch(error){
        console.log("searchJobs error: ", error);
        return res.status(500).json({
            success: false,
            message: "Server failed while searching jobs"
        });
    }
}

module.exports = {
    getTrackedJobs,
    updateTrackedJob,
    searchJobs
};