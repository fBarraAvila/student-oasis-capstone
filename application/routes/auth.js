const express = require("express");
const path = require("path");
const bcrypt = require("bcrypt");
const db = require("../config/db");
const { isAllowedEmail } = require("../utils/validators");

const router = express.Router();

router.get("/login", (req, res) => {
  res.render("pages/login");
});

router.get("/register", (req, res) => {
  res.render("pages/register");
});


// Register Route
router.post("/register", async (req, res) => {
  const username = (req.body.username || "").trim();
  const email = (req.body.email || "").trim();
  const password = req.body.password || "";

  if (!username || !email || !password) {
    return res.status(400).send("All fields are required");
  }

  // Check if domain is acceptable
  if(!isAllowedEmail(email)){
    return res.status(400).send("Please use a valid SFSU email address.");
  }

  try {
    db.execute(
      "SELECT * FROM users WHERE username = ? OR email = ?",
      [username, email],
      async (checkErr, results) => {
        if (checkErr) {
          console.error("Register lookup error:", checkErr);
          return res.status(500).send("Database error");
        }

        if (results.length > 0) {
          return res.status(400).send("User already exists");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        db.execute(
          "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
          [username, email, hashedPassword],
          (insertErr) => {
            if (insertErr) {
              console.error("Register insert error:", insertErr);
              return res.status(500).send("Registration failed");
            }

            res.redirect("/login");
          }
        );
      }
    );
  } catch (error) {
    console.error("Register route error:", error);
    res.status(500).send("Server error");
  }
});

// Login Route
router.post("/login", (req, res) => {
  const username = (req.body.username || "").trim();
  const password = req.body.password || "";

  if (!username || !password) {
    return res.status(400).send("Username and password are required");
  }

  db.execute(
    "SELECT * FROM users WHERE username = ?",
    [username],
    async (err, results) => {
      if (err) {
        console.error("Login query error:", err);
        return res.status(500).send("Database error");
      }

      if (results.length === 0) {
        return res.status(400).send("User not found");
      }

      const user = results[0];
      const match = await bcrypt.compare(password, user.password_hash);

      if (!match) {
        return res.status(400).send("Invalid credentials");
      }

      req.session.userId = user.id;
      req.session.user = {
        id: user.id,
        username: user.username,
        email: user.email
      };
      res.redirect("/");
    }
  );
});


// Logout route
router.get("/logout", (req,res) => {
  req.session.destroy((err) => {
    if(err){
      console.error("Logout error:", err);
      return res.status(500).send("Couldn't logout!");
    }

    res.clearCookie("connect.sid");
    res.redirect("/");
  });


});

module.exports = router;
