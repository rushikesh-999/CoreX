import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";
import toast from "react-hot-toast";

export default function Achievements() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [badges, setBadges] = useState([]);
    const [unlocked, setUnlocked] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAchievements = async () => {
            try {
                const res = await api.get("/achievements/me");
                setBadges(res.data.allBadges);
                setUnlocked(res.data.unlockedIds);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchAchievements();
    }, []);

    if (loading) {
        return (
            <div className="flex min-h-screen bg-gray-50 items-center justify-center ml-64">
                <div className="animate-pulse text-gray-400 text-lg">Loading Trophy Room...</div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gray-50 dark:bg-slate-950 relative overflow-hidden transition-colors duration-300">

            {/* Decorative Background Elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-amber-200/20 to-orange-200/20 dark:from-amber-500/10 dark:to-orange-500/10 rounded-full blur-3xl z-0 pointer-events-none"></div>
            <div className="absolute bottom-0 left-64 w-[600px] h-[600px] bg-gradient-to-tr from-purple-200/20 to-fuchsia-200/20 dark:from-purple-500/10 dark:to-fuchsia-500/10 rounded-full blur-3xl z-0 pointer-events-none"></div>

            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <div className="flex-1 p-4 md:p-10 animate-fade-in text-gray-900 dark:text-gray-100 lg:ml-64 relative w-full overflow-x-hidden z-10">

                <button
                    onClick={() => setSidebarOpen(true)}
                    className="lg:hidden absolute top-4 right-4 z-[30] p-2 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 text-gray-600 dark:text-gray-300"
                    aria-label="Open menu"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18M3 6h18M3 18h18" />
                    </svg>
                </button>

                {/* HEADER */}
                <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-3xl rounded-3xl p-10 shadow-sm border border-white dark:border-slate-800 mb-10 flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">Trophy Room</h1>
                        <p className="text-gray-500 dark:text-gray-400 font-medium tracking-wide">
                            Unlock badges by pushing your limits and staying consistent.
                        </p>
                    </div>

                    <div className="hidden md:flex flex-col items-center bg-gradient-to-br from-amber-100 to-orange-50 dark:from-amber-900/30 dark:to-orange-900/30 px-8 py-4 rounded-2xl border border-amber-200/50 dark:border-amber-700/30 shadow-inner">
                        <span className="text-4xl font-black text-amber-600 mb-1">{unlocked.length} <span className="text-2xl text-amber-400">/</span> {badges.length}</span>
                        <span className="text-xs font-bold uppercase tracking-widest text-amber-700/60">Unlocked</span>
                    </div>
                </div>

                {/* GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {badges.map((badge) => {
                        const isUnlocked = unlocked.includes(badge.id);

                        return (
                            <div
                                key={badge.id}
                                className={`relative flex flex-col items-center text-center p-8 rounded-[2rem] border transition-all duration-500 ${isUnlocked
                                    ? "bg-white/80 backdrop-blur-xl border-white shadow-[0_10px_40px_rgba(0,0,0,0.06)] hover:-translate-y-2 group"
                                    : "bg-gray-100/50 backdrop-blur-md border-gray-200/50 grayscale opacity-60"
                                    }`}
                            >
                                {/* Glow behind unlocked icons */}
                                {isUnlocked && (
                                    <div className="absolute top-12 w-20 h-20 bg-amber-300 blur-2xl opacity-40 rounded-full group-hover:scale-150 transition-all duration-700"></div>
                                )}

                                {/* The Icon */}
                                <div className={`text-6xl mb-6 relative z-10 drop-shadow-md ${isUnlocked ? 'group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300' : ''}`}>
                                    {isUnlocked ? badge.icon : "🔒"}
                                </div>

                                {/* Info */}
                                <h3 className={`text-xl font-bold mb-2 ${isUnlocked ? 'text-gray-900' : 'text-gray-500'}`}>
                                    {badge.name}
                                </h3>
                                <p className={`text-sm ${isUnlocked ? 'text-gray-600 font-medium' : 'text-gray-400'}`}>
                                    {badge.description}
                                </p>

                                {/* Status Badge */}
                                <div className={`mt-6 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${isUnlocked
                                    ? "bg-amber-100 text-amber-700 border border-amber-200"
                                    : "bg-gray-200 text-gray-500 border border-gray-300"
                                    }`}>
                                    {isUnlocked ? "Achieved" : "Locked"}
                                </div>
                            </div>
                        );
                    })}
                </div>

            </div>
        </div>
    );
}
