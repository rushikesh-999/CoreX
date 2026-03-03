const express = require("express");
const auth = require("../middleware/authMiddleware");
const {
    getAchievements,
    pullNotifications,
    resetAchievements
} = require("../controllers/achievementController");

const router = express.Router();

router.get("/me", auth, getAchievements);
router.get("/notifications", auth, pullNotifications);
router.post("/reset", auth, resetAchievements); // Temporary util for testing

module.exports = router;
