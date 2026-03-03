const mongoose = require("mongoose");

const sleepLogSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    date: {
        type: Date,
        default: function () {
            // Normalize to midnight to prevent duplicate logs per day
            const d = new Date();
            d.setHours(0, 0, 0, 0);
            return d;
        }
    },
    hours: {
        type: Number,
        required: true,
        min: 0,
        max: 24,
    },
    quality: {
        type: String,
        enum: ["Poor", "Fair", "Good", "Excellent"],
        required: true,
    },
    notes: {
        type: String,
        maxLength: 500,
    }
}, { timestamps: true });

// Ensure users can only log one sleep entry per calendar date
sleepLogSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("SleepLog", sleepLogSchema);
