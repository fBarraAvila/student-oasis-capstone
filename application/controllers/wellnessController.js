// Import database logic from service layer
const { saveWellnessEntry,
        fetchWellnessEntriesByUser
 } = require("../services/wellnessService");

// Handle reading req data, validating, sending final JSON response
async function createWellnessEntry(req, res) {
    try{
        // Pull expected values from request
        const {userId, color } = req.body;

        // Basic require fild validation
        if(!userId || !color) {
            return res.status(400).json({
                success: false,
                message: "UserId and color are required!"
            });
        }

        // Restrict valid color values
        const allowedColors = ["red", "yellow", "green"];
        if(!allowedColors.includes(color.toLowerCase())) {
            return res.status(400).json({
                success: false,
                message: "Color must be red, yellow, or green!"
            });
        }

        // Call service to save the entry in the database
        const entryId = await saveWellnessEntry(userId, color);

        // Return success response
        return res.status(201).json({
            success:true,
            message: "Wellness entry saved",
            entryId
        });
    }catch (error){
        console.error("wellness controller error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while saving wellness entry!"
        });
    }
}

// GET Returns all wellness entries for one user
async function getWellnessEntriesByUser(req, res) {
    try{ 
        const userId = parseInt(req.params.userId);

        if(!userId) {
            return res.status(400).json({
                success: false,
                message: "Invalid userId"
            });
        }

        const entries = await fetchWellnessEntriesByUser(userId);

        return res.json({
            success: true,
            entries
        });
    } catch (error) {
        console.log("getWellnessEntriesByUser eror: ", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching wellness entries"
        });
    }
}

module.exports = { createWellnessEntry, getWellnessEntriesByUser };