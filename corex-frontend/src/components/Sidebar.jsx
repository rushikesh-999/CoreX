import { Link, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";
import { useTheme } from "../context/ThemeContext";

export default function Sidebar({ isOpen = true, onClose }) {
  const location = useLocation();
  const { isDarkMode, toggleTheme } = useTheme();

  const navItem = (path, label) => (
    <Link
      to={path}
      onClick={onClose}
      className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all duration-300 font-medium ${location.pathname === path
        ? "bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 shadow-sm border border-emerald-100/50 dark:border-emerald-800/50"
        : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800/50 hover:text-gray-900 dark:hover:text-gray-100"
        }`}
    >
      {label}
    </Link>
  );

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar Content */}
      <div className={`w-64 bg-white dark:bg-slate-900 border-r border-gray-100 dark:border-slate-800 p-6 flex flex-col shadow-[2px_0_8px_rgba(0,0,0,0.02)] transition-transform duration-300 fixed h-screen top-0 left-0 z-50 
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>

        <div className="flex items-center gap-3 mb-10 mt-2 px-2">
          <img src={logo} alt="CoreX" className="w-10 h-auto object-contain" />
          <span className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 tracking-tight">
            CoreX
          </span>
        </div>

        <div className="space-y-2 flex-1 overflow-y-auto pr-2">
          {navItem("/dashboard", "Dashboard")}
          {navItem("/food", "Food")}
          {navItem("/activity", "Activity")}
          {navItem("/recipes", "AI Planner")}
          {navItem("/achievements", "Achievements")}
          {navItem("/profile", "Profile")}
        </div>

        <div className="mt-auto pt-6 border-t border-gray-100 dark:border-slate-800">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-5 py-3.5 rounded-2xl bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-all font-medium border border-transparent dark:border-slate-700 group"
          >
            <span className="flex items-center gap-3">
              <span className="text-lg group-hover:scale-110 transition-transform">
                {isDarkMode ? '🌙' : '☀️'}
              </span>
              {isDarkMode ? 'Dark Mode' : 'Light Mode'}
            </span>
            <div className={`w-10 h-5 rounded-full p-1 flex items-center transition-colors ${isDarkMode ? 'bg-indigo-500' : 'bg-gray-300'}`}>
              <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${isDarkMode ? 'translate-x-4' : 'translate-x-0'}`}></div>
            </div>
          </button>
        </div>
      </div>

    </>
  );
}
