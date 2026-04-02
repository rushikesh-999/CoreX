import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";
import WorkoutBuilder from "../components/WorkoutBuilder";
import toast from "react-hot-toast";

export default function Activity() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showBuilder, setShowBuilder] = useState(false);
  const [activityName, setActivityName] = useState("");
  const [duration, setDuration] = useState("");
  const [caloriesBurned, setCaloriesBurned] = useState("");
  const [entries, setEntries] = useState([]);

  // Fetch today's activities
  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const res = await api.get("/activity/today");
      setEntries(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  // Total active minutes
  const totalActiveMinutes = entries.reduce(
    (sum, item) => sum + item.duration,
    0
  );
  // Calories burned per minute
  const calorieRates = {
    Walking: { rate: 5, icon: "🚶‍♂️", color: "bg-blue-100 text-blue-600 border-blue-200" },
    Running: { rate: 10, icon: "🏃", color: "bg-orange-100 text-orange-600 border-orange-200" },
    Cycling: { rate: 8, icon: "🚴", color: "bg-teal-100 text-teal-600 border-teal-200" },
    Swimming: { rate: 9, icon: "🏊", color: "bg-cyan-100 text-cyan-600 border-cyan-200" },
    Yoga: { rate: 4, icon: "🧘", color: "bg-purple-100 text-purple-600 border-purple-200" },
    "Weight Training": { rate: 7, icon: "🏋️", color: "bg-zinc-100 text-zinc-600 border-zinc-200" },
  };

  const dailyGoal = 60; // Hardcoded daily goal of 60 minutes for the visual bar


  // Quick select activity
  const handleQuickSelect = (name) => {
    setActivityName(name);
    setShowForm(true);
    setShowBuilder(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Add Activity
  const handleAddActivity = async () => {
    if (!activityName || !duration) return;

    try {
      let calculatedCalories;

      // Check if it's a predefined activity
      const rateObj = calorieRates[activityName];
      if (rateObj) {
        // Auto calculate for predefined activities
        calculatedCalories = Number(duration) * rateObj.rate;
      } else {
        // For custom activities use manual input
        if (!caloriesBurned) return;
        calculatedCalories = Number(caloriesBurned);
      }

      await api.post("/activity", {
        activityName,
        duration: Number(duration),
        caloriesBurned: calculatedCalories,
      });

      setActivityName("");
      setDuration("");
      setCaloriesBurned("");
      setShowForm(false);

      fetchActivities();
      toast.success("Workout logged successfully! 💪");
    } catch (err) {
      console.log(err);
      toast.error("Failed to add workout.");
    }
  };
  const handleDelete = async (id) => {
    try {
      await api.delete(`/activity/${id}`);
      setEntries(prev => prev.filter(e => e._id !== id));
      toast.success("Workout deleted. ✨");
    } catch (err) {
      console.log(err);
      toast.error("Failed to delete workout.");
    }
  };

  const handleSaveRoutine = async (routineData) => {
    console.log("Received routine from builder!", routineData);
    try {
      // Calculate estimated duration (e.g. 2 minutes per set including rest)
      const totalSets = routineData.exercises.reduce((sum, ex) => sum + Number(ex.sets), 0);
      const estimatedDuration = totalSets * 2;

      // Assume weight training burns around 6-7 calories per minute
      const estimatedCalories = estimatedDuration * 6;

      await api.post("/activity", {
        activityName: routineData.name,
        duration: estimatedDuration || 30, // fallback to 30 mins
        caloriesBurned: estimatedCalories || 180,
      });

      setShowBuilder(false);
      fetchActivities();
      toast.success("Routine added to your log! 🔥");
    } catch (err) {
      console.log(err);
      toast.error("Failed to save routine.");
    }
  };

  return (

    <div className="flex min-h-screen bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 p-4 md:p-10 animate-fade-in text-gray-900 dark:text-slate-100 lg:ml-64 relative w-full overflow-x-hidden">

        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden absolute top-4 right-4 z-[30] p-2 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 text-gray-600 dark:text-gray-300"
          aria-label="Open menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </button>


        {/* 🌟 PREMIUM HEADER & VISUAL SUMMARY */}
        <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-slate-800 mb-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="w-full md:w-1/2">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-2">Activity Log</h1>
            <p className="text-gray-500 dark:text-gray-400">Track your workouts & movement.</p>
          </div>

          <div className="w-full md:w-1/2 bg-gray-50 dark:bg-slate-800/50 rounded-2xl p-6 border border-gray-100 dark:border-slate-700">
            <div className="flex justify-between items-end mb-3">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider mb-1">Active Time</p>
                <h2 className="text-3xl font-black text-blue-600 dark:text-blue-400 leading-none">
                  {totalActiveMinutes} <span className="text-base font-medium text-gray-400 dark:text-gray-500">/ {dailyGoal} min</span>
                </h2>
              </div>
              {totalActiveMinutes >= dailyGoal && (
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-1 rounded-md">Goal Reached! 🏆</span>
              )}
            </div>

            {/* Progress Bar */}
            <div className="h-3 w-full bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${totalActiveMinutes >= dailyGoal ? 'bg-emerald-500' : 'bg-blue-500'}`}
                style={{ width: `${Math.min((totalActiveMinutes / dailyGoal) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* ===== 2 COLUMN LAYOUT ===== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* ================= LEFT SIDE: FORMS ================= */}
          <div className="lg:col-span-7 xl:col-span-6 ">

            {/* Quick Add Cards */}
            <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800">
              <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-4">Quick Add</h3>

              <div className="grid grid-cols-2 gap-3">
                {Object.keys(calorieRates).filter(name => name !== "Weight Training").map(name => (
                  <button
                    key={name}
                    onClick={() => handleQuickSelect(name)}
                    className={`flex flex-col items-center justify-center py-4 px-2 bg-gray-50 dark:bg-slate-800/80 border-2 border-transparent rounded-2xl hover:bg-white dark:hover:bg-slate-700 hover:border-gray-200 dark:hover:border-slate-600 hover:shadow-md transition-all group ${activityName === name && showForm ? '!border-blue-500 !bg-blue-50/20 dark:!bg-blue-900/20' : ''}`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl mb-2 transition-transform group-hover:scale-110 ${calorieRates[name].color} dark:bg-slate-800 dark:border-slate-600`}>
                      {calorieRates[name].icon}
                    </div>
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons (Hide if form/builder is open) */}
            {!showForm && !showBuilder && (
              <div className="space-y-3">
                <button
                  onClick={() => {
                    setShowBuilder(true);
                    setShowForm(false);
                  }}
                  className="w-full bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white py-4 rounded-2xl font-bold hover:shadow-lg hover:shadow-fuchsia-500/30 transition border hover:-translate-y-0.5"
                >
                  ✨ Build AI/Custom Routine
                </button>
              </div>
            )}

            {/* Inline Form */}
            {showForm && (
              <div className="bg-white dark:bg-slate-900/80 backdrop-blur-3xl p-8 rounded-3xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-slate-800 animate-slide-up relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-400 to-cyan-500"></div>

                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
                  <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 p-1.5 rounded-lg border border-blue-200 dark:border-blue-800/50">
                    {calorieRates[activityName] ? calorieRates[activityName].icon : '⏱️'}
                  </span>
                  {calorieRates[activityName] ? `Logging ${activityName}` : "New Activity"}
                </h3>

                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">Activity Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Volleyball"
                      value={activityName}
                      onChange={(e) => setActivityName(e.target.value)}
                      className="w-full border-2 border-gray-100 dark:border-slate-700 rounded-xl px-4 py-3.5 bg-gray-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none font-medium text-gray-700 dark:text-gray-200 placeholder:font-normal"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">Duration</label>
                      <div className="relative">
                        <input
                          type="number"
                          placeholder="0"
                          value={duration}
                          onChange={(e) => setDuration(e.target.value)}
                          className="w-full border-2 border-gray-100 rounded-xl pl-4 pr-12 py-3.5 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none font-bold text-gray-700 text-lg placeholder:font-normal"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 font-semibold text-gray-400">min</span>
                      </div>
                    </div>

                    {calorieRates[activityName] ? (
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">Est. Burn</label>
                        <div className="border-2 border-blue-100 dark:border-blue-900/50 rounded-xl px-4 py-3.5 bg-blue-50/50 dark:bg-blue-900/20 flex items-center justify-center">
                          <span className="font-black text-blue-600 dark:text-blue-400 text-lg">
                            {duration ? duration * calorieRates[activityName].rate : 0} <span className="text-sm font-semibold">kcal</span>
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">Calories</label>
                        <div className="relative">
                          <input
                            type="number"
                            placeholder="0"
                            value={caloriesBurned}
                            onChange={(e) => setCaloriesBurned(e.target.value)}
                            className="w-full border-2 border-gray-100 dark:border-slate-700 rounded-xl pl-4 pr-12 py-3.5 bg-gray-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none font-bold text-gray-700 dark:text-gray-200 text-lg placeholder:font-normal"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 font-semibold text-gray-400">kcal</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-3 mt-8">
                  <button
                    onClick={() => {
                      setShowForm(false);
                      setActivityName("");
                    }}
                    className="flex-1 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 font-bold py-3.5 rounded-xl hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleAddActivity}
                    disabled={!duration || !activityName || (!calorieRates[activityName] && !caloriesBurned)}
                    className="flex-[2] bg-blue-600 text-white font-bold py-3.5 rounded-xl hover:bg-blue-700 shadow-md shadow-blue-200 transition-all disabled:opacity-50 disabled:shadow-none"
                  >
                    Save Activity
                  </button>
                </div>
              </div>
            )}

            {showBuilder && (
              <WorkoutBuilder
                onCancel={() => setShowBuilder(false)}
                onSaveRoutine={handleSaveRoutine}
              />
            )}

          </div>


          {/* ================= RIGHT SIDE: LOGS ================= */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-6">
            {entries.length === 0 ? (
              <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl p-12 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 text-center flex flex-col items-center justify-center h-full min-h-[500px]">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 rounded-full flex items-center justify-center text-5xl mb-6 shadow-inner border border-blue-100 dark:border-slate-600">
                  👟
                </div>
                <h3 className="text-gray-900 dark:text-white text-2xl font-bold mb-3">
                  Time to get moving!
                </h3>
                <p className="text-gray-500 max-w-sm leading-relaxed mb-8">
                  Log your workouts or use the AI builder to instantly generate a custom routine tailored for you.
                </p>
                <button
                  onClick={() => setShowBuilder(true)}
                  className="bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white px-8 py-3 rounded-full font-bold hover:shadow-lg shadow-fuchsia-500/30 transition-all"
                >
                  ✨ Build First Routine
                </button>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl p-1 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800">
                <div className="flex justify-between items-center p-6 bg-gray-50/80 dark:bg-slate-800/80 rounded-t-[22px] border-b border-gray-100 dark:border-slate-700">
                  <div className="flex items-center gap-3">
                    <span className="text-xl p-2 rounded-xl border bg-white dark:bg-slate-800 shadow-sm border-blue-200 dark:border-blue-800/50 text-blue-600 dark:text-blue-400">
                      👟
                    </span>
                    <h3 className="font-extrabold text-gray-900 dark:text-white text-lg uppercase tracking-tight">Today's Activity</h3>
                  </div>
                  <span className="text-gray-400 font-semibold text-sm mr-2">{entries.length} logged</span>
                </div>

                <div className="p-3 space-y-2">
                  {entries.map((item, i) => {
                    // Find icon if it exists in predefined list
                    const predefined = Object.keys(calorieRates).find(key => item.activityName.toLowerCase().includes(key.toLowerCase()));
                    const icon = predefined ? calorieRates[predefined].icon : "⚡";

                    return (
                      <div
                        key={item._id}
                        className={`flex justify-between items-center py-4 px-4 hover:bg-gray-50 dark:hover:bg-slate-800/50 rounded-2xl transition-all group ${i !== entries.length - 1 ? 'border-b border-gray-50 dark:border-slate-800/50' : ''}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/50 flex items-center justify-center text-lg">{icon}</div>
                          <div>
                            <p className="font-bold text-gray-800 dark:text-gray-200 text-base">
                              {item.activityName}
                            </p>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mt-0.5">
                              {new Date(item.date).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-6">
                          <div className="text-right flex items-center gap-4">
                            <div className="bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 px-3 py-1.5 rounded-lg text-center min-w-[70px]">
                              <p className="font-black text-blue-600 dark:text-blue-400 leading-none">{item.duration}</p>
                              <p className="text-[10px] uppercase font-bold text-gray-400">min</p>
                            </div>
                            <div className="bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 px-3 py-1.5 rounded-lg text-center min-w-[70px]">
                              <p className="font-black text-orange-500 dark:text-orange-400 leading-none">{item.caloriesBurned}</p>
                              <p className="text-[10px] uppercase font-bold text-gray-400">kcal</p>
                            </div>
                          </div>

                          <button
                            onClick={() => handleDelete(item._id)}
                            className="text-red-400 hover:text-white bg-transparent hover:bg-red-500 transition-all p-2 rounded-xl shadow-sm border border-transparent hover:border-red-600 scale-90 opacity-40 group-hover:scale-100 group-hover:opacity-100"
                            title="Delete Activity"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}