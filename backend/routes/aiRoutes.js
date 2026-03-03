const express = require("express");
const router = express.Router();
const { chatWithAI, estimateCalories, generateWorkout, generatePersona } = require("../controllers/aiController");
const authMiddleware = require("../middleware/authMiddleware");

// POST /api/ai/chat
router.post("/chat", authMiddleware, chatWithAI);

// POST /api/ai/estimate
router.post("/estimate", authMiddleware, estimateCalories);

// POST /api/ai/workout
router.post("/workout", authMiddleware, generateWorkout);

// POST /api/ai/persona
router.post("/persona", authMiddleware, generatePersona);

module.exports = router;
