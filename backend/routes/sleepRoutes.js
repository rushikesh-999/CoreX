const express = require("express");
const auth = require("../middleware/authMiddleware");
const { logSleep, getSleepHistory } = require("../controllers/sleepController");

const router = express.Router();

router.post("/", auth, logSleep);
router.get("/", auth, getSleepHistory);

module.exports = router;
