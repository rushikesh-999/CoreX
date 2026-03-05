import { Link, useLocation } from "react-router-dom";

export default function BottomNav() {
    const location = useLocation();

    // Hide on auth/onboarding pages
    const hidePaths = ["/", "/login", "/register", "/onboarding/age", "/onboarding/body", "/onboarding/goal"];
    if (hidePaths.includes(location.pathname)) return null;

    const navItems = [
        { path: "/dashboard", icon: "🏠", label: "Home" },
        { path: "/food", icon: "🍎", label: "Food" },
        { path: "/recipes", icon: "🤖", label: "AI Plan" },
        { path: "/activity", icon: "🏃‍♂️", label: "Activity" },
        { path: "/profile", icon: "👤", label: "Profile" },
    ];

    return (
        <div className="lg:hidden fixed bottom-0 left-0 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-t border-gray-200 dark:border-slate-800 flex justify-around items-center pt-2 pb-safe z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.2)]">
            {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`flex flex-col items-center justify-center w-full pb-2 transition-all duration-300 ${isActive ? "text-emerald-500 scale-105" : "text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                            }`}
                    >
                        <span className={`text-2xl mb-1 drop-shadow-sm transition-all duration-300 ${isActive ? "opacity-100" : "opacity-60 grayscale"}`}>{item.icon}</span>
                        <span className={`text-[10px] font-medium tracking-wide ${isActive ? "font-bold" : ""}`}>{item.label}</span>
                    </Link>
                );
            })}
        </div>
    );
}
