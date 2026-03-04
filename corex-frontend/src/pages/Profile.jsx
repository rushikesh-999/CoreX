import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";


export default function Profile() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [stats, setStats] = useState({
    streak: 0,
    activities: 0,
    burned: 0,
  });

  // AI Persona State
  const [persona, setPersona] = useState(null);
  const [isGeneratingPersona, setIsGeneratingPersona] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    age: "",     // ✅ Added
    height: "",
    weight: "",
    goal: "",
  });

  const { logout } = useAuth();
  const navigate = useNavigate();

  /* ---------- FETCH USER ---------- */
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/user/me");
        setUser(res.data);
        setForm({
          name: res.data.name || "",
          email: res.data.email || "",
          age: res.data.age || "",
          height: res.data.height || "",
          weight: res.data.weight || "",
          goal: res.data.goal || "",
        });

        const statsRes = await api.get("/user/stats");
        setStats(statsRes.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetchUser();
  }, []);

  /* ---------- INPUT ---------- */
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /* ---------- SAVE ---------- */
  const handleSave = async () => {
    try {
      const res = await api.put("/user/update", form);
      setUser(res.data);
      setEditMode(false);
      alert("Profile updated ✅");
    } catch (err) {
      console.log(err);
      alert("Update failed ❌");
    }
  };

  /* ---------- AI PERSONA ---------- */
  const handleGeneratePersona = async () => {
    setIsGeneratingPersona(true);
    setPersona(null); // Reset previous
    try {
      const payload = {
        age: user.age,
        goal: user.goal,
        streak: stats.streak,
        activitiesCount: stats.activities,
        caloriesBurned: stats.burned,
      };
      const res = await api.post("/ai/persona", payload);
      setPersona(res.data);
    } catch (err) {
      console.error("AI Persona failed", err);
      alert("Failed to analyze persona. Try again!");
    } finally {
      setIsGeneratingPersona(false);
    }
  };

  /* ---------- LOADING ---------- */
  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-pulse text-gray-400 text-lg">
          Loading Profile...
        </div>
      </div>
    );
  }

  /* ---------- BMI ---------- */
  const bmi =
    form.height && form.weight
      ? (
        Number(form.weight) /
        (Number(form.height) / 100) ** 2
      ).toFixed(1)
      : 0;

  const bmiColor =
    bmi < 18.5
      ? "text-blue-500"
      : bmi < 25
        ? "text-green-600"
        : bmi < 30
          ? "text-yellow-500"
          : "text-red-500";

  const d = new Date(user.createdAt);
  const memberSince = d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });



  /* ---------- UI ---------- */
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 p-4 lg:p-10 animate-fade-in relative space-y-6 lg:space-y-10 text-gray-900 dark:text-slate-100 lg:ml-64 lg:mt-0 transition-all duration-300 w-full overflow-x-hidden pt-12 lg:pt-10">

        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden absolute top-4 right-4 z-[30] p-2 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 text-gray-600 dark:text-gray-300"
          aria-label="Open menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </button>

        {/* HEADER */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-3xl p-6 sm:p-10 shadow-lg shadow-emerald-200/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 sm:gap-0 relative overflow-hidden">

          {/* Subtle Background Pattern */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
          <div className="absolute bottom-0 left-20 w-32 h-32 bg-teal-300/20 rounded-full blur-2xl"></div>

          <div className="flex items-center gap-8 relative z-10">
            <div className="w-24 h-24 rounded-full bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 text-4xl font-bold flex items-center justify-center shadow-md ring-4 ring-white/30 dark:ring-black/20">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div className="space-y-1">
              <h1 className="text-3xl font-extrabold tracking-tight text-white">{user.name}</h1>
              <p className="text-emerald-50 dark:text-emerald-100/90 font-medium text-lg flex items-center gap-2">
                <span>🎯</span> {user.goal}
              </p>
              <p className="text-sm text-emerald-100/80 font-medium tracking-wide uppercase mt-2">
                Member since {memberSince}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="relative z-10 bg-red-500/10 hover:bg-white font-bold text-black hover:text-red-500 border border-red/20 px-6 py-2.5 rounded-xl font-semibold transition-all duration-300 hover:shadow-lg backdrop-blur-sm"
          >
            Logout
          </button>
        </div>

        {/* STATS ROW */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
          <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl p-8 rounded-3xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-slate-800 flex flex-col items-center justify-center relative overflow-hidden group hover:-translate-y-1 transition-all">
            <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-orange-400 to-red-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <p className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest text-xs mb-3 flex items-center gap-2">🔥 Active Streak</p>
            <h3 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-orange-500 to-red-500 drop-shadow-sm">
              {stats.streak} <span className="text-lg font-bold text-gray-300 dark:text-gray-600 ml-1">days</span>
            </h3>
          </div>
          <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl p-8 rounded-3xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-slate-800 flex flex-col items-center justify-center relative overflow-hidden group hover:-translate-y-1 transition-all">
            <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-blue-400 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <p className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest text-xs mb-3 flex items-center gap-2">🏋️ Activities</p>
            <h3 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-blue-500 to-indigo-500 drop-shadow-sm">
              {stats.activities}
            </h3>
          </div>
          <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl p-8 rounded-3xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-slate-800 flex flex-col items-center justify-center relative overflow-hidden group hover:-translate-y-1 transition-all">
            <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <p className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest text-xs mb-3 flex items-center gap-2">⚡ Calories Burned</p>
            <h3 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-emerald-500 to-teal-500 drop-shadow-sm">
              {stats.burned} <span className="text-lg font-bold text-gray-300 dark:text-gray-600 ml-1">kcal</span>
            </h3>
          </div>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* FORM */}
          <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl lg:col-span-2 rounded-3xl p-8 lg:p-10 shadow-sm border border-gray-100 dark:border-slate-800">
            {/* Header */}
            <div className="flex items-center gap-5 mb-8 pb-6 border-b border-gray-50 dark:border-slate-800/50">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 text-2xl shadow-sm border border-emerald-100 dark:border-emerald-800/50">
                👤
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Your Profile</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                  Manage your personal information and goals
                </p>
              </div>
            </div>

            {/* Form Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 ml-1">Full Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  disabled={!editMode}
                  className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-5 py-3.5 bg-gray-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none disabled:opacity-70 disabled:bg-gray-100 dark:disabled:bg-slate-800/50 text-gray-900 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 ml-1">Age</label>
                <input
                  name="age"
                  type="number"
                  value={form.age}
                  onChange={handleChange}
                  disabled={!editMode}
                  className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-5 py-3.5 bg-gray-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none disabled:opacity-70 disabled:bg-gray-100 dark:disabled:bg-slate-800/50 text-gray-900 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 ml-1">Fitness Goal</label>
                <select
                  name="goal"
                  value={form.goal}
                  onChange={handleChange}
                  disabled={!editMode}
                  className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-5 py-3.5 bg-gray-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none disabled:opacity-70 disabled:bg-gray-100 dark:disabled:bg-slate-800/50 appearance-none text-gray-900 dark:text-gray-100"
                >
                  <option>Lose Weight</option>
                  <option>Stay Fit</option>
                  <option>Gain Muscles</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 ml-1">Weight (kg)</label>
                <input
                  name="weight"
                  type="number"
                  value={form.weight}
                  onChange={handleChange}
                  disabled={!editMode}
                  className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-5 py-3.5 bg-gray-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none disabled:opacity-70 disabled:bg-gray-100 dark:disabled:bg-slate-800/50 text-gray-900 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 ml-1">Height (cm)</label>
                <input
                  name="height"
                  type="number"
                  value={form.height}
                  onChange={handleChange}
                  disabled={!editMode}
                  className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-5 py-3.5 bg-gray-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none disabled:opacity-70 disabled:bg-gray-100 dark:disabled:bg-slate-800/50 text-gray-900 dark:text-gray-100"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-4 mt-10 pt-6 border-t border-gray-50">
              {!editMode ? (
                <button
                  onClick={() => setEditMode(true)}
                  className="bg-emerald-600 text-white font-semibold py-3.5 px-8 rounded-xl hover:bg-emerald-700 shadow-md shadow-emerald-200 transition-all"
                >
                  Edit Profile
                </button>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setEditMode(false);
                      setForm({
                        name: user.name,
                        email: user.email,
                        age: user.age || "",
                        height: user.height,
                        weight: user.weight,
                        goal: user.goal,
                      });
                    }}
                    className="bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 font-semibold py-3.5 px-8 rounded-xl hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="bg-emerald-600 text-white font-semibold py-3.5 px-8 rounded-xl hover:bg-emerald-700 shadow-md shadow-emerald-200 transition-all"
                  >
                    Save Changes
                  </button>
                </>
              )}
            </div>
          </div>

          {/* AI PERSONA CARD */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-3xl p-8 shadow-2xl shadow-purple-900/40 relative overflow-hidden border border-purple-500/30 group">

              {/* Visual Flair */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-fuchsia-500/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl -ml-20 -mb-20"></div>

              <div className="relative z-10 flex flex-col h-full items-center justify-center text-center min-h-[300px]">

                {!persona && !isGeneratingPersona && (
                  <>
                    <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-3xl mb-6 shadow-inner border border-white/20">
                      🤖
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">AI Persona</h3>
                    <p className="text-purple-200 text-sm mb-8 leading-relaxed px-4">
                      Let CoreX AI analyze your effort, streak, and goals to reveal your true fitness identity.
                    </p>
                    <button
                      onClick={handleGeneratePersona}
                      className="w-full bg-gradient-to-r from-fuchsia-500 to-purple-500 text-white font-bold py-4 rounded-xl hover:shadow-lg hover:shadow-fuchsia-500/40 transition-all border border-fuchsia-400 group-hover:-translate-y-1"
                    >
                      ✨ Analyze My Effort
                    </button>
                  </>
                )}

                {isGeneratingPersona && (
                  <div className="flex flex-col items-center justify-center space-y-4">
                    <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-400 rounded-full animate-spin"></div>
                    <p className="text-purple-200 font-medium animate-pulse">Running analysis...</p>
                  </div>
                )}

                {persona && !isGeneratingPersona && (
                  <div className="animate-fade-in flex flex-col items-center">
                    <span className="text-xs font-bold uppercase tracking-widest text-fuchsia-300 mb-2">Title Unlocked</span>
                    <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-fuchsia-300 to-purple-100 mb-6 drop-shadow-md leading-tight">
                      "{persona.title}"
                    </h2>
                    <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10 relative">
                      <span className="absolute -top-3 -left-2 text-4xl text-purple-300/40 font-serif">"</span>
                      <p className="text-purple-100 font-medium italic leading-relaxed text-lg relative z-10">
                        {persona.message}
                      </p>
                    </div>

                    <button
                      onClick={handleGeneratePersona}
                      className="mt-8 text-purple-300 text-xs font-bold uppercase hover:text-white transition-colors flex items-center gap-1"
                    >
                      <span>↻</span> Re-analyze
                    </button>
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}