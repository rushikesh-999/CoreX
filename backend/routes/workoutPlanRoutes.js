const express = require("express");
const auth = require("../middleware/authMiddleware");
const { generateWeeklyPlan, getLatestPlan, markDayComplete } = require("../controllers/workoutPlanController");

const router = express.Router();

// Existing routes
router.post("/generate", auth, generateWeeklyPlan);
router.get("/latest", auth, getLatestPlan);

// NEW: Endpoint to mark a specific day as completed
router.patch("/:planId/day/:day/complete", auth, markDayComplete);

module.exports = router;
