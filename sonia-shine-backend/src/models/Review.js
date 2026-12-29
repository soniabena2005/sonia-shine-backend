const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    rating: {
      type: Number,
      required: [true, "rating is required"],
      min: [1, "rating must be from 1 to 5"],
      max: [5, "rating must be from 1 to 5"],
      validate: { validator: Number.isInteger, message: "rating must be a whole number" },
    },
    comment: { type: String, trim: true, default: "", maxlength: [500, "comment must be at most 500 characters"] },
  },
  { timestamps: true }
);

// One review per user per product (sending again replaces it).
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

reviewSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Review", reviewSchema);
