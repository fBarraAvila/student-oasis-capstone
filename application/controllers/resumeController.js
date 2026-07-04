const { fetchProfileEntries } = require("../services/profileService");
const { getJobById } = require("../services/jobsService");
const { buildResumePrompt, generateResumeBullets } = require("../services/ai/resumeAi");




async function generateResume(req, res) {
    try {
        const userId = req.session.userId;
        const { jobId } = req.body;


        if(!userId){
            return res.status(401).json({
                success: false,
                message: "Not logged in"
            });
        }
        const userProfile = await fetchProfileEntries(userId);
        const jobListing = await getJobById(jobId);

        const prompt = buildResumePrompt({
            userProfile,
            jobListing,
            projects: []
        });
        const aiResumeText = await generateResumeBullets(prompt);

        let resumeJson;

        try {
        resumeJson = JSON.parse(aiResumeText);
        } catch (error) {
        return res.status(500).json({
            success: false,
            message: "AI returned invalid resume format."
        });
        }

        return res.json({
        success: true,
        resume: resumeJson
        });


    }catch (err) {
        console.log(err);
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}

module.exports = { generateResume };