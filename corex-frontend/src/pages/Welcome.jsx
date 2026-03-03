import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export default function Welcome() {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) navigate("/dashboard");
  }, [navigate]);

  return (
    <div className="min-h-screen bg-green-50 text-gray-900 font-sans selection:bg-emerald-200">

      {/* Navbar */}
      <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>

            <span className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 tracking-tight">CoreX</span> 
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/login")}
              className="text-gray-600 hover:text-gray-900 font-medium px-4 py-2 rounded-xl transition duration-300"
            >
              Log in
            </button>
            <button
              onClick={() => navigate("/register")}
              className="bg-gray-900 text-white px-6 py-2.5 rounded-xl font-medium shadow-md shadow-gray-200 hover:bg-emerald-600 hover:shadow-emerald-200 transition-all duration-300"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Background decorations */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] opacity-20 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-300 blur-3xl rounded-full mix-blend-multiply filter"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 flex flex-col lg:flex-row items-center gap-16">

          <div className="lg:w-1/2 flex flex-col items-start text-left">
                       <span className="text-emerald-600 font-bold">Fitness tracking system by Rushikesh kadam</span>


            <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-gray-900 leading-[1.1] mb-6">
              Master your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">fitness journey</span>
            </h1>

            <p className="text-lg text-gray-600 mb-10 max-w-xl leading-relaxed">
              The all-in-one platform to track your calories, log your workouts, and get personalized insights from our advanced AI coach. Achieve your goals faster.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <button
                onClick={() => navigate("/register")}
                className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-xl shadow-emerald-200 hover:bg-emerald-700 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2 group"
              >
                Start for free
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover:translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>

          <div className="lg:w-1/2 w-full max-w-lg lg:max-w-none relative">
            <div className="relative rounded-[2.5rem] bg-gray-900 p-2 shadow-2xl shadow-gray-400/50 transform rotate-[-2deg] hover:rotate-0 transition-transform duration-700">
              <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-[2.5rem] blur-xl opacity-30 -z-10"></div>
              <img
                src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=1200&auto=format&fit=crop"
                alt="Fitness Tracker Dashboard Mockup"
                className="rounded-[2rem] border border-gray-800 object-cover w-full h-auto opacity-90"
              />

              {/* Floating UI Element */}
              <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-4 animate-bounce-subtle">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-xl">🔥</div>
                <div>
                  <p className="text-sm font-bold text-gray-800">Daily Goal Reached</p>
                  <p className="text-xs text-gray-500">2,500 cals burned</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything you need to succeed</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">CoreX perfectly balances simplicity and power, giving you the right tools at the right time.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            {/* Feature 1 */}
            <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100 hover:shadow-lg hover:border-emerald-100 transition-all duration-300">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-2xl shadow-sm mb-6 border border-gray-100">
                📊
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Smart Tracking</h3>
              <p className="text-gray-600 leading-relaxed">
                Log your daily meals, macros, and workouts with an intuitive, frictionless interface designed for speed.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100 hover:shadow-lg hover:border-emerald-100 transition-all duration-300 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500 blur-[80px] opacity-20"></div>
              <div className="w-14 h-14 bg-emerald-600 text-white rounded-2xl flex items-center justify-center text-2xl shadow-md shadow-emerald-200 mb-6 relative z-10">
                ✨
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 relative z-10">CoreX AI Coach</h3>
              <p className="text-gray-600 leading-relaxed relative z-10">
                Get instant, personalized advice from an AI that knows your goals, current macros, and progress.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100 hover:shadow-lg hover:border-emerald-100 transition-all duration-300">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-2xl shadow-sm mb-6 border border-gray-100">
                🥗
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Curated Recipes</h3>
              <p className="text-gray-600 leading-relaxed">
                Access an integrated cookbook filled with healthy, macro-friendly meals tailored to your diet.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center text-gray-500 text-sm">
          <p>© {new Date().getFullYear()} CoreX Fitness. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
}