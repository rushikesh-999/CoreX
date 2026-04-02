const express = require("express");
const auth = require("../middleware/authMiddleware");
const {
  addFood,
  getTodayFood,
   getWeeklyFood,
  deleteFood
} = require("../controllers/foodController");

const router = express.Router();

router.post("/", auth, addFood);
router.get("/today", auth, getTodayFood);
router.get("/weekly", auth, getWeeklyFood);
router.delete("/:id", auth, deleteFood);

module.exports = router;
