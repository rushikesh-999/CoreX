import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import GoalTimeline from "../components/GoalTimeline";
import SleepWidget from "../components/SleepWidget"; // ⭐ NEW IMPORT
import toast from "react-hot-toast";
import {
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend
} from "recharts";

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [foodEntries, setFoodEntries] = useState([]);
  const [activities, setActivities] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [weeklyIntake, setWeeklyIntake] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userRes = await api.get("/user/me");
        setUser(userRes.data);

        const foodRes = await api.get("/food/today");
        setFoodEntries(foodRes.data);

        const activityRes = await api.get("/activity/today");
        setActivities(activityRes.data);

        const weeklyRes = await api.get("/activity/weekly");
        setWeeklyData(weeklyRes.data);

        const weeklyFoodRes = await api.get("/food/weekly");
        setWeeklyIntake(weeklyFoodRes.data);

      } catch (err) {
        console.log("Dashboard error:", err);
      }
    };

    fetchData();
  }, []);

  /* ---------------- CALCULATIONS ---------------- */

  const totalCalories = foodEntries.reduce(
    (sum, item) => sum + item.calories,
    0
  );

  const totalBurned = activities.reduce(
    (sum, item) => sum + item.caloriesBurned,
    0
  );

  const totalActiveMinutes = activities.reduce(
    (sum, item) => sum + item.duration,
    0
  );

  const totalWorkouts = activities.length;

  // Evaluate Daily Goal Completion
  useEffect(() => {
    if (!user || !user.dailyCalorieBurn || !user.dailyCalorieIntake) return;

    const isBurnGoalMet = totalBurned >= user.dailyCalorieBurn && user.dailyCalorieBurn > 0;
    const isFoodGoalMet = totalCalories >= (user.dailyCalorieIntake * 0.9) && user.dailyCalorieIntake > 0;

    const todayDate = new Date().toISOString().split('T')[0];
    const burnKey = `burn_goal_${user._id}_${todayDate}`;
    const foodKey = `food_goal_${user._id}_${todayDate}`;
    const comboKey = `combo_goal_${user._id}_${todayDate}`;

    // Separate toasts for individual goals
    if (isBurnGoalMet && !localStorage.getItem(burnKey)) {
      toast.success("🔥 Activity Goal Met! You crushed your burn target today!", {
        duration: 5000,
        style: { borderRadius: "12px", background: "#ea580c", color: "#fff", fontWeight: "bold" },
      });
      localStorage.setItem(burnKey, "true");
    }

    if (isFoodGoalMet && !localStorage.getItem(foodKey)) {
      toast.success("🍎 Nutrition Goal Met! You reached your intake target!", {
        duration: 5000,
        style: { borderRadius: "12px", background: "#059669", color: "#fff", fontWeight: "bold" },
      });
      localStorage.setItem(foodKey, "true");
    }

    // Final combo toast
    if (isBurnGoalMet && isFoodGoalMet && !localStorage.getItem(comboKey)) {
      setTimeout(() => {
        toast.success("🏆 ALL Daily Goals Completed! Incredible work today!", {
          duration: 6000,
          icon: "🎉",
          style: {
            borderRadius: "16px",
            background: "linear-gradient(to right, #10b981, #059669)",
            color: "#fff",
            fontWeight: "bold",
            boxShadow: "0 10px 25px -5px rgba(16, 185, 129, 0.5)",
          },
        });
        localStorage.setItem(comboKey, "true");
      }, 1000); // 1s delay so it doesn't overlap immediately with the individual toasts
    }
  }, [totalBurned, totalCalories, user]);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse text-gray-400 text-lg">
          Loading Dashboard...
        </div>
      </div>
    );
  }

  const bmi =
    user.height && user.weight
      ? (user.weight / ((user.height / 100) ** 2)).toFixed(1)
      : 0;

  const todaySummary = {
    mealsLogged: foodEntries.length,
    totalCalories,
    activeTime: totalActiveMinutes
  };

  const chartData = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => ({
    day,
    burn: weeklyData.find(d => d.day === day)?.burn || 0,
    intake: weeklyIntake.find(d => d.day === day)?.intake || 0
  }));

  // ⭐ NEW: Calculate average deficit based on their daily goals
  // If they want to lose weight, they should be burning more than they eat.
  // We use the differences in their limits as the "expected" daily pace.
  const averageCalorieDeficit = (user.dailyCalorieBurn || 2500) - (user.dailyCalorieIntake || 2000);

  // Dummy target weight if not set yet (you might want to add targetWeight to your user model)
  const targetWeight = user.targetWeight || (user.goal === "Gain Muscles" ? user.weight + 5 : user.weight - 5);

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

        {/* Welcome & Motivational Banner */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 dark:from-emerald-800 dark:to-teal-900 rounded-3xl p-6 md:p-8 shadow-lg shadow-emerald-200 dark:shadow-none text-white flex-1 mb-10 mt-12 lg:mt-0 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border border-emerald-500/10">

          <div className="relative z-10 space-y-2">
            <p className="text-sm text-emerald-100/90 font-medium uppercase tracking-wider mb-2">Welcome back</p>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Hi there! 👋 {user.name.split(" ")[0]}
            </h2>
            <p className="text-sm text-emerald-100/90 font-medium flex items-center gap-2">
              <span className="bg-emerald-500/30 px-2.5 py-1 rounded-md">Goal: {user.goal}</span>
            </p>
          </div>

          {/* Motivational Widget */}
          <div className="relative z-10 w-full md:w-auto min-w-[300px] bg-white/10 dark:bg-black/20 backdrop-blur-xl rounded-2xl p-5 border border-white/20 dark:border-white/10 shadow-inner flex items-center gap-4 group hover:bg-white/15 transition-colors">
            {foodEntries.length === 0 && activities.length === 0 ? (
              <>
                <div className="text-4xl group-hover:scale-110 transition-transform origin-bottom">🌅</div>
                <div>
                  <h4 className="font-bold text-white text-[15px] mb-0.5">Ready to crush it today?</h4>
                  <p className="text-xs text-emerald-100/90 font-medium leading-relaxed">Log your first meal or workout <br className="hidden sm:block" />to get started!</p>
                </div>
              </>
            ) : foodEntries.length + activities.length === 1 ? (
              <>
                <div className="text-4xl group-hover:scale-110 transition-transform origin-bottom">🔥</div>
                <div>
                  <h4 className="font-bold text-white text-[15px] mb-0.5">First step taken!</h4>
                  <p className="text-xs text-emerald-100/90 font-medium leading-relaxed">Great start to the day. <br className="hidden sm:block" />Keep up the momentum!</p>
                </div>
              </>
            ) : (
              <>
                <div className="text-4xl group-hover:scale-110 transition-transform origin-bottom">🚀</div>
                <div>
                  <h4 className="font-bold text-white text-[15px] mb-0.5">You're on fire today!</h4>
                  <p className="text-xs text-emerald-100/90 font-medium leading-relaxed">You've logged {foodEntries.length + activities.length} items so far. <br className="hidden sm:block" />Incredible consistency!</p>
                </div>
              </>
            )}
          </div>

          {/* Decorative glow elements */}
          <div className="absolute -top-32 -right-32 w-80 h-80 bg-white opacity-10 rounded-full blur-[80px] mix-blend-overlay"></div>
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-teal-300 opacity-20 rounded-full blur-[80px] mix-blend-overlay"></div>
        </div>

        {/* 🌟 PREMIUM DASHBOARD INSIGHTS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

          {/* Main Calorie Donut */}
          <div className="col-span-1 lg:col-span-2 bg-white dark:bg-slate-900/50 backdrop-blur-3xl rounded-3xl p-4 lg:p-8 shrink shadow-sm border border-gray-100 dark:border-slate-800 flex flex-col items-center justify-between xl:flex-row hover:shadow-md transition-all">
            <div className="md:w-1/2 flex flex-col justify-center h-full">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Daily Goal</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">You're doing great. Keep logging your meals and workouts.</p>

              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-emerald-700 dark:text-emerald-400">Eaten</span>
                    <span className="text-gray-500 dark:text-gray-400 font-medium">{totalCalories} / {user.dailyCalorieIntake || "—"}</span>
                  </div>
                  <div className="h-2.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" style={{ width: `${Math.min((totalCalories / (user.dailyCalorieIntake || 1)) * 100, 100)}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-orange-600 dark:text-orange-400">Burned</span>
                    <span className="text-gray-500 dark:text-gray-400 font-medium">{totalBurned} / {user.dailyCalorieBurn || "—"}</span>
                  </div>
                  <div className="h-2.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-orange-400 to-orange-500 rounded-full shadow-[0_0_10px_rgba(249,115,22,0.5)]" style={{ width: `${Math.min((totalBurned / (user.dailyCalorieBurn || 1)) * 100, 100)}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full lg:w-1/2 flex justify-center mt-8 md:mt-0 relative min-h-[250px] self-center">
              {/* Custom Donut Chart using Recharts Pie */}
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  {/* Background Track (Intake limit) */}
                  <Pie
                    data={[{ value: 1 }]}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={95}
                    fill="var(--color-pie-bg)" // we will use CSS classes but set inline as fallback
                    className="fill-gray-100 dark:fill-slate-800"
                    stroke="none"
                    isAnimationActive={false}
                  />
                  {/* Actual Intake */}
                  <Pie
                    data={[
                      { value: totalCalories, fill: "url(#intakeDonut)" },
                      { value: Math.max((user.dailyCalorieIntake || 2000) - totalCalories, 0), fill: "transparent" }
                    ]}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={95}
                    stroke="none"
                    cornerRadius={40}
                    startAngle={90}
                    endAngle={-270}
                  />
                  {/* Inner Burn Track Background */}
                  <Pie
                    data={[{ value: 1 }]}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={65}
                    fill="var(--color-pie-bg-inner)"
                    className="fill-gray-100 dark:fill-slate-800"
                    stroke="none"
                    isAnimationActive={false}
                  />
                  {/* Actual Burn */}
                  <Pie
                    data={[
                      { value: totalBurned, fill: "url(#burnDonut)" },
                      { value: Math.max((user.dailyCalorieBurn || 500) - totalBurned, 0), fill: "transparent" }
                    ]}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={65}
                    stroke="none"
                    cornerRadius={40}
                    startAngle={90}
                    endAngle={-270}
                  />
                  <defs>
                    <linearGradient id="intakeDonut" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#34d399" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                    <linearGradient id="burnDonut" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#fb923c" />
                      <stop offset="100%" stopColor="#ea580c" />
                    </linearGradient>
                  </defs>
                </PieChart>
              </ResponsiveContainer>

              {/* Center Text inside Donut */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                  {Math.max((user.dailyCalorieIntake || 0) - totalCalories + totalBurned, 0)}
                </span>
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest mt-1">Leftover</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Column */}
          <div className="col-span-1 flex flex-col gap-6">
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 dark:from-emerald-800 dark:to-teal-900 rounded-3xl p-8 shadow-lg shadow-emerald-200 dark:shadow-none text-white flex-1 hover:scale-[1.02] hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 bg-white/20 dark:bg-black/20 rounded-2xl flex items-center justify-center text-2xl mb-4 backdrop-blur-sm border border-white/20">
                ⚡
              </div>
              <p className="text-emerald-100 dark:text-emerald-200 font-medium mb-1">Active Time</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-4xl font-black tracking-tight">{totalActiveMinutes}</h3>
                <span className="text-emerald-100 dark:text-emerald-200 font-medium">min</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl rounded-3xl p-8 border border-gray-100 dark:border-slate-800 flex-1 hover:shadow-lg dark:hover:shadow-none hover:border-purple-200 dark:hover:border-purple-900 hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center text-xl mb-4 border border-purple-200/50 dark:border-purple-800/50">
                🏋️
              </div>
              <p className="text-gray-500 dark:text-gray-400 font-medium mb-1">Workouts Logged</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">{totalWorkouts}</h3>
                <span className="text-gray-400 dark:text-gray-500 font-medium">sessions</span>
              </div>
            </div>
          </div>
        </div>

        {/* Summary + BMI + Timeline + Sleep */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          {/* Left Column (Body Metrics & Timeline) */}
          <div className="flex flex-col gap-6">
            <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-slate-800 hover:scale-[1.02] transition">
              <h3 className="font-semibold mb-4 text-gray-900 dark:text-white">Body Metrics</h3>

              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-4">
                <span>
                  Weight: <b className="text-gray-900 dark:text-white">{user.weight} kg</b>
                </span>
                <span>
                  Height: <b className="text-gray-900 dark:text-white">{user.height} cm</b>
                </span>
              </div>

              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">BMI</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{bmi}</span>
              </div>

              <div className="h-2 rounded-full bg-gradient-to-r from-blue-400 via-green-400 via-yellow-400 to-red-400 relative">
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow"
                  style={{ left: `${Math.min((bmi / 35) * 100, 100)}%` }}
                />
              </div>

              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>18.5</span>
                <span>25</span>
                <span>30</span>
              </div>
            </div>

            {/* ⭐ NEW: Goal Timeline Prediction Component */}

            <GoalTimeline
              currentWeight={user.weight}
              targetWeight={targetWeight}
              averageCalorieDeficit={averageCalorieDeficit}
              goalType={user.goal}
            />
          </div>

          {/* Right Column (New Sleep Widget) */}
          <div className="h-full">
            <SleepWidget />
          </div>
        </div>

        {/* PREMIUM WEEKLY AREA CHART */}
        <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 mt-6 hover:shadow-md dark:hover:shadow-none transition-all">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                Weekly Performance
              </h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Calorie balance mapping across the week</p>
            </div>
            <div className="bg-gray-50 dark:bg-slate-800/50 px-4 py-2 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 border border-gray-100 dark:border-slate-700">
              Last 7 Days
            </div>
          </div>

          {weeklyData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[340px] border-2 border-dashed border-gray-100 dark:border-slate-800 rounded-2xl">
              <span className="text-4xl opacity-30 mb-4">📉</span>
              <p className="text-gray-400 font-medium">No activity data yet</p>
              <p className="text-gray-400 text-sm mt-1">Start logging to see your trends</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={340}>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIntake" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorBurn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis
                  dataKey="day"
                  tick={{ fill: "#9ca3af", fontSize: 13, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  dy={10}
                />
                <YAxis
                  tick={{ fill: "#9ca3af", fontSize: 13, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  dx={-10}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(255, 255, 255, 0.9)",
                    backdropFilter: "blur(10px)",
                    borderRadius: "16px",
                    border: "1px solid rgba(255,255,255,0.4)",
                    boxShadow: "0 20px 40px -10px rgba(0,0,0,0.1)",
                    color: "#1f2937",
                    fontWeight: "600",
                    padding: "16px"
                  }}
                  cursor={{ stroke: "#e5e7eb", strokeWidth: 2, strokeDasharray: "4 4" }}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ paddingTop: "20px", fontWeight: 500, fontSize: "14px" }}
                />

                <Area
                  type="monotone"
                  dataKey="intake"
                  name="Calories Intake"
                  stroke="#10b981"
                  strokeWidth={4}
                  fillOpacity={1}
                  fill="url(#colorIntake)"
                  activeDot={{ r: 8, strokeWidth: 0, fill: "#10b981", style: { filter: "drop-shadow(0px 4px 6px rgba(16,185,129,0.5))" } }}
                />
                <Area
                  type="monotone"
                  dataKey="burn"
                  name="Calories Burned"
                  stroke="#f97316"
                  strokeWidth={4}
                  fillOpacity={1}
                  fill="url(#colorBurn)"
                  activeDot={{ r: 8, strokeWidth: 0, fill: "#f97316", style: { filter: "drop-shadow(0px 4px 6px rgba(249,115,22,0.5))" } }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
