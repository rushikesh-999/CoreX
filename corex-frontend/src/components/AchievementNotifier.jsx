import { useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function AchievementNotifier() {
    const { user } = useAuth(); // Only poll if logged in

    useEffect(() => {
        const pollAchievements = async () => {
            // Only poll if we have a token
            const token = localStorage.getItem('token');
            if (!token) return;

            try {
                const res = await api.get("/achievements/notifications");
                const newBadges = res.data;

                if (newBadges && newBadges.length > 0) {
                    newBadges.forEach((badge, index) => {
                        // Slight stagger if multiple unlock at once
                        setTimeout(() => {
                            toast.custom((t) => (
                                <div
                                    className={`${t.visible ? 'animate-enter' : 'animate-leave'
                                        } max-w-sm w-full bg-white/90 dark:bg-slate-900/95 backdrop-blur-xl shadow-2xl dark:shadow-black/50 rounded-2xl pointer-events-auto flex ring-1 ring-black/5 dark:ring-white/10 overflow-hidden`}
                                >
                                    <div className="flex-1 w-0 p-4">
                                        <div className="flex items-start">
                                            <div className="flex-shrink-0 pt-0.5">
                                                <div className="h-12 w-12 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-3xl shadow-inner border border-amber-200 dark:border-amber-700/50">
                                                    {badge.icon}
                                                </div>
                                            </div>
                                            <div className="ml-4 flex-1">
                                                <p className="text-sm font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-1">
                                                    Achievement Unlocked!
                                                </p>
                                                <p className="text-lg font-black text-gray-900 dark:text-white border-b border-gray-100 dark:border-slate-800 pb-1 mb-1">
                                                    {badge.name}
                                                </p>
                                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 font-medium">
                                                    {badge.description}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex border-l border-gray-100 dark:border-slate-800">
                                        <button
                                            onClick={() => toast.dismiss(t.id)}
                                            className="w-full border border-transparent rounded-none rounded-r-2xl p-4 flex items-center justify-center text-sm font-medium text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800/50 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
                                        >
                                            Close
                                        </button>
                                    </div>
                                </div>
                            ), { duration: 5000 });
                        }, index * 1000); // 1s delay between multiple toasts
                    });
                }
            } catch (err) {
                console.error("Failed to poll achievements:", err);
            }
        };

        // Initial check
        pollAchievements();

        // Poll every 5 seconds
        const interval = setInterval(pollAchievements, 5000);

        return () => clearInterval(interval);
    }, [user]);

    return <Toaster position="top-center" reverseOrder={false} />;
}
