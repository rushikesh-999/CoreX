import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import logo from "../assets/logo.png";

export default function OnboardingGoal() {
  const [goal, setGoal] = useState("");
  const [calorieIntake, setCalorieIntake] = useState(2000);
  const [calorieBurn, setCalorieBurn] = useState(400);

  const navigate = useNavigate();

  const handleGoalSelect = (selectedGoal) => {
    setGoal(selectedGoal);

    // Smart defaults based on goal
    if (selectedGoal === "Lose Weight") {
      setCalorieIntake(1800);
      setCalorieBurn(500);
    }

    if (selectedGoal === "Stay Fit") {
      setCalorieIntake(2200);
      setCalorieBurn(400);
    }

    if (selectedGoal === "Gain Muscle") {
      setCalorieIntake(2800);
      setCalorieBurn(300);
    }
  };

  const handleSubmit = async () => {
    if (!goal) return alert("Please select a goal");

    await api.put("/user/goal", {
      goal,
      dailyCalorieIntake: calorieIntake,
      dailyCalorieBurn: calorieBurn
    });

    navigate("/dashboard");
  };

  const goalClass = (value) =>
    `relative flex items-center justify-between p-5 border-2 rounded-2xl cursor-pointer transition-all duration-300 group ${goal === value
      ? "border-emerald-500 bg-emerald-50/50 shadow-[0_0_15px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500"
      : "border-gray-100 bg-white hover:border-gray-300 hover:shadow-md"
    }`;

  const getEmoji = (val) => {
    if (val === "Lose Weight") return "📉";
    if (val === "Stay Fit") return "🧘";
    if (val === "Gain Muscle") return "💪";
    return "🎯";
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 relative overflow-hidden py-12">

      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-br from-emerald-100/50 to-teal-50/50 -skew-y-6 transform -translate-y-20 z-0"></div>
      <div className="absolute top-1/4 right-10 w-72 h-72 bg-emerald-200/30 rounded-full blur-3xl z-0"></div>
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-teal-200/20 rounded-full blur-3xl z-0"></div>

      <div className="w-full max-w-2xl bg-white/80 backdrop-blur-3xl rounded-[2rem] p-10 md:p-14 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white relative z-10 transition-all my-8">

        {/* Brand */}
        <div className="flex items-center gap-3 mb-10 justify-center">
          <img src={logo} alt="CoreX" className="w-12 h-12 drop-shadow-sm" />
          <span className="text-2xl font-extrabold tracking-tight text-gray-900">CoreX</span>
        </div>

        {/* Progress */}
        <div className="mb-10 text-center">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Final Step (3 of 3)</p>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full w-full transition-all duration-700 ease-out shadow-[0_0_10px_rgba(16,185,129,0.3)]"></div>
          </div>
        </div>

        {/* Heading */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3 tracking-tight">
            What’s your ultimate goal?
          </h1>
          <p className="text-gray-500 text-sm">
            We’ll build custom targets around what you want to achieve.
          </p>
        </div>

        {/* Goals Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {["Lose Weight", "Stay Fit", "Gain Muscle"].map((preset) => (
            <div
              key={preset}
              onClick={() => handleGoalSelect(preset)}
              className={goalClass(preset)}
            >
              <div className="flex flex-col items-center justify-center w-full gap-2">
                <span className="text-3xl mb-1 group-hover:scale-110 transition-transform duration-300">{getEmoji(preset)}</span>
                <span className={`font-bold ${goal === preset ? "text-emerald-800" : "text-gray-700"} text-center`}>
                  {preset}
                </span>
              </div>

              {/* Selected indicator */}
              {goal === preset && (
                <div className="absolute top-3 right-3 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center shadow-sm">
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Sliders for ALL goals */}
        <div className={`transition-all duration-500 overflow-hidden ${goal ? 'opacity-100 max-h-96' : 'opacity-0 max-h-0'}`}>
          <div className="bg-gray-50/50 border border-gray-100 rounded-3xl p-8 mb-10 space-y-8">

            {/* Intake */}
            <div>
              <div className="flex justify-between items-end mb-4">
                <div>
                  <span className="block text-sm font-bold text-gray-800">Daily Calorie Intake</span>
                  <span className="text-xs text-gray-400 font-medium">Food budget</span>
                </div>
                <div className="bg-white px-3 py-1 rounded-lg border border-gray-200 shadow-sm">
                  <span className="text-xl font-black text-emerald-600">{calorieIntake}</span>
                  <span className="text-xs font-semibold text-gray-400 ml-1">kcal</span>
                </div>
              </div>
              <input
                type="range"
                min="1200"
                max="3500"
                step="50"
                value={calorieIntake}
                onChange={(e) => setCalorieIntake(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-600 transition-all"
              />
              <div className="flex justify-between text-xs font-semibold text-gray-300 mt-2">
                <span>1200</span>
                <span>3500</span>
              </div>
            </div>

            {/* Burn */}
            <div>
              <div className="flex justify-between items-end mb-4">
                <div>
                  <span className="block text-sm font-bold text-gray-800">Daily Calorie Burn</span>
                  <span className="text-xs text-gray-400 font-medium">Activity target</span>
                </div>
                <div className="bg-white px-3 py-1 rounded-lg border border-gray-200 shadow-sm">
                  <span className="text-xl font-black text-orange-500">{calorieBurn}</span>
                  <span className="text-xs font-semibold text-gray-400 ml-1">kcal</span>
                </div>
              </div>
              <input
                type="range"
                min="100"
                max="1000"
                step="50"
                value={calorieBurn}
                onChange={(e) => setCalorieBurn(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500 hover:accent-orange-600 transition-all"
              />
              <div className="flex justify-between text-xs font-semibold text-gray-300 mt-2">
                <span>100</span>
                <span>1000</span>
              </div>
            </div>
          </div>
        </div>

        {/* Continue */}
        <button
          onClick={handleSubmit}
          className={`w-full text-white font-bold text-lg px-8 py-4 rounded-2xl flex items-center justify-center gap-2 transition-all duration-300 ${goal
              ? "bg-gradient-to-r from-emerald-500 to-teal-600 hover:shadow-lg hover:shadow-emerald-500/30 hover:-translate-y-0.5"
              : "bg-gray-300 cursor-not-allowed opacity-70"
            }`}
          disabled={!goal}
        >
          Finish Setup
          <span className="text-xl">🏃‍♂️</span>
        </button>

      </div>
    </div>
  );
}
