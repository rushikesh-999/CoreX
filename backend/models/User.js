const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },

  email: {
    type: String,
    required: true,
    unique: true
  },

  password: {
    type: String,
    required: true
  },

  age: Number,
  height: Number,
  weight: Number,
  goal: String,

  // 🔥 ADD THESE
  dailyCalorieIntake: {
    type: Number,
    default: 0
  },

  dailyCalorieBurn: {
    type: Number,
    default: 0
  },

  onboardingStep: {
    type: Number,
    default: 0
  },

  onboardingCompleted: {
    type: Boolean,
    default: false
  },

  // 🔥 NEW: Achievements
  achievements: {
    type: [String],
    default: []
  },

  // Temporarily store unlocked achievements until the frontend grabs them
  newRecentlyUnlocked: {
    type: [String],
    default: []
  }

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
