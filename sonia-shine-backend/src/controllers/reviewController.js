const Product = require("../models/Product");
const Review = require("../models/Review");
const User = require("../models/User");

const ID_RE = /^[0-9a-fA-F]{24}$/;
const fail = (res, message, status = 400) => res.status(status).json({ success: false, message });

// GET /api/products/:id/reviews
exports.getReviews = async (req, res, next) => {
  try {
    if (!ID_RE.test(req.params.id)) return fail(res, "Invalid product id");
    res.json({ success: true, data: await Review.find({ product: req.params.id }).sort({ createdAt: -1 }) });
  } catch (err) {
    next(err);
  }
};

// POST /api/products/:id/reviews   (logged-in user)  { "rating": 5, "comment": "..." }
exports.saveReview = async (req, res, next) => {
  try {
    if (!ID_RE.test(req.params.id)) return fail(res, "Invalid product id");
    if (!(await Product.exists({ _id: req.params.id }))) return fail(res, "Product not found", 404);
    const user = ID_RE.test(req.user.id) && (await User.findById(req.user.id));
    if (!user) return fail(res, "Log in with a shop account to review", 403);

    const { rating, comment } = req.body || {};
    let review = await Review.findOne({ product: req.params.id, user: user._id });
    if (!review) review = new Review({ product: req.params.id, user: user._id });
    review.set({ rating, comment: comment || "", userName: user.name });
    await review.save();
    res.status(201).json({ success: true, message: "Review saved", data: review });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/reviews/:id   (admin only)
exports.deleteReview = async (req, res, next) => {
  try {
    if (!ID_RE.test(req.params.id)) return fail(res, "Invalid review id");
    if (!(await Review.findByIdAndDelete(req.params.id))) return fail(res, "Review not found", 404);
    res.json({ success: true, message: "Review deleted" });
  } catch (err) {
    next(err);
  }
};
