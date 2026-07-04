const express = require("express");
const router = express.Router();


function requireLogin(req, res, next) {
    if(!req.session || !req.session.user) {
        return res.redirect("/login");
    }

    next();
}

module.exports = {requireLogin};
