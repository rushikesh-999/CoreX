const User = require("../models/User");
const Activity = require("../models/Activity");
const mongoose = require("mongoose");

// Definitions of all possible badges in the system
const BADGES = [
    { id: "FIRST_WORKOUT", name: "The First Step", description: "Log your very first workout.", icon: "🎯" },
    { id: "3_DAY_STREAK", name: "On Fire", description: "Achieve a 3-day workout streak.", icon: "🔥" },
    { id: "7_DAY_STREAK", name: "Unstoppable", description: "Achieve a 7-day workout streak.", icon: "⚡" },
    { id: "10_WORKOUTS", name: "Consistent", description: "Log 10 total workouts.", icon: "🏋️" },
    { id: "50_WORKOUTS", name: "Century Half", description: "Log 50 total workouts.", icon: "🏅" },
    { id: "1000_CALS", name: "Calorie Crusher", description: "Burn 1,000 total calories.", icon: "💥" },
    { id: "10000_CALS", name: "Iron Lungs", description: "Burn 10,000 total calories.", icon: "🫁" },
    { id: "EARLY_BIRD", name: "Early Bird", description: "Log your very first workout before 6am.", icon: "🎯" }
];

// Helper to calculate streak (same logic as userController.getUserStats)
const calculateStreak = (activities) => {
    let streak = 0;
    if (activities.length > 0) {
        const uniqueDates = [...new Set(activities.map(a => new Date(a.date).toISOString().split('T')[0]))];
        const today = new Date();
        today.setHours(23, 59, 59, 999);

        const latestDate = new Date(uniqueDates[0]);
        latestDate.setHours(23, 59, 59, 999);

        const diffDays = Math.floor((today - latestDate) / (1000 * 60 * 60 * 24));

        if (diffDays <= 1) {
            streak = 1;
            for (let i = 1; i < uniqueDates.length; i++) {
                const prevDate = new Date(uniqueDates[i]);
                const currDate = new Date(uniqueDates[i - 1]);
                const diff = Math.floor((currDate - prevDate) / (1000 * 60 * 60 * 24));
                if (diff === 1) streak++;
                else break;
            }
        }
    }
    return streak;
};

// Main function to check and unlock achievements (Called internally, not via API)
exports.checkAchievements = async (userId) => {
    try {
        const user = await User.findById(userId);
        if (!user) return;

        const activities = await Activity.find({ user: userId }).sort({ date: -1 });
        const totalWorkouts = activities.length;

        // Calculate total calories burned
        const burnedResult = await Activity.aggregate([
            { $match: { user: new mongoose.Types.ObjectId(userId) } },
            { $group: { _id: null, total: { $sum: "$caloriesBurned" } } }
        ]);
        const totalCalories = burnedResult[0]?.total || 0;

        // Calculate streak
        const streak = calculateStreak(activities);

        const newlyUnlocked = [];

        const unlock = (badgeId) => {
            if (!user.achievements.includes(badgeId)) {
                user.achievements.push(badgeId);
                user.newRecentlyUnlocked.push(badgeId); // Add to the notification queue
                newlyUnlocked.push(badgeId);
            }
        };

        // --- EVALUATE MILESTONES ---
        if (totalWorkouts >= 1) unlock("FIRST_WORKOUT");
        if (totalWorkouts >= 10) unlock("10_WORKOUTS");
        if (totalWorkouts >= 50) unlock("50_WORKOUTS");

        if (streak >= 3) unlock("3_DAY_STREAK");
        if (streak >= 7) unlock("7_DAY_STREAK");

        if (totalCalories >= 1000) unlock("1000_CALS");
        if (totalCalories >= 10000) unlock("10000_CALS");

        const hour = new Date().getHours();
        if (hour < 6) unlock("EARLY_BIRD");


        // Save if new things were unlocked
        if (newlyUnlocked.length > 0) {
            await user.save();
            console.log(`Unlocked new achievements for user ${userId}:`, newlyUnlocked);
        }

    } catch (error) {
        console.error("Error checking achievements:", error);
    }
};

// API Endpoint: Get user's achievements and all available badges
exports.getAchievements = async (req, res) => {
    try {
        const user = await User.findById(req.user);
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json({
            unlockedIds: user.achievements || [],
            allBadges: BADGES
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// API Endpoint: Poll for new achievement notifications
exports.pullNotifications = async (req, res) => {
    try {
        const user = await User.findById(req.user);
        if (!user) return res.status(404).json({ message: "User not found" });

        const newIds = user.newRecentlyUnlocked || [];

        // Clear the notification queue so they aren't shown twice
        if (newIds.length > 0) {
            user.newRecentlyUnlocked = [];
            await user.save();
        }

        // Map IDs to full badge details to send to the frontend
        const newBadges = newIds.map(id => BADGES.find(b => b.id === id)).filter(Boolean);

        res.json(newBadges);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Temporary endpoint for the user to test unlocking things
exports.resetAchievements = async (req, res) => {
    try {
        const user = await User.findById(req.user);
        user.achievements = [];
        user.newRecentlyUnlocked = [];
        await user.save();
        res.json({ message: "Achievements reset successfully." });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
