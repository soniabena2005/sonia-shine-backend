const express = require("express");
const ctrl = require("../controllers/reviewController");
const authenticate = require("../middleware/auth");
const authorize = require("../middleware/authorize");

const router = express.Router();

router.delete("/:id", authenticate, authorize("admin"), ctrl.deleteReview);

module.exports = router;
