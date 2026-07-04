require("dotenv").config();
const db = require("./config/db");
const express = require("express");
const path = require("path");
const session = require("express-session");
const { requireLogin } = require("./middleware/authMiddleware");

// Import modular routes
const authRoutes = require("./routes/auth");
const searchRoutes = require("./routes/search");
const wellnessRoutes = require("./routes/wellness");
const jobsRoutes = require("./routes/jobs");
const studyRoutes = require("./routes/study");
const profileRoutes = require("./routes/profile");
const messageRoutes = require("./routes/message");
const aiRoutes = require("./routes/ai");
const resumeRoutes = require("./routes/resume");
const userRoutes = require("./routes/users");

const app = express();
const PORT = 3000;

// Global Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);

// Make global variables available to every EJS page automatically
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.GA_MEASUREMENT_ID = process.env.GA_MEASUREMENT_ID || null;
  next();
});

// Serve static files from the public folder
app.use(express.static(path.join(__dirname, "public")));

// Set views folder and engine
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");


// Main landing page
app.get("/", (req, res) => {
  res.render("pages/index");
});

// Route Traffic
app.use("/", authRoutes);

// Everthing after required to login
app.use(requireLogin);

// Main pages
const pages = [
  "calendar",
  "coursesDirectory",
  "goalSetting",
  "jobSearch",
  "kanbanBoard",
  "resources",
  "wellness",
  "wellnessComplete",
];

pages.forEach((page) => {
  app.get(`/${page}`, (req, res) => {
    res.render(`pages/${page}`);
  });
});

// Profile pages

// Special route for resumeBuilder instead of normal rendering
app.get("/resumeBuilder", (req, res) => {
  const sql = `
    SELECT job_id, company_name, job_title, location
    FROM job_listings
    ORDER BY company_name, job_title
  `;

  db.query(sql, (err, jobs) => {
    if (err) {
      console.error("Resume jobs query error:", err);
      jobs = [];
    }

    res.render("pages/resumeBuilder", {
      jobs
    });
  });
});



app.use("/", searchRoutes);
app.use("/", wellnessRoutes);
app.use("/", jobsRoutes);
app.use("/", studyRoutes);
app.use("/", profileRoutes);
app.use("/", messageRoutes);
app.use("/", aiRoutes);
app.use("/", resumeRoutes);
app.use("/", userRoutes);



// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});