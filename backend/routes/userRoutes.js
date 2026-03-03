const express = require("express");
const auth = require("../middleware/authMiddleware");
const {
  updateAge,
  updateBody,
  updateUser,
  updateGoal,
  getUserStats,
  getMe
} = require("../controllers/userController");


const router = express.Router();

router.put("/age", auth, updateAge);
router.put("/body", auth, updateBody);
router.put("/goal", auth, updateGoal);
router.put("/update", auth, updateUser);
router.get("/stats", auth, getUserStats);

router.get("/me", auth, getMe);

module.exports = router;
