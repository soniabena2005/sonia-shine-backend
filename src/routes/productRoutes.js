const express = require("express");
const reviews = require("../controllers/reviewController");
const ctrl = require("../controllers/productController");
const authenticate = require("../middleware/auth");
const authorize = require("../middleware/authorize");

const router = express.Router();

// Public
router.get("/", ctrl.getProducts);
router.get("/:id", ctrl.getProductById);

router.get("/:id/reviews", reviews.getReviews);
router.post("/:id/reviews", authenticate, reviews.saveReview);

// Protected: valid token (JWT or OAuth 2.0) AND role "admin"
router.post("/", authenticate, authorize("admin"), ctrl.createProduct);
router.put("/:id", authenticate, authorize("admin"), ctrl.updateProduct);
router.delete("/:id", authenticate, authorize("admin"), ctrl.deleteProduct);

module.exports = router;
