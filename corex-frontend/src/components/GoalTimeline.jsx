import React from 'react';

const GoalTimeline = ({ currentWeight, targetWeight, averageCalorieDeficit, goalType }) => {
  // If no data or they are trying to maintain weight, just return a simple message
  if (!currentWeight || !targetWeight || currentWeight === targetWeight) {
    return null;
  }

  // Calculate the difference in weight (absolute value because it works for gaining or losing)
  const weightDifference = Math.abs(currentWeight - targetWeight);

  // 7700 kcal per kg of body weight
  const totalCaloriesRequired = weightDifference * 7700;

  let daysRequired = 0;
  let predictionMessage = "";
  let isPositiveScenario = false;

  // Let's protect against cases where they aren't eating in the right direction
  if (goalType === "Lose Weight" && averageCalorieDeficit <= 0) {
    predictionMessage = "You need a calorie deficit to project weight loss.";
  } else if (goalType === "Gain Muscles" && averageCalorieDeficit >= 0) {
    predictionMessage = "You need a calorie surplus to project weight gain.";
  } else {
    // Calculate days based on the daily difference (Deficit for losing, Surplus for gaining)
    // We use Math.abs because deficit might be negative, we just want the magnitude.
    daysRequired = Math.ceil(totalCaloriesRequired / Math.abs(averageCalorieDeficit));
    isPositiveScenario = true;
  }

  // Calculate the projected date
  const projectedDate = new Date();
  projectedDate.setDate(projectedDate.getDate() + daysRequired);

  const formattedDate = projectedDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-slate-800 hover:scale-[1.02] transition">
      <h3 className="text-white-800 font-semibold mb-3">Goal Prediction</h3>

      {isPositiveScenario ? (
        <>
          <p className="text-gray-500 text-sm mb-2">
            Based on your current average of <span className="font-bold">{Math.abs(averageCalorieDeficit)} kcal/day
              {goalType === "Lose Weight" ? " deficit" : " surplus"}</span>, you are projected to hit your target of <span className="font-bold">{targetWeight} kg</span> on:
          </p>
          <div className="bg-emerald-50 text-emerald-700 py-3 px-4 rounded-lg flex items-center gap-3">
            <span className="text-xl">📅</span>
            <span className="font-bold text-lg">{formattedDate}</span>
          </div>
          <p className="text-xs text-gray-400 mt-3 italic">
            *This is an estimate based on your recent food logging.
          </p>
        </>
      ) : (
        <p className="text-gray-500 text-sm">{predictionMessage}</p>
      )}
    </div>
  );
};

export default GoalTimeline;
