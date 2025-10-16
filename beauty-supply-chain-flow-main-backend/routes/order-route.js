const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Note = require("../models/Note");

// ========== Order Routes ==========

// Place a new order
router.post("/", async (req, res) => {
  try {
    const { customer, products, subtotal, status } = req.body;

    if (!customer || !products || products.length === 0 || !subtotal) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const newOrder = new Order({
      customer,
      products,
      subtotal,
      status: status || "pending",
    });

    await newOrder.save();
    res.status(201).json({ message: "Order placed", order: newOrder });
  } catch (err) {
    console.error("Place order error:", err);
    res.status(500).json({ message: "Failed to place order", error: err.message });
  }
});

// Get orders by customer email
router.get("/customer-email/:email", async (req, res) => {
  try {
    const orders = await Order.find({ "customer.email": req.params.email }).sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all orders
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update order
router.put("/:orderId", async (req, res) => {
  try {
    const updated = await Order.findByIdAndUpdate(req.params.orderId, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Order not found" });
    res.status(200).json({ message: "Order updated", order: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete order
router.delete("/:orderId", async (req, res) => {
  try {
    const deleted = await Order.findByIdAndDelete(req.params.orderId);
    if (!deleted) return res.status(404).json({ message: "Order not found" });
    res.status(200).json({ message: "Order deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== Note Routes ==========

// Get all notes for an order
router.get("/:orderId/notes", async (req, res) => {
  try {
    const notes = await Note.find({ orderId: req.params.orderId }).sort({ createdAt: -1 });
    res.status(200).json({ notes });
  } catch (err) {
    console.error("Get notes error:", err);
    res.status(500).json({ message: "Failed to fetch notes", error: err.message });
  }
});

// Add a note to an order
router.post("/:orderId/notes", async (req, res) => {
  try {
    const { text, author } = req.body;

    if (!text) {
      return res.status(400).json({ message: "Note text is required" });
    }

    const note = new Note({
      orderId: req.params.orderId,
      text,
      author,
    });

    await note.save();
    res.status(201).json({ message: "Note added", note });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a note
router.put("/:orderId/notes/:noteId", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ message: "Note text is required" });
    }

    const note = await Note.findByIdAndUpdate(req.params.noteId, { text }, { new: true });

    if (!note) return res.status(404).json({ error: "Note not found" });

    res.json({ message: "Note updated", note });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a note
router.delete("/:orderId/notes/:noteId", async (req, res) => {
  try {
    const note = await Note.findByIdAndDelete(req.params.noteId);

    if (!note) return res.status(404).json({ error: "Note not found" });

    res.json({ message: "Note deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
