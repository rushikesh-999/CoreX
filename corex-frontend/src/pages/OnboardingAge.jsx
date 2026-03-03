import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import logo from "../assets/logo.png";

export default function OnboardingAge() {
  const [age, setAge] = useState("");
  const navigate = useNavigate();

  const handleNext = async () => {
    if (!age) return alert("Please enter your age");
    await api.put("/user/age", { age });
    navigate("/onboarding/body");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 relative overflow-hidden">

      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-br from-emerald-100/50 to-teal-50/50 -skew-y-6 transform -translate-y-20 z-0"></div>
      <div className="absolute top-20 right-20 w-72 h-72 bg-emerald-200/30 rounded-full blur-3xl z-0"></div>
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-teal-200/20 rounded-full blur-3xl z-0"></div>

      <div className="w-full max-w-xl bg-white/80 backdrop-blur-3xl rounded-[2rem] p-10 md:p-14 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white relative z-10 transition-all">

        {/* Brand */}
        <div className="flex items-center gap-3 mb-10 justify-center">
          <img src={logo} alt="CoreX" className="w-12 h-12 drop-shadow-sm" />
          <span className="text-2xl font-extrabold tracking-tight text-gray-900">CoreX</span>
        </div>

        {/* Progress */}
        <div className="mb-10 text-center">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Step 1 of 3</p>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full w-1/3 transition-all duration-700 ease-out shadow-[0_0_10px_rgba(16,185,129,0.3)]"></div>
          </div>
        </div>

        {/* Question */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3 tracking-tight">
            How old are you?
          </h1>
          <p className="text-gray-500 text-sm">
            This helps us completely personalize your fitness experience to your body.
          </p>
        </div>

        {/* Input */}
        <div className="mb-10">
          <div className="relative max-w-xs mx-auto text-center">
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full text-center text-4xl font-bold text-gray-900 bg-gray-50/50 border-2 border-gray-100 rounded-2xl px-6 py-5 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all placeholder:text-gray-300 placeholder:font-medium"
              placeholder="20"
              min="10"
              max="120"
            />
            <span className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 font-semibold text-lg pointer-events-none">
              yrs
            </span>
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
