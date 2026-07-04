const express = require("express");
const router = express.Router();
const {
  renderSearchPage,
  handleSearchPageRequest
} = require("../controllers/searchController");

router.get("/search", (req, res) => {
  const hasSearch =
    req.query.keyword || req.query.category || req.query.page || req.query.limit;

  if (hasSearch) {
    return handleSearchPageRequest(req, res);
  }

  return renderSearchPage(req, res);
});

module.exports = router;
