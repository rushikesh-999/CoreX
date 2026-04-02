const mongoose = require("mongoose");

const ExerciseSchema = new mongoose.Schema({
    name: { type: String, required: true },
    sets: { type: String, required: true },
    reps: { type: String, required: true },
    notes: { type: String }
});

const DayPlanSchema = new mongoose.Schema({
    day: { type: Number, required: true },
    focus: { type: String, required: true },
    description: { type: String },
    isRestDay: { type: Boolean, default: false },
    estimatedDuration: { type: Number }, // in minutes
    intensity: { type: String }, // e.g., "High", "Low", "Moderate"
    completed: { type: Boolean, default: false },
    exercises: [ExerciseSchema],
});

const WorkoutPlanSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    plan: [DayPlanSchema],
    dailyCalorieTarget: { type: Number },
    macros: {
        protein: { type: Number }, // grams
        carbs: { type: Number }, // grams
        fats: { type: Number } // grams
    },
    nutritionTips: [{ type: String }],
    lifestyleAdvice: [{ type: String }]
}, { timestamps: true });

// A user ideally only has one active plan at a time, but keeping it flexible.
module.exports = mongoose.model("WorkoutPlan", WorkoutPlanSchema);
