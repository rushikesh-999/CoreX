import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import logo from "../assets/logo.png";

export default function OnboardingBody() {
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const navigate = useNavigate();

  const handleNext = async () => {
    if (!height || !weight) {
      return alert("Please enter height and weight");
    }

    await api.put("/user/body", { height, weight });
    navigate("/onboarding/goal");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 relative overflow-hidden">

      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-br from-emerald-100/50 to-teal-50/50 -skew-y-6 transform -translate-y-20 z-0"></div>
      <div className="absolute top-20 left-20 w-72 h-72 bg-teal-200/30 rounded-full blur-3xl z-0"></div>
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-emerald-200/20 rounded-full blur-3xl z-0"></div>

      <div className="w-full max-w-xl bg-white/80 backdrop-blur-3xl rounded-[2rem] p-10 md:p-14 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white relative z-10 transition-all">

        {/* Brand */}
        <div className="flex items-center gap-3 mb-10 justify-center">
          <img src={logo} alt="CoreX" className="w-12 h-12 drop-shadow-sm" />
          <span className="text-2xl font-extrabold tracking-tight text-gray-900">CoreX</span>
        </div>

        {/* Progress */}
        <div className="mb-10 text-center">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Step 2 of 3</p>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full w-2/3 transition-all duration-700 ease-out shadow-[0_0_10px_rgba(16,185,129,0.3)]"></div>
          </div>
        </div>

        {/* Question */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3 tracking-tight">
            Tell us about your body
          </h1>
          <p className="text-gray-500 text-sm">
            We use this to calculate accurate metrics like BMI and burn rates.
          </p>
        </div>

        {/* Inputs row */}
        <div className="grid grid-cols-2 gap-6 mb-12 text-center">
          {/* Height */}
          <div className="relative">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Height</label>
            <div className="relative">
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="175"
                className="w-full text-center text-3xl font-bold text-gray-900 bg-gray-50/50 border-2 border-gray-100 rounded-2xl px-4 py-5 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all placeholder:text-gray-300"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold text-sm pointer-events-none">
                cm
              </span>
            </div>
          </div>

          {/* Weight */}
          <div className="relative">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Weight</label>
            <div className="relative">
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="70"
                className="w-full text-center text-3xl font-bold text-gray-900 bg-gray-50/50 border-2 border-gray-100 rounded-2xl px-4 py-5 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all placeholder:text-gray-300"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold text-sm pointer-events-none">
                kg
              </span>
            </div>
          </div>
        </div>

        {/* Continue button */}
        <button
          onClick={handleNext}
          className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-lg px-8 py-4 rounded-2xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-emerald-500/30 hover:-translate-y-0.5 transition-all duration-300"
        >
          Continue
          <span className="text-xl">→</span>
        </button>

      </div>
    </div>
  );
}
