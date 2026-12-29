const express = require("express");
const ctrl = require("../controllers/orderController");
const authenticate = require("../middleware/auth");
const authorize = require("../middleware/authorize");

const router = express.Router();

router.post("/", authenticate, ctrl.createOrder);
router.get("/mine", authenticate, ctrl.getMyOrders);
router.get("/", authenticate, authorize("admin"), ctrl.getAllOrders);
router.patch("/:id", authenticate, authorize("admin"), ctrl.updateStatus);

module.exports = router;
