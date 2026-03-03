const mongoose = require("mongoose");
const Activity = require("../models/Activity");
const Food = require("../models/Food");
const { checkAchievements } = require("./achievementController");

// ➕ Add new activity
exports.addActivity = async (req, res) => {
  try {
    const { activityName, duration, caloriesBurned } = req.body;

    const newActivity = await Activity.create({
      user: req.user, // ✅ FIXED
      activityName,
      duration,
      caloriesBurned,
    });

    // 🔥 Trigger achievement check asynchronously
    checkAchievements(req.user).catch(err => console.error("Achievement check failed", err));

    res.status(201).json(newActivity);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
};


// 📅 Get today's activities
exports.getTodayActivity = async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const activities = await Activity.find({
      user: req.user,
      date: { $gte: start, $lte: end },
    }).sort({ createdAt: -1 });

    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 📊 Get weekly activity
exports.getWeeklyActivity = async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 6);

    const data = await Activity.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user),
          date: { $gte: start }
        }
      },
      {
        $group: {
          _id: { $dayOfWeek: "$date" },
          burn: { $sum: "$caloriesBurned" }
        }
      }
    ]);

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const formatted = days.map((day, i) => {
      const found = data.find(d => d._id === i + 1);
      return { day, burn: found ? found.burn : 0 };
    });

    res.json(formatted);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// ❌ Delete activity
exports.deleteActivity = async (req, res) => {
  try {
    await Activity.findByIdAndDelete(req.params.id);
    res.json({ message: "Activity removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};