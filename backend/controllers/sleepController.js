const SleepLog = require("../models/SleepLog");
const Activity = require("../models/Activity"); // We'll use this if we need cross-referencing later

exports.logSleep = async (req, res) => {
    try {
        const { hours, quality, notes } = req.body;

        // Normalize today's date to midnight
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Upsert logic: if they already logged sleep today, update it. Otherwise create it.
        const sleepLog = await SleepLog.findOneAndUpdate(
            { user: req.user, date: today },
            { $set: { hours, quality, notes } },
            { new: true, upsert: true, setDefaultsOnInsert: true }
        );

        res.status(201).json(sleepLog);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ message: "You already have a sleep log for this date." });
        }
        res.status(500).json({ message: err.message });
    }
};

exports.getSleepHistory = async (req, res) => {
    try {
        // Fetch up to 14 days of sleep logs sorted locally by newest
        const logs = await SleepLog.find({ user: req.user })
            .sort({ date: -1 })
            .limit(14);

        res.json(logs);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
