const Order = require("../models/Order");
const Product = require("../models/Product");

const ID_RE = /^[0-9a-fA-F]{24}$/;
const PHONE_RE = /^\+?\d{9,15}$/;

const fail = (res, message, status = 400) => res.status(status).json({ success: false, message });

const restock = (items) =>
  Promise.all(items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })));

// POST /api/orders   (logged-in user). Prices and total are computed here, never taken from the client.
exports.createOrder = async (req, res, next) => {
  const taken = [];
  try {
    if (!ID_RE.test(req.user.id)) return fail(res, "Log in with a shop account to order", 403);
    const { items, fullName, phone, address } = req.body || {};
    const name = String(fullName || "").trim();
    const where = String(address || "").trim();
    const number = String(phone || "").replace(/[\s.-]/g, "");

    if (name.length < 3) return fail(res, "Enter your full name");
    if (!PHONE_RE.test(number)) return fail(res, "Enter a valid phone number");
    if (where.length < 5) return fail(res, "Enter your delivery address");
    if (!Array.isArray(items) || items.length === 0 || items.length > 50) return fail(res, "The cart is empty");
    if (!items.every((i) => i && ID_RE.test(i.id) && Number.isInteger(i.quantity) && i.quantity > 0)) {
      return fail(res, "Invalid cart");
    }

    for (const item of items) {
      // The stock is checked and reduced in one step, so two customers cannot buy the same last piece.
      const product = await Product.findOneAndUpdate(
        { _id: item.id, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );
      if (!product) {
        await restock(taken);
        return fail(res, "A product in your cart is no longer available in that quantity", 409);
      }
      taken.push({ product: product._id, name: product.name, price: product.price, quantity: item.quantity });
    }

    const total = taken.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const order = await Order.create({ user: req.user.id, items: taken, total, fullName: name, phone: number, address: where });
    res.status(201).json({ success: true, message: "Order placed", data: order });
  } catch (err) {
    await restock(taken).catch(() => {});
    next(err);
  }
};

// GET /api/orders/mine
exports.getMyOrders = async (req, res, next) => {
  try {
    if (!ID_RE.test(req.user.id)) return res.json({ success: true, data: [] });
    res.json({ success: true, data: await Order.find({ user: req.user.id }).sort({ createdAt: -1 }) });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders   (admin)
exports.getAllOrders = async (req, res, next) => {
  try {
    res.json({ success: true, data: await Order.find().sort({ createdAt: -1 }) });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/orders/:id   (admin)  { "status": "confirmed" }
exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!ID_RE.test(req.params.id)) return fail(res, "Invalid order id");
    if (!Order.STATUSES.includes(status)) return fail(res, "Invalid status");
    // A cancelled order is final, so its stock is given back only once.
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, status: { $ne: "cancelled" } },
      { status },
      { returnDocument: "after" }
    );
    if (!order) return fail(res, "Order not found or already cancelled", 404);
    if (status === "cancelled") await restock(order.items);
    res.json({ success: true, message: "Order updated", data: order });
  } catch (err) {
    next(err);
  }
};
