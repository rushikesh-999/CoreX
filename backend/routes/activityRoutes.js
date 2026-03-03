const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");

const {
  addActivity,
  getTodayActivity,
  getWeeklyActivity,
  deleteActivity
} = require("../controllers/activityController");


router.post("/", auth, addActivity);
router.get("/today", auth, getTodayActivity);
router.get("/weekly", auth, getWeeklyActivity);
router.delete("/:id", auth, deleteActivity);

module.exports = router;
