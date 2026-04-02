import React, { useState } from 'react';
import api from '../services/api';

const WorkoutBuilder = ({ onSaveRoutine, onCancel }) => {
    const [routineName, setRoutineName] = useState("");
    const [exercises, setExercises] = useState([
        { name: "", sets: 3, reps: 10 }
    ]);
    const [aiPrompt, setAiPrompt] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);

    const handleExerciseChange = (index, field, value) => {
        const newExercises = [...exercises];
        newExercises[index][field] = value;
        setExercises(newExercises);
    };

    const addExercise = () => {
        setExercises([...exercises, { name: "", sets: 3, reps: 10 }]);
    };

    const removeExercise = (index) => {
        const newExercises = exercises.filter((_, i) => i !== index);
        setExercises(newExercises);
    };

    const handleAIGenerate = async () => {
        if (!aiPrompt.trim()) {
            alert("Tell the AI what kind of workout you want!");
            return;
        }

        setIsGenerating(true);
        try {
            const res = await api.post("/ai/workout", { prompt: aiPrompt });
            if (res.data && Array.isArray(res.data)) {
                setExercises(res.data);
                // Auto-fill a name if it's empty
                if (!routineName) {
                    setRoutineName("AI Custom Routine");
                }
            }
        } catch (err) {
            console.error("AI Generation failed", err);
            alert("Failed to generate workout. Try again later.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSave = () => {
        if (!routineName.trim()) {
            alert("Please enter a routine name!");
            return;
        }

        const validExercises = exercises.filter(ex => ex.name.trim() !== "");

        if (validExercises.length === 0) {
            alert("Please add at least one exercise!");
            return;
        }

        const newRoutine = {
            name: routineName,
            exercises: validExercises
        };

        if (onSaveRoutine) {
            onSaveRoutine(newRoutine);
        } else {
            console.log("Saving Routine to Backend:", newRoutine);
            alert(`Routine "${newRoutine.name}" saved! Check console.`);
        }
    };

    return (
        <div className="bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/50 border border-gray-100 mt-6 relative overflow-hidden">
            {/* Decorative top border */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500"></div>

            <div className="flex justify-between items-center mb-8">
                <div>
                    <h3 className="text-2xl font-bold text-gray-900 tracking-tight">Custom Routine</h3>
                    <p className="text-gray-500 text-sm mt-1">Build it manually or let AI do the work.</p>
                </div>
                {onCancel && (
                    <button onClick={onCancel} className="bg-gray-100 text-gray-500 hover:text-gray-800 hover:bg-gray-200 h-10 w-10 rounded-full flex items-center justify-center transition-colors">
                        ✕
                    </button>
                )}
            </div>

            {/* AI MAGIC BOX */}
            <div className="bg-gradient-to-br from-purple-50 to-fuchsia-50 p-6 rounded-2xl border border-purple-100 mb-8 relative">
                <div className="absolute top-3 right-4 text-4xl opacity-20 pointer-events-none">✨</div>
                <h4 className="text-purple-800 font-bold mb-3 flex items-center gap-2">
                    <span className="bg-purple-200 text-purple-700 p-1 rounded-md text-xs">AI</span>
                    Auto-Generate Workout
                </h4>
                <div className="flex flex-col xl:flex-row gap-3">
                    <input
                        type="text"
                        placeholder="e.g. 15 min ab workout..."
                        className="flex-1 p-3 border border-purple-200 bg-white rounded-xl focus:outline-none focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 transition-all font-medium text-gray-700 placeholder:font-normal text-sm"
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAIGenerate()}
                    />
                    <button
                        onClick={handleAIGenerate}
                        disabled={isGenerating || !aiPrompt.trim()}
                        className="bg-gradient-to-br from-purple-600 to-fuchsia-600 text-white font-bold px-4 py-3 rounded-xl hover:shadow-lg hover:shadow-fuchsia-500/30 transition-all disabled:opacity-50 disabled:grayscale w-full xl:w-auto flex items-center justify-center gap-2 text-sm"
                    >
                        {isGenerating ? "Thinking..." : "Generate ✨"}
                    </button>
                </div>
            </div>

            <div className="mb-6">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">
                    Routine Name
                </label>
                <input
                    type="text"
                    placeholder="e.g., Upper Body Strength"
                    className="w-full p-4 border-2 border-gray-100 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-bold text-gray-800 text-lg"
                    value={routineName}
                    onChange={(e) => setRoutineName(e.target.value)}
                />
            </div>

            <div className="space-y-4">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">
                    Exercises
                </label>

                {exercises.map((ex, index) => (
                    <div key={index} className="flex flex-col xl:flex-row gap-4 items-start xl:items-center bg-gray-50/80 p-4 rounded-2xl border border-gray-100 group relative">

                        <div className="flex items-center gap-3 w-full xl:w-auto flex-1">
                            <span className="text-gray-400 font-black text-lg shrink-0 w-8 text-center bg-gray-200/50 rounded-lg py-1">
                                {index + 1}
                            </span>

                            <input
                                type="text"
                                placeholder="Exercise (e.g., Bench Press)"
                                className="w-full p-3 border-2 border-gray-100 bg-white rounded-xl focus:outline-none focus:border-emerald-500 font-semibold text-gray-700 text-sm"
                                value={ex.name}
                                onChange={(e) => handleExerciseChange(index, "name", e.target.value)}
                            />
                        </div>

                        <div className="flex gap-3 w-full xl:w-auto p-1 bg-white rounded-xl border-2 border-gray-100 items-center justify-between px-4 py-2">
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] text-gray-400 font-bold uppercase">Sets</span>
                                <input
                                    type="number"
                                    min="1"
                                    className="w-12 text-center p-1 bg-transparent focus:outline-none font-bold text-lg text-emerald-600"
                                    value={ex.sets}
                                    onChange={(e) => handleExerciseChange(index, "sets", Number(e.target.value))}
                                />
                            </div>
                            <div className="text-gray-300 font-light text-xl">×</div>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] text-gray-400 font-bold uppercase">Reps</span>
                                <input
                                    type="number"
                                    min="1"
                                    className="w-12 text-center p-1 bg-transparent focus:outline-none font-bold text-lg text-emerald-600"
                                    value={ex.reps}
                                    onChange={(e) => handleExerciseChange(index, "reps", Number(e.target.value))}
                                />
                            </div>
                            <button
                                onClick={() => removeExercise(index)}
                                className="text-red-300 hover:text-white hover:bg-red-500 p-2 rounded-xl transition-all shadow-sm border border-gray-100 bg-white xl:ml-2"
                                title="Remove exercise"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center mt-8 pt-8 border-t border-gray-100">
                <button
                    onClick={addExercise}
                    className="text-emerald-600 font-bold bg-emerald-50 hover:bg-emerald-100 px-6 py-3 rounded-xl transition-colors w-full sm:w-auto mb-4 sm:mb-0"
                >
                    + Add Another Movement
                </button>

                <div className="flex gap-3 w-full sm:w-auto">
                    {onCancel && (
                        <button
                            onClick={onCancel}
                            className="px-8 py-4 rounded-xl bg-gray-100 text-gray-600 font-bold hover:bg-gray-200 transition-colors w-full sm:w-auto"
                        >
                            Cancel
                        </button>
                    )}
                    <button
                        onClick={handleSave}
                        className="px-8 py-4 rounded-xl bg-gray-900 text-white font-bold hover:bg-black shadow-lg shadow-gray-200 transition-all w-full sm:w-auto tracking-wide"
                    >
                        Save Routine
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WorkoutBuilder;
