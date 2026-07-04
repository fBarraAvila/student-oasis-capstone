const { buildStudySuggestions } = require("../services/studyService");

async function getStudySuggestions(req, res) {
    try{
        const userId = parseInt(req.params.userId);

        if(!userId){
            return res.status(400).json({
                success: false,
                message: "Invalid userId"
            });
        }

        const suggestions = await buildStudySuggestions(userId);

        return res.json({
            success: true,
            suggestions
        });
    }catch (error){
        console.error("getStudySuggestions errpr:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while generating study suggestions"
        });
    }
}

module.exports = { getStudySuggestions };