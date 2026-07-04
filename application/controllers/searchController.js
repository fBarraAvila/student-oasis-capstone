const { searchJobsForPage } = require("../services/searchService");
const db = require("../config/db");

// Render the inital search page with default values
function renderSearchPage(req, res) {
    res.render("pages/search", {
        results: [],
        resultCount: 0,
        totalResults: 0,
        currentPage: 1,
        totalPages: 0,
        limit: 5,
        keyword: "",
        category: "all",
        error: null,
        user: req.session.user || null,
        googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY
    });
}


// Handle a user search request
// Reads query values and calls the service layer
// then renders the EJS page with returned data
async function handleSearchPageRequest(req, res) {
  try {
    const currentUserId = req.session.userId || req.session.user?.id || null;

    const result = await searchJobsForPage({
      keyword: req.query.keyword,
      category: req.query.category,
      page: req.query.page,
      limit: req.query.limit,
      userId: currentUserId
    });

    if (!currentUserId) {
      return res.render("pages/search", {
        ...result,
        user: null,
        googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY
      });
    }

    db.query(
      "SELECT id, username, email FROM users WHERE id = ?",
      [currentUserId],
      (err, rows) => {
        if (err) {
          console.error("User lookup error:", err);
          return res.render("pages/search", {
            ...result,
            user: null,
            googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY
          });
        }

        res.render("pages/search", {
          ...result,
          user: rows[0] || null,
          googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY
        });
      }
    );
  } catch (error) {
    console.error("Search controller error:", error);
    res.status(500).render("pages/search", {
      results: [],
      resultCount: 0,
      totalResults: 0,
      currentPage: 1,
      totalPages: 0,
      limit: 5,
      keyword: "",
      category: "all",
      error: "Search failed.",
      user: null
    });
  }
}

module.exports = {
    renderSearchPage,
    handleSearchPageRequest
};