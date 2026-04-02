import { useState, useEffect } from "react";
import api from "../services/api";

export default function SleepWidget() {
    const [sleepLogs, setSleepLogs] = useState([]);
    const [hours, setHours] = useState(8);
    const [quality, setQuality] = useState("Good");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchSleepData = async () => {
        try {
            const res = await api.get("/sleep");
            setSleepLogs(res.data);
        } catch (err) {
            console.error("Failed to load sleep data", err);
        }
    };

    useEffect(() => {
        fetchSleepData();
    }, []);

    const handleLogSleep = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post("/sleep", { hours, quality });
            await fetchSleepData();
            // Reset form visually
            setHours(8);
            setQuality("Good");
        } catch (err) {
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const getQualityColor = (q) => {
        switch (q) {
            case "Excellent": return "text-emerald-500 bg-emerald-100 dark:bg-emerald-900/30";
            case "Good": return "text-blue-500 bg-blue-100 dark:bg-blue-900/30";
            case "Fair": return "text-amber-500 bg-amber-100 dark:bg-amber-900/30";
            case "Poor": return "text-red-500 bg-red-100 dark:bg-red-900/30";
            default: return "text-gray-500 bg-gray-100 dark:bg-gray-800";
        }
    };

    // Calculate average sleep over the last 14 days
    const averageSleep = sleepLogs.length > 0
        ? (sleepLogs.reduce((sum, log) => sum + log.hours, 0) / sleepLogs.length).toFixed(1)
        : 0;

    return (
        <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl rounded-3xl p-8 border border-gray-100 dark:border-slate-800 flex flex-col h-full shadow-sm hover:shadow-md dark:hover:shadow-none transition-all duration-300">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center text-xl mb-4 border border-indigo-200/50 dark:border-indigo-800/50">
                        🌙
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Sleep Tracker</h3>
                </div>
                <div className="text-right">
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-1">14-Day Avg</p>
                    <div className="flex items-baseline gap-1 justify-end">
                        <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400 tracking-tight">{averageSleep}</span>
                        <span className="text-indigo-600/60 dark:text-indigo-400/60 font-medium">hrs</span>
                    </div>
                </div>
            </div>

            {/* QUICK LOG FORM */}
            <form onSubmit={handleLogSleep} className="mb-6 p-5 bg-gray-50 dark:bg-slate-800/50 rounded-2xl border border-gray-100 dark:border-slate-700/50">
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">Log Last Night's Sleep</p>

                <div className="mb-4">
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 font-medium mb-2">
                        <span>Duration</span>
                        <span className="font-bold text-gray-900 dark:text-white">{hours} Hours</span>
                    </div>
                    <input
                        type="range"
                        min="0" max="14" step="0.5"
                        value={hours}
                        onChange={(e) => setHours(parseFloat(e.target.value))}
                        className="w-full h-2 bg-gray-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                </div>

                <div className="mb-5">
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-2">Quality</p>
                    <div className="flex gap-2">
                        {["Poor", "Fair", "Good", "Excellent"].map(q => (
                            <button
                                key={q}
                                type="button"
                                onClick={() => setQuality(q)}
                                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${quality === q
                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                                    : 'bg-white dark:bg-slate-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-600'}`}
                            >
                                {q}
                            </button>
                        ))}
                    </div>
                </div>

                <button
                    disabled={isSubmitting}
                    type="submit"
                    className="w-full bg-gray-900 dark:bg-indigo-600 hover:bg-black dark:hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-50"
                >
                    {isSubmitting ? "Saving..." : "Save Sleep Log"}
                </button>
            </form>

            {/* RECENT LOGS */}
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Recent Logs</p>
                <div className="space-y-3">
                    {sleepLogs.length === 0 ? (
                        <p className="text-sm text-gray-400 italic">No sleep data recorded yet.</p>
                    ) : (
                        sleepLogs.slice(0, 3).map(log => (
                            <div key={log._id} className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700/50">
                                <div>
                                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                                        {new Date(log.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{log.hours} Hours</p>
                                </div>
                                <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${getQualityColor(log.quality)}`}>
                                    {log.quality}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </div>

        </div>
    );
}
