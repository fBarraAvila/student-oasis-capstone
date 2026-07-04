const { getuserByUsername } = require("../services/userService");

async function findUserByUsername(req, res){
    try{
        const username = (req.params.username || "").trim();

        if(!username) {
            return res.status(400).json({
                success: false,
                message: "Username is required."
            });
        }

        const foundUser = await getuserByUsername(username);

        if(!foundUser){
            return res.status(400).json({
                success: false,
                message: "User not found!"
            });
        }
        

        return res.json({
            success: true,
            user: foundUser
        });

    }catch(error){
        console.error("findUserByUsername error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error finding user failed."
        });
    }
}

module.exports = {findUserByUsername};