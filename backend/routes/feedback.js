// routes/feedback.js
const express = require("express");
const Feedback = require("../models/Feedback");
const { authenticateToken, requireAdmin } = require("../middleware/auth");
const { validateFeedback } = require("../middleware/validation");

const router = express.Router();

//  Submit feedback (User only)
router.post("/", authenticateToken, validateFeedback, async (req, res) => {
  try {
    const feedback = new Feedback({
      ...req.body,
      userId: req.user._id,
      name: req.user.name,
      email: req.user.email,
    });
    await feedback.save();
    res.status(201).json({ success: true, message: "Feedback submitted", feedback });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
});

//  Get all feedbacks (Admin only) - NEW `/all` for frontend
router.get("/all", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.json({ success: true, feedbacks });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

//  Get all feedbacks at root (Admin only) - kept for flexibility
router.get("/", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.json({ success: true, feedbacks });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// 🔹 Get feedback by category (Admin only)
router.get("/category/:category", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ category: req.params.category }).sort({ createdAt: -1 });
    res.json({ success: true, feedbacks });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
