import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";
import toast from "react-hot-toast";

export default function Food() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [foodName, setFoodName] = useState("");
  const [calories, setCalories] = useState("");
  const [mealType, setMealType] = useState("");
  const [entries, setEntries] = useState([]);
  const [userLimits, setUserLimits] = useState({ intake: 2000 });
  const [isEstimating, setIsEstimating] = useState(false); // AI Loading state

  const mealOptions = {
    Breakfast: { icon: "🌄", color: "bg-orange-100 text-orange-600 border-orange-200" },
    Lunch: { icon: "🕛", color: "bg-blue-100 text-blue-600 border-blue-200" },
    Dinner: { icon: "🍽️", color: "bg-indigo-100 text-indigo-600 border-indigo-200" },
    Snack: { icon: "🍪", color: "bg-pink-100 text-pink-600 border-pink-200" }
  };

  // Fetch today's food & user data on load
  useEffect(() => {
    fetchFood();
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await api.get("/user/me");
      if (res.data?.dailyCalorieIntake) {
        setUserLimits({ intake: res.data.dailyCalorieIntake });
      }
    } catch (err) {
      console.log("Failed to fetch user limits.");
    }
  };

  const fetchFood = async () => {
    try {
      const res = await api.get("/food/today");
      setEntries(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const addFood = async () => {
    if (!foodName || !calories || !mealType) return;

    try {
      await api.post("/food", {
        name: foodName,
        calories,
        mealType
      });

      setCalories("");
      setMealType("");
      setShowForm(false);
      toast.success("Food logged successfully! 🍎");

      fetchFood(); // refresh data
    } catch (err) {
      console.log(err);
      toast.error("Failed to add food.");
    }
  };

  // ⭐ NEW AI MAGIC FUNCTION
  const handleAIEstimate = async () => {
    if (!foodName.trim()) {
      alert("Please enter a food name first!");
      return;
    }

    setIsEstimating(true);
    try {
      const res = await api.post("/ai/estimate", { foodName });

      if (res.data && res.data.calories) {
        setCalories(res.data.calories.toString());
        toast.success(`AI computed: ${res.data.calories} kcal ✨`);
        // alert(`Did you know? ${res.data.funFact}`);
      }
    } catch (err) {
      console.error("AI Estimation failed", err);
      toast.error("Failed to get AI estimate. Enter manually.");
    } finally {
      setIsEstimating(false);
    }
  };

  const deleteFood = async (id) => {
    try {
      await api.delete(`/food/${id}`);
      fetchFood();
      toast.success("Food deleted. 🗑️");
    } catch (err) {
      console.log(err);
      toast.error("Failed to delete food.");
    }
  };

  const totalCalories = entries.reduce(
    (sum, item) => sum + item.calories,
    0
  );

  const grouped = {
    Breakfast: entries.filter(e => e.mealType === "Breakfast"),
    Lunch: entries.filter(e => e.mealType === "Lunch"),
    Dinner: entries.filter(e => e.mealType === "Dinner"),
    Snack: entries.filter(e => e.mealType === "Snack"),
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
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-2">Food Log</h1>
            <p className="text-gray-500 dark:text-gray-400">Track your daily intake & macros.</p>
          </div>

          <div className="w-full md:w-1/2 bg-gray-50 dark:bg-slate-800/50 rounded-2xl p-6 border border-gray-100 dark:border-slate-700">
            <div className="flex justify-between items-end mb-3">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider mb-1">Calories Consumed</p>
                <h2 className="text-3xl font-black text-emerald-600 dark:text-emerald-400 leading-none">
                  {totalCalories} <span className="text-base font-medium text-gray-400 dark:text-gray-500">/ {userLimits.intake} kcal</span>
                </h2>
              </div>
              {totalCalories > userLimits.intake && (
                <span className="text-xs font-bold text-red-500 bg-red-50 dark:bg-red-900/30 px-2 py-1 rounded-md">Over Limit</span>
              )}
            </div>

            {/* Progress Bar */}
            <div className="h-3 w-full bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${totalCalories > userLimits.intake ? 'bg-red-500' : 'bg-emerald-500'}`}
                style={{ width: `${Math.min((totalCalories / userLimits.intake) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* LEFT COLUMN: Input Forms (col-span-4 on desktop) */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-6">

            {/* Quick Add Cards */}
            <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800">
              <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-4">
                What did you eat?
              </h3>

              <div className="grid grid-cols-2 gap-3">
                {Object.keys(mealOptions).map(type => (
                  <button
                    key={type}
                    onClick={() => {
                      setMealType(type);
                      setShowForm(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`flex flex-col items-center justify-center py-5 px-2 bg-gray-50 dark:bg-slate-800/80 border-2 border-transparent rounded-2xl hover:bg-white dark:hover:bg-slate-700 hover:border-gray-200 dark:hover:border-slate-600 hover:shadow-md transition-all group ${mealType === type ? '!border-emerald-500 !bg-emerald-50/10 dark:!bg-emerald-900/20' : ''}`}
                  >
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl mb-2 transition-transform group-hover:scale-110 ${mealOptions[type].color} dark:bg-slate-800 dark:border-slate-600`}>
                      {mealOptions[type].icon}
                    </div>
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{type}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Add Food Button (Only show if form is hidden) */}
            {!showForm && (
              <button
                onClick={() => {
                  setMealType("");
                  setShowForm(true);
                }}
                className="w-full bg-gray-900 text-white py-4 rounded-2xl font-semibold shadow-lg hover:bg-black hover:-translate-y-0.5 transition-all outline-none"
              >
                + Custom Food Entry
              </button>
            )}

            {/* Inline Form with AI */}
            {showForm && (
              <div className="bg-white dark:bg-slate-900/80 backdrop-blur-3xl p-7 rounded-3xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-slate-800 animate-slide-up relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-emerald-400 via-teal-500 to-blue-500"></div>

                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
                  <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 p-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800/50">
                    {mealType ? mealOptions[mealType].icon : '📝'}
                  </span>
                  {mealType ? `Adding ${mealType}` : "New Entry"}
                </h3>

                <div className="space-y-5">
                  <div className="relative">
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">Food Name</label>
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        placeholder="e.g. Avocado Toast"
                        value={foodName}
                        onChange={(e) => setFoodName(e.target.value)}
                        className="w-full border-2 border-gray-100 dark:border-slate-700 rounded-xl pl-4 py-3.5 bg-gray-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none font-medium text-gray-700 dark:text-gray-200 placeholder:font-normal"
                      />
                    </div>

                    {/* ✨ AI MAGIC BUTTON (Moved Below) */}
                    <div className="mt-3 flex items-center gap-3">
                      <button
                        onClick={handleAIEstimate}
                        disabled={isEstimating || !foodName.trim()}
                        className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white px-4 py-2 rounded-xl hover:shadow-lg hover:shadow-fuchsia-500/30 transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed group w-fit"
                      >
                        {isEstimating ? (
                          <>
                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            Estimating...
                          </>
                        ) : (
                          <>
                            <span className="group-hover:scale-110 transition-transform block">✨</span>
                            click for estimate Calories with AI
                          </>
                        )}
                      </button>
                      {isEstimating && <p className="text-xs text-fuchsia-500 font-medium animate-pulse">Checking Database...</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">Calories</label>
                    <div className="relative">
                      <input
                        type="number"
                        placeholder="0"
                        value={calories}
                        onChange={(e) => setCalories(e.target.value)}
                        className="w-full border-2 border-gray-100 dark:border-slate-700 rounded-xl pl-4 pr-14 py-3.5 bg-gray-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none font-medium text-gray-700 dark:text-gray-200 text-lg placeholder:font-normal"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 font-semibold text-gray-400">kcal</span>
                    </div>
                  </div>
                </div>

                {!mealType && (
                  <div className="mt-5 mb-8 border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3.5 bg-gray-50 dark:bg-slate-800/50 text-sm flex items-center justify-center text-gray-500 dark:text-gray-400 font-medium">
                    Select a Meal Type above ⇧
                  </div>
                )}

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => {
                      setShowForm(false);
                      setMealType("");
                    }}
                    className="flex-1 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 font-bold py-3.5 rounded-xl hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={addFood}
                    disabled={!calories || !foodName || !mealType}
                    className="flex-[2] bg-emerald-600 text-white font-bold py-3.5 rounded-xl hover:bg-emerald-700 shadow-md shadow-emerald-200 transition-all disabled:opacity-50 disabled:shadow-none"
                  >
                    {isEstimating ? "Wait..." : "Save Entry"}
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* RIGHT COLUMN: Food Entries List (col-span-8 on desktop) */}
          <div className="lg:col-span-7 xl:col-span-8">
            {entries.length === 0 ? (
              <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl p-12 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 text-center flex flex-col items-center justify-center h-full min-h-[500px]">
                <div className="w-24 h-24 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-800 dark:to-slate-700 rounded-full flex items-center justify-center text-5xl mb-6 shadow-inner border border-gray-200 dark:border-slate-600">
                  🍽️
                </div>
                <h3 className="text-gray-900 dark:text-white text-2xl font-bold mb-3">
                  Your plate is empty!
                </h3>
                <p className="text-gray-500 max-w-sm leading-relaxed mb-8">
                  Start tracking your meals to stay on target with your fitness goals. Use the ✨ AI button to instantly estimate calories.
                </p>
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-gray-900 text-white px-8 py-3 rounded-full font-semibold hover:bg-black transition-colors"
                >
                  Log First Meal
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.keys(grouped).map(meal =>
                  grouped[meal].length > 0 && (
                    <div
                      key={meal}
                      className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl p-1 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 hover:shadow-md dark:hover:shadow-none transition-shadow duration-300"
                    >
                      {/* Premium Header Bar for the Category */}
                      <div className="flex justify-between items-center p-5 bg-gray-50/80 dark:bg-slate-800/80 rounded-t-[22px] border-b border-gray-100 dark:border-slate-700">
                        <div className="flex items-center gap-3">
                          <span className={`text-xl p-2 rounded-xl border ${mealOptions[meal].color} bg-white dark:bg-slate-800 dark:border-slate-600 shadow-sm`}>
                            {mealOptions[meal].icon}
                          </span>
                          <h3 className="font-extrabold text-gray-900 dark:text-white text-lg uppercase tracking-tight">
                            {meal}
                          </h3>
                        </div>
                        <div className="text-right">
                          <span className="text-emerald-700 font-black text-xl">
                            {grouped[meal].reduce(
                              (sum, item) => sum + item.calories,
                              0
                            )}
                          </span>
                          <span className="text-gray-400 font-semibold text-sm ml-1 px-1">kcal</span>
                        </div>
                      </div>

                      {/* Entries List */}
                      <div className="p-3 space-y-2 relative">
                        {grouped[meal].map((item, i) => (
                          <div
                            key={item._id}
                            className={`flex justify-between items-center py-4 px-4 hover:bg-gray-50 dark:hover:bg-slate-800/50 rounded-2xl transition-all group ${i !== grouped[meal].length - 1 ? 'border-b border-gray-50 dark:border-slate-800/50' : ''}`}
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                              <span className="font-semibold text-gray-800 dark:text-gray-200 text-base">{item.name}</span>
                            </div>

                            <div className="flex items-center gap-6">
                              <span className="text-gray-500 dark:text-gray-400 font-bold bg-gray-50 dark:bg-slate-800 px-3 py-1 rounded-lg border border-gray-100 dark:border-slate-700">{item.calories} kcal</span>
                              <button
                                onClick={() => deleteFood(item._id)}
                                className="text-red-400 hover:text-white bg-transparent hover:bg-red-500 transition-all p-2 rounded-xl shadow-sm border border-transparent hover:border-red-600 scale-90 opacity-40 group-hover:scale-100 group-hover:opacity-100"
                                title="Delete Entry"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                )}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
