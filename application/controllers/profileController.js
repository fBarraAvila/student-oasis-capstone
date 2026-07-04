const {
    fetchProfileEntries,
    saveProfileEntries
} = require("../services/profileService");


// Render the inital search page with default values
function renderProfile(req, res) {
    // ensure the user is logged in
    // const fromUserId = req.session.userId;

    // if (!fromUserId) {
    //   return res.redirect("/login");
    // }

    res.render("pages/profile", {
        user: req.session.user || null
    });
}


// GET /api/profile/:userId
// Returns all profile entries for logged in user
async function getProfileEntries(req, res) {
    try{

        
        const userId = parseInt(req.params.userId);

        // Check if we have user data to find
        if(!userId){
            return res.status(400).json({
                success: false,
                message: "Invalid userId"
            });
        }

        /*
            Grab Personal Details: 
                    First Name, Last Name, Email, Major, Year, GPA, Academic Challenges, Interests, Career Aspirations
        */
        const profileEntries = await fetchProfileEntries(userId);

        
        return res.json({
            success: true,      // profileService worked
            profileEntries      // returned data
        });

    } catch(error) {
        console.log("getProfileEntries error: ", error);
        return res.status(500).json({
            success: false,
            message: "Server Error while fetching tracked jobs!"
        });
    }
}

// POST /api/jobs/tracker
// Adds or updates users status for one job
async function updateProfileEntries(req, res) {
    try {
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
         } = req.body;

        if(!userId) {
            return res.status(400).json({
                success: false,
                message: "userId required!"
            });
        }
        // entry validation for GPA
        if (gpa && (gpa < 0 || gpa > 4)) {
            return res.status(400).json({
                success: false,
                message: "GPA must be between 0 and 4"
            });
        }

        await saveProfileEntries({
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
        });

        return res.json({
            success: true,
            message: "Profile updated successfully"
        });

    }catch(error){
        console.log("updateProfileEntries error: ", error);
        return res.status(500).json({
            success: false,
            message: "Server Error while updating profile!"
        });
    }
}


module.exports = {
    renderProfile,
    getProfileEntries,
    updateProfileEntries,
};