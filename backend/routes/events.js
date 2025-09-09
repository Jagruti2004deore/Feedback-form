// routes/events.js
const express = require("express");
const Event = require("../models/Event");
const { authenticateToken, requireAdmin } = require("../middleware/auth");
const { validateEvent } = require("../middleware/validation");

const router = express.Router();

//  Create event (Admin only)
router.post("/", authenticateToken, requireAdmin, validateEvent, async (req, res) => {
  try {
    const event = new Event(req.body);
    await event.save();
    res.status(201).json({
      success: true,
      message: "",
      event,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Get all events (public) - NEW `/all` for frontend
router.get("/all", async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.json({ success: true, events });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

//  Get  events at root (kept for flexibility)
router.get("/", async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.json({ success: true, events });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

//  Get single event
router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }
    res.json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// 🔹 Update event (Admin only)
router.put("/:id", authenticateToken, requireAdmin, validateEvent, async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }
    res.json({ success: true, message: "Event updated", event });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// 🔹 Delete event (Admin only)
router.delete("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }
    res.json({ success: true, message: "Event deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
