const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "*"
}));
app.use(express.json());


/* ---------- ROUTES ---------- */

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/user", require("./routes/userRoutes"));
app.use("/api/activity", require("./routes/activityRoutes"));
app.use("/api/food", require("./routes/foodRoutes"));
app.use("/api/ai", require("./routes/aiRoutes"));
app.use("/api/achievements", require("./routes/achievementRoutes"));
app.use("/api/sleep", require("./routes/sleepRoutes"));
app.use("/api/workout-plan", require("./routes/workoutPlanRoutes")); // NEW: AI Workout Generator
/* ---------- START ---------- */

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
