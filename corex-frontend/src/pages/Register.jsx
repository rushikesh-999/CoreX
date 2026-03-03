import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";
import logo from "../assets/logo.png"

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await api.post("/auth/register", {
        name,
        email,
        password
      });

      // Immediately log the user in
      const user = await login({ email, password });

      // Route them to onboarding flow
      if (user.onboardingStep === 0) navigate("/onboarding/age");
      else if (user.onboardingStep === 1) navigate("/onboarding/body");
      else if (user.onboardingStep === 2) navigate("/onboarding/goal");
      else navigate("/dashboard");

    } catch (err) {
      alert("Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 relative overflow-hidden font-sans">

      {/* Dynamic Background Orbs (Light Mode) */}
      <div className="absolute top-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-emerald-300/40 blur-[120px] mix-blend-multiply animate-blob"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-purple-300/40 blur-[120px] mix-blend-multiply animate-blob animation-delay-2000"></div>
      <div className="absolute top-[30%] left-[20%] w-[30vw] h-[30vw] rounded-full bg-blue-300/40 blur-[100px] mix-blend-multiply animate-blob animation-delay-4000"></div>

      <div className="w-full max-w-md relative z-10 animate-fade-in-up mt-8 mb-8">
        {/* Glassmorphic Card (Light Theme) */}
        <div className="bg-white/60 backdrop-blur-2xl border border-white/60 p-10 rounded-[2rem] shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] relative overflow-hidden group">

          {/* Subtle inner top highlight */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent"></div>

          {/* Branding */}
          <div className="flex flex-col items-center mb-10">
            <div className="w-20 h-20 bg-white/50 rounded-2xl p-4 mb-4 border border-white/80 shadow-sm flex items-center justify-center transform group-hover:scale-105 transition-transform duration-500">
              <img src={logo} alt="CoreX Logo" className="w-full h-full object-contain filter drop-shadow-sm" />
            </div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-2 text-center">
              Join CoreX
            </h1>
            <p className="text-emerald-600 text-sm font-bold tracking-widest uppercase text-center">
              Start your transformation
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-6">
            <div className="space-y-5">

              {/* Full Name Input */}
              <div className="relative">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Full Name</label>
                <div className="relative flex items-center">
                  <span className="absolute left-4 text-slate-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                  </span>
                  <input
                    type="text"
                    required
                    className="w-full bg-white/70 border border-white/80 rounded-xl py-3.5 pl-12 pr-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-medium shadow-sm hover:bg-white/90"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>

              {/* Email Input */}
              <div className="relative">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Email Address</label>
                <div className="relative flex items-center">
                  <span className="absolute left-4 text-slate-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                  </span>
                  <input
                    type="email"
                    required
                    className="w-full bg-white/70 border border-white/80 rounded-xl py-3.5 pl-12 pr-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-medium shadow-sm hover:bg-white/90"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="relative">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Password</label>
                <div className="relative flex items-center">
                  <span className="absolute left-4 text-slate-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                  </span>
                  <input
                    type="password"
                    required
                    className="w-full bg-white/70 border border-white/80 rounded-xl py-3.5 pl-12 pr-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-medium shadow-sm hover:bg-white/90"
                    placeholder="Create a strong password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Register Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full relative group mt-8 overflow-hidden rounded-xl p-[1px] shadow-md hover:shadow-lg transition-shadow duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl"></div>
              <div className="relative border border-transparent px-4 py-4 rounded-xl flex items-center justify-center transition-all duration-300 hover:bg-white/20">
                <span className="text-white font-bold tracking-wide flex items-center gap-2">
                  {isLoading ? (
                    'Creating Account...'
                  ) : (
                    <>
                      Create Account
                      <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                    </>
                  )}
                </span>
              </div>
            </button>
          </form>

          {/* Footer */}
          <div className="mt-8 text-center border-t border-slate-200/60 pt-6">
            <p className="text-slate-500 text-sm font-medium">
              Already have an account?{" "}
              <Link to="/login" className="text-emerald-600 font-bold hover:text-emerald-500 transition-colors">
                Log in here
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
