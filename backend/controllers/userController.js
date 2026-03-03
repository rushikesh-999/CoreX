const User = require("../models/User");
const Food = require("../models/Food");
const Activity = require("../models/Activity");
const mongoose = require("mongoose");

exports.updateAge = async (req, res) => {
  await User.findByIdAndUpdate(req.user, {
    age: req.body.age,
    onboardingStep: 1
  });
  res.json({ message: "Age saved" });
};

exports.updateBody = async (req, res) => {
  await User.findByIdAndUpdate(req.user, {
    height: req.body.height,
    weight: req.body.weight,
    onboardingStep: 2
  });
  res.json({ message: "Body details saved" });
};

exports.updateGoal = async (req, res) => {
  try {
    const { goal, dailyCalorieIntake, dailyCalorieBurn } = req.body;

    const user = await User.findById(req.user);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 🔥 Save everything
    user.goal = goal;
    user.dailyCalorieIntake = Number(dailyCalorieIntake);
    user.dailyCalorieBurn = Number(dailyCalorieBurn);

    user.onboardingStep = 3;
    user.onboardingCompleted = true;

    await user.save();

    res.json(user);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Count meals
    const meals = await Food.countDocuments({ user: req.user });

    // Count activities
    const activities = await Activity.countDocuments({ user: req.user });

    res.json({
      ...user._doc,
      totalMeals: meals,
      totalActivities: activities
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


exports.updateUser = async (req, res) => {
  try {
    const updates = { ...req.body };

    // Automatically adjust calorie targets if the user updates their goal
    if (updates.goal) {
      if (updates.goal === "Lose Weight") {
        updates.dailyCalorieIntake = 1800;
        updates.dailyCalorieBurn = 500;
      } else if (updates.goal === "Stay Fit") {
        updates.dailyCalorieIntake = 2200;
        updates.dailyCalorieBurn = 400;
      } else if (updates.goal === "Gain Muscle") {
        updates.dailyCalorieIntake = 2800;
        updates.dailyCalorieBurn = 300;
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user, // ✅ correct
      updates,
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUserStats = async (req, res) => {
  try {

    const activities = await Activity.countDocuments({ user: req.user });

    const burned = await Activity.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.user) } },
      { $group: { _id: null, total: { $sum: "$caloriesBurned" } } }
    ]);

    // 🔥 REAL STREAK CALCULATION
    const allActivities = await Activity.find({ user: req.user }).sort({ date: -1 }).select("date");

    let streak = 0;

    if (allActivities.length > 0) {
      // Get unique dates (YYYY-MM-DD)
      const uniqueDates = [...new Set(allActivities.map(a => new Date(a.date).toISOString().split('T')[0]))];

      const today = new Date();
      // Adjust to end of today for difference calc
      today.setHours(23, 59, 59, 999);

      const latestDateStr = uniqueDates[0];
      const latestDate = new Date(latestDateStr);
      latestDate.setHours(23, 59, 59, 999);

      const diffMs = today - latestDate;
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      // If they logged today (0 days diff) or yesterday (1 day diff), streak is alive
      if (diffDays <= 1) {
        streak = 1; // start at 1
        for (let i = 1; i < uniqueDates.length; i++) {
          const prevDate = new Date(uniqueDates[i]);
          const currDate = new Date(uniqueDates[i - 1]);
          const diff = Math.floor((currDate - prevDate) / (1000 * 60 * 60 * 24));

          // Exact 1 day difference means consecutive
          if (diff === 1) {
            streak++;
          } else {
            break; // streak broken
          }
        }
      }
    }

    res.json({
      streak,
      activities,
      burned: burned[0]?.total || 0
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}


