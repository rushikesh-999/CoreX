import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";
import toast from "react-hot-toast";

export default function AIPlanner() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    // NEW: AI Workout Plan states
    const [workoutPlan, setWorkoutPlan] = useState(null);
    const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
    const [activePlanDay, setActivePlanDay] = useState(null);
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

    // Fetch workout plan on load
    useEffect(() => {
        fetchWorkoutPlan();
    }, []);

    const fetchWorkoutPlan = async () => {
        try {
            const res = await api.get("/workout-plan/latest");
            if (res.data) {
                // Determine if we have the new object structure or the old array structure
                let planArray = [];
                let nTips = [];
                let lAdvice = [];

                if (Array.isArray(res.data.plan)) {
                    // New integrated object structure from DB
                    planArray = res.data.plan;
                    nTips = res.data.nutritionTips || [];
                    lAdvice = res.data.lifestyleAdvice || [];
                } else if (Array.isArray(res.data)) {
                    // Legacy array structure fallback
                    planArray = res.data;
                }

                // Attach tips to the plan array state to pass them down easily, 
                // or we can just access them from the parent workoutPlan state.
                // Let's attach them to an overarching object.
                setWorkoutPlan({
                    _id: res.data._id,
                    plan: planArray,
                    dailyCalorieTarget: res.data.dailyCalorieTarget,
                    macros: res.data.macros || { protein: 0, carbs: 0, fats: 0 },
                    nutritionTips: nTips,
                    lifestyleAdvice: lAdvice
                });

                // Auto-select the first non-rest day, or day 1
                if (planArray.length > 0) {
                    const firstActive = planArray.find(d => !d.isRestDay);
                    setActivePlanDay(firstActive ? firstActive.day : 1);
                }
            }
        } catch (err) {
            console.log("Failed to fetch workout plan:", err);
        }
    };

    const generateAIPlan = async () => {
        setIsGeneratingPlan(true);
        try {
            const res = await api.post("/workout-plan/generate");
            // Determine structure
            let planArray = Array.isArray(res.data.plan) ? res.data.plan : (Array.isArray(res.data) ? res.data : []);

            setWorkoutPlan({
                _id: res.data._id,
                plan: planArray,
                dailyCalorieTarget: res.data.dailyCalorieTarget,
                macros: res.data.macros || { protein: 0, carbs: 0, fats: 0 },
                nutritionTips: res.data.nutritionTips || [],
                lifestyleAdvice: res.data.lifestyleAdvice || []
            });

            // Auto-select first non-rest day
            if (planArray.length > 0) {
                const firstActive = planArray.find(d => !d.isRestDay);
                setActivePlanDay(firstActive ? firstActive.day : 1);
            }
        } catch (err) {
            console.error("Failed to generate plan", err);
            toast.error("AI Generation timeout or limit reached. Loading fallback template...");

            // Render a fallback placeholder plan so the app doesn't break
            setTimeout(() => {
                setWorkoutPlan({
                    _id: "error-fallback",
                    dailyCalorieTarget: 2000,
                    macros: { protein: 150, carbs: 200, fats: 60 },
                    nutritionTips: ["Eat whole foods.", "Drink water.", "Aim for 8 hours sleep."],
                    lifestyleAdvice: ["Destress daily.", "Walk 10k steps."],
                    plan: [
                        { day: 1, focus: "Full Body Basics", completed: false, estimatedDuration: 45, intensity: "Medium", description: "A great fallback workout.", exercises: [{ name: "Pushups", sets: 3, reps: 10, notes: "Keep core tight." }] },
                        { day: 2, focus: "Active Recovery", isRestDay: true, completed: false }
                    ]
                });
                setActivePlanDay(1);
            }, 1000);

        } finally {
            setIsGeneratingPlan(false);
        }
    };

    const toggleDayCompletion = async (dayNumber, currentStatus) => {
        if (!workoutPlan || !workoutPlan._id) return;

        setIsUpdatingStatus(true);
        try {
            const res = await api.patch(`/workout-plan/${workoutPlan._id}/day/${dayNumber}/complete`, {
                completed: !currentStatus
            });

            // Update local state to reflect the change visually without refetching
            setWorkoutPlan(prev => ({
                ...prev,
                plan: prev.plan.map(d => d.day === dayNumber ? { ...d, completed: !currentStatus } : d)
            }));
        } catch (err) {
            console.error("Failed to update day status:", err);
            alert("Failed to update progress.");
        } finally {
            setIsUpdatingStatus(false);
        }
    };

    // Calculate overall weekly progress
    const totalDays = workoutPlan?.plan?.length || 7;
    const completedDays = workoutPlan?.plan?.filter(d => d.completed).length || 0;
    const progressPercentage = Math.round((completedDays / totalDays) * 100) || 0;

    return (
        <div className="flex min-h-screen bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <div className="flex-1 p-4 md:p-10 lg:ml-64 relative w-full overflow-x-hidden z-10">

                <button
                    onClick={() => setSidebarOpen(true)}
                    className="lg:hidden absolute top-4 right-4 z-[30] p-2 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 text-gray-600 dark:text-gray-300"
                    aria-label="Open menu"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18M3 6h18M3 18h18" />
                    </svg>
                </button>

                {/* Header */}
                <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-slate-800 mb-8 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="w-full md:w-1/2">
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-2">AI Planner</h1>
                        <p className="text-gray-500 dark:text-gray-400">Your personalized 7-day science-based training protocol.</p>
                    </div>
                </div>

                {/* AI Workout Plan Widget */}
                <div className="bg-gradient-to-br from-indigo-900 via-purple-900 to-fuchsia-900 rounded-3xl p-1 shadow-xl relative overflow-hidden group">
                    {/* Animated background glow */}
                    <div className="absolute -top-48 -right-48 w-96 h-96 bg-fuchsia-500 rounded-full mix-blend-screen filter blur-[120px] opacity-40 group-hover:opacity-70 transition-opacity duration-700 pointer-events-none"></div>
                    <div className="absolute -bottom-48 -left-48 w-96 h-96 bg-blue-500 rounded-full mix-blend-screen filter blur-[120px] opacity-40 group-hover:opacity-70 transition-opacity duration-700 pointer-events-none"></div>

                    <div className="bg-slate-950/40 backdrop-blur-3xl w-full h-full rounded-[28px] p-8 md:p-12 relative z-10 border border-white/10 flex flex-col min-h-[600px]">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-3xl shadow-inner border border-white/5">
                                🤖
                            </div>
                            <div>
                                <h3 className="text-white font-black text-2xl leading-tight tracking-wide">AI Routine Generator</h3>
                                <p className="text-purple-200/60 text-sm font-bold uppercase tracking-widest mt-1">Powered by Gemini</p>
                            </div>
                        </div>

                        {!workoutPlan ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-center max-w-2xl mx-auto py-12">
                                <div className="mb-8 p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm">
                                    <p className="text-purple-100/90 text-lg leading-relaxed">
                                        Generate a hyper-personalized 7-day workout schedule tailored exactly to your body metric profile and fitness goals in seconds.
                                    </p>
                                </div>
                                <button
                                    onClick={generateAIPlan}
                                    disabled={isGeneratingPlan}
                                    className="w-full max-w-md bg-white text-purple-900 py-4 px-8 rounded-2xl text-lg font-black shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:shadow-[0_0_50px_rgba(255,255,255,0.4)] transition-all disabled:opacity-70 disabled:scale-95 flex items-center justify-center gap-3"
                                >
                                    {isGeneratingPlan ? (
                                        <>
                                            <svg className="animate-spin h-6 w-6 text-purple-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Analyzing Profile & Generating...
                                        </>
                                    ) : (
                                        "✨ Generate My 7-Day Plan"
                                    )}
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col h-full flex-1">

                                {/* Header Progress & Macros Dashboard */}
                                <div className="mb-8 p-6 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md">
                                    <div className="flex flex-col xl:flex-row gap-8 justify-between">

                                        {/* Weekly Consistency Bar */}
                                        <div className="flex-1">
                                            <div className="flex justify-between items-end mb-3">
                                                <div>
                                                    <h4 className="text-white font-black text-xl">Weekly Consistency</h4>
                                                    <p className="text-purple-200/60 text-sm font-medium">Stick to the plan to see results.</p>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-3xl font-black text-fuchsia-400">{progressPercentage}%</span>
                                                </div>
                                            </div>
                                            <div className="h-4 w-full bg-black/40 rounded-full overflow-hidden border border-white/5 relative">
                                                <div
                                                    className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-500 transition-all duration-1000 ease-out relative"
                                                    style={{ width: `${progressPercentage}%` }}
                                                >
                                                    <div className="absolute top-0 right-0 bottom-0 left-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0.15)_75%,transparent_75%,transparent)] bg-[length:1rem_1rem] animate-[shimmer_1s_linear_infinite]"></div>
                                                </div>
                                            </div>
                                            <p className="text-right text-xs text-white/40 font-bold uppercase tracking-wider mt-2">{completedDays} of {totalDays} Days Completed</p>
                                        </div>

                                        {/* Calorie & Macro Target Dasbhoard (Only render if AI generated it) */}
                                        {workoutPlan.dailyCalorieTarget && (
                                            <div className="flex-1 xl:max-w-md bg-black/20 rounded-2xl p-4 border border-white/5">
                                                <div className="flex justify-between items-center mb-4">
                                                    <h5 className="text-sm font-bold uppercase tracking-wider text-white/50">Daily Nutrition Target</h5>
                                                    <span className="bg-emerald-500/20 text-emerald-400 text-xs font-black px-2 py-1 rounded tracking-wide border border-emerald-500/30">
                                                        🔥 {workoutPlan.dailyCalorieTarget} KCAL
                                                    </span>
                                                </div>

                                                {/* Macro split horizontal bars */}
                                                <div className="space-y-3">
                                                    {/* Protein */}
                                                    <div>
                                                        <div className="flex justify-between text-xs mb-1">
                                                            <span className="text-fuchsia-300 font-bold tracking-wide">Protein</span>
                                                            <span className="text-white font-black">{workoutPlan.macros?.protein || 0}g</span>
                                                        </div>
                                                        <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                                                            <div className="h-full bg-fuchsia-400 w-[30%]"></div>
                                                        </div>
                                                    </div>

                                                    {/* Carbs */}
                                                    <div>
                                                        <div className="flex justify-between text-xs mb-1">
                                                            <span className="text-blue-300 font-bold tracking-wide">Carbs</span>
                                                            <span className="text-white font-black">{workoutPlan.macros?.carbs || 0}g</span>
                                                        </div>
                                                        <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                                                            <div className="h-full bg-blue-400 w-[50%]"></div>
                                                        </div>
                                                    </div>

                                                    {/* Fats */}
                                                    <div>
                                                        <div className="flex justify-between text-xs mb-1">
                                                            <span className="text-amber-300 font-bold tracking-wide">Fats</span>
                                                            <span className="text-white font-black">{workoutPlan.macros?.fats || 0}g</span>
                                                        </div>
                                                        <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                                                            <div className="h-full bg-amber-400 w-[20%]"></div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                    </div>
                                </div>

                                {/* Day Selector Pills */}
                                <div className="flex gap-3 overflow-x-auto pb-6 custom-scrollbar hide-scroll-indicator">
                                    {workoutPlan.plan && workoutPlan.plan.map((dayPlan) => (
                                        <button
                                            key={dayPlan.day}
                                            onClick={() => setActivePlanDay(dayPlan.day)}
                                            className={`flex-shrink-0 px-5 py-3 rounded-xl text-base font-black transition-all border flex items-center gap-2 ${activePlanDay === dayPlan.day
                                                ? 'bg-white text-purple-900 border-transparent shadow-[0_0_20px_rgba(255,255,255,0.3)] transform scale-105'
                                                : dayPlan.completed
                                                    ? 'bg-emerald-500/10 text-emerald-100 border-emerald-500/30 hover:bg-emerald-500/20'
                                                    : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10 hover:text-white'}`}
                                        >
                                            Day {dayPlan.day}
                                            {dayPlan.completed && (
                                                <svg className={`w-4 h-4 ${activePlanDay === dayPlan.day ? 'text-emerald-500' : 'text-emerald-400'}`} fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                            )}
                                        </button>
                                    ))}
                                </div>

                                {/* Active Day Content */}
                                <div className="flex-1 mt-4 text-white">
                                    {workoutPlan.plan && workoutPlan.plan.map((dayPlan) => {
                                        if (dayPlan.day !== activePlanDay) return null;

                                        return (
                                            <div key={dayPlan.day} className="animate-fade-in grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">

                                                {/* Summary Column */}
                                                <div className="lg:col-span-4 flex flex-col gap-6">
                                                    {/* Day Goal Card */}
                                                    <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md flex flex-col justify-center relative overflow-hidden group">
                                                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>

                                                        {dayPlan.completed && (
                                                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-teal-400 opacity-80"></div>
                                                        )}

                                                        <div className="flex justify-between items-start mb-4 relative z-10">
                                                            <h4 className="text-3xl font-black text-white leading-tight">{dayPlan.focus}</h4>
                                                        </div>

                                                        {/* Activity Analytics Badges */}
                                                        <div className="flex flex-wrap gap-2 mb-6 relative z-10">
                                                            {dayPlan.estimatedDuration && (
                                                                <span className="flex items-center gap-1.5 bg-black/30 border border-white/5 text-white/80 text-xs font-bold px-3 py-1.5 rounded-lg">
                                                                    <span>⏱️</span> {dayPlan.estimatedDuration} mins
                                                                </span>
                                                            )}
                                                            {dayPlan.intensity && (
                                                                <span className="flex items-center gap-1.5 bg-black/30 border border-white/5 text-white/80 text-xs font-bold px-3 py-1.5 rounded-lg">
                                                                    <span>⚡</span> {dayPlan.intensity} Intensity
                                                                </span>
                                                            )}
                                                            {dayPlan.isRestDay && (
                                                                <span className="flex items-center gap-1.5 bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold px-3 py-1.5 rounded-lg">
                                                                    <span>🧘‍♂️</span> Recovery
                                                                </span>
                                                            )}
                                                        </div>

                                                        <p className="text-lg text-purple-200/80 mb-8 leading-relaxed font-medium relative z-10">{dayPlan.description}</p>

                                                        {/* Complete Button */}
                                                        <button
                                                            onClick={() => toggleDayCompletion(dayPlan.day, dayPlan.completed)}
                                                            disabled={isUpdatingStatus}
                                                            className={`mt-auto w-full py-4 rounded-2xl font-black transition-all flex items-center justify-center gap-2 border disabled:opacity-50
                                                                ${dayPlan.completed
                                                                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 hover:bg-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.15)]'
                                                                    : 'bg-white text-purple-900 border-transparent hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:scale-[1.02]'}`}
                                                        >
                                                            {isUpdatingStatus ? (
                                                                "Updating..."
                                                            ) : dayPlan.completed ? (
                                                                <>
                                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                                                    Day Completed!
                                                                </>
                                                            ) : (
                                                                "Mark Day as Complete"
                                                            )}
                                                        </button>
                                                    </div>

                                                    {/* Nutrition & Lifestyle Card (Global for the week) */}
                                                    <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-md flex-1">
                                                        <h5 className="flex items-center gap-2 text-xl font-bold text-white mb-4 pb-4 border-b border-white/10">
                                                            <span>🥗</span> Protocol Guidelines
                                                        </h5>

                                                        <div className="space-y-5">
                                                            <div>
                                                                <h6 className="text-xs font-black uppercase tracking-widest text-fuchsia-400 mb-2">Nutrition Targets</h6>
                                                                <ul className="space-y-2">
                                                                    {(workoutPlan.nutritionTips?.length > 0 ? workoutPlan.nutritionTips : [
                                                                        "Focus on a moderate caloric deficit (300-500 calories below your maintenance) to promote sustainable fat loss.",
                                                                        "Aim for 1.6-2.0g of protein per kg of bodyweight daily to preserve muscle mass.",
                                                                        "Prioritize whole, unprocessed foods such as lean meats, vegetables, and complex carbohydrates.",
                                                                        "Drink at least 3-4 liters of water daily to support metabolism."
                                                                    ]).map((tip, idx) => (
                                                                        <li key={idx} className="text-sm text-purple-100 flex items-start gap-2">
                                                                            <span className="text-fuchsia-400/50 mt-0.5">•</span>
                                                                            <span className="leading-relaxed">{tip}</span>
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>

                                                            <div>
                                                                <h6 className="text-xs font-black uppercase tracking-widest text-blue-400 mb-2">Daily Lifestyle</h6>
                                                                <ul className="space-y-2">
                                                                    {(workoutPlan.lifestyleAdvice?.length > 0 ? workoutPlan.lifestyleAdvice : [
                                                                        "Aim for 7-9 hours of quality sleep per night to optimize recovery.",
                                                                        "Incorporate stress-reducing activities like meditation or deep breathing.",
                                                                        "Be consistent with both your training and nutrition plan for long-term results."
                                                                    ]).map((advice, idx) => (
                                                                        <li key={idx} className="text-sm text-blue-100/90 flex items-start gap-2">
                                                                            <span className="text-blue-400/50 mt-0.5">•</span>
                                                                            <span className="leading-relaxed">{advice}</span>
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Exercises Column */}
                                                <div className="lg:col-span-8">
                                                    {dayPlan.isRestDay ? (
                                                        <div className="bg-white/5 border border-white/10 rounded-3xl p-12 text-center h-full flex flex-col items-center justify-center">
                                                            <span className="text-7xl mb-6 block">😴</span>
                                                            <p className="text-2xl font-black text-white mb-2">Active Recovery Day</p>
                                                            <p className="text-base text-purple-200/60 max-w-md mx-auto">Focus on stretching, hydration, light walking, and getting plenty of sleep. Growth happens outside the gym.</p>
                                                        </div>
                                                    ) : (
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            {dayPlan.exercises?.map((ex, i) => (
                                                                <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors">
                                                                    <h5 className="font-bold text-lg text-white mb-4 line-clamp-1" title={ex.name}>{ex.name}</h5>

                                                                    <div className="flex gap-3 mb-4">
                                                                        <div className="bg-black/40 rounded-xl border border-white/5 px-4 py-2 flex flex-col items-center justify-center flex-1">
                                                                            <span className="text-xs text-white/50 font-bold uppercase tracking-wider mb-1">Sets</span>
                                                                            <span className="text-2xl font-black text-fuchsia-400 leading-none">{ex.sets}</span>
                                                                        </div>
                                                                        <div className="bg-black/40 rounded-xl border border-white/5 px-4 py-2 flex flex-col items-center justify-center flex-1">
                                                                            <span className="text-xs text-white/50 font-bold uppercase tracking-wider mb-1">Reps</span>
                                                                            <span className="text-2xl font-black text-blue-400 leading-none">{ex.reps}</span>
                                                                        </div>
                                                                    </div>

                                                                    {ex.notes && (
                                                                        <div className="bg-purple-900/30 border border-purple-500/20 rounded-lg p-3">
                                                                            <p className="text-xs text-purple-200/80 font-medium leading-relaxed italic">
                                                                                <span className="font-bold text-fuchsia-400 not-italic mr-1">Tip:</span>
                                                                                {ex.notes}
                                                                            </p>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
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
