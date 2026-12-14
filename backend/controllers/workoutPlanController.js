const { GoogleGenAI } = require("@google/genai");
const User = require("../models/User");
const WorkoutPlan = require("../models/WorkoutPlan");

// Initialize Google Gen AI with the API key from environment variables
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

exports.generateWeeklyPlan = async (req, res) => {
    try {
        const userId = req.user;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const systemPrompt = `
            You are a master personal trainer and sports nutritionist.
            Generate a comprehensive 7-day protocol tailored strictly to this user:
            - Goal: ${user.goal}
            - Experience/Stats: Weight: ${user.weight}kg, Height: ${user.height}cm
            
            You must respond with ONLY A VALID JSON OBJECT containing the plan and holistic advice.
            Do NOT wrap the response in markdown code blocks. NO \`\`\`json. Just the raw JSON object.
            
            The JSON MUST adhere strictly to this schema:
            {
              "dailyCalorieTarget": 2500, // Integer
              "macros": {
                "protein": 180, // Integer in grams
                "carbs": 250, // Integer in grams
                "fats": 75 // Integer in grams
              },
              "plan": [
                {
                  "day": 1, 
                  "focus": "Push Day", 
                  "description": "Short explanation of the day's goal",
                  "isRestDay": false, 
                  "estimatedDuration": 45, // Integer (minutes)
                  "intensity": "High", // String (e.g., High, Moderate, Low, Recovery)
                  "exercises": [
                     {
                       "name": "Barbell Bench Press",
                       "sets": "3-4",
                       "reps": "8-12",
                       "notes": "Control the eccentric"
                     }
                  ]
                }
                // ... must contain exactly 7 day objects
              ],
              "nutritionTips": [
                "Aim for 1.6g of protein per kg of bodyweight daily.",
                "Prioritize complex carbohydrates before training.",
                "Stay in a slight caloric surplus to build muscle optimally."
              ],
              "lifestyleAdvice": [
                "Drink at least 3 liters of water per day.",
                "Aim for 8 hours of sleep for optimal recovery."
              ]
            }

            Rules:
            1. The "plan" array MUST have exactly 7 objects (Day 1 to Day 7).
            2. At least 1-2 days MUST be active recovery or complete rest (\`isRestDay: true\`).
            3. Provide a realistic \`dailyCalorieTarget\` and \`macros\` (protein/carbs/fats) breakdown that mathematically makes sense for their goal (${user.goal}).
            4. Provide exactly 3-5 highly specific "nutritionTips" tailored to the user's goal.
            5. Provide exactly 2-4 "lifestyleAdvice" tips for recovery and general health.
            6. Each day MUST have an \`estimatedDuration\` (integer minutes) and an \`intensity\` level.
        `;

        // The user doesn't actually need to provide a prompt, we trigger this automatically based on their profile.
        const userPrompt = "Generate my optimized 7-day workout plan based on my profile.";

        console.log("Generating 7-Day AI Workout Plan...");

        const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: userPrompt,
            config: {
                systemInstruction: systemPrompt,
                responseMimeType: "application/json"
            }
        });

        let rawText = response.text;

        // Safety cleanup just in case the model ignores instructions and includes markdown blocks
        if (rawText.startsWith('```')) {
            rawText = rawText.replace(/^```json\n/, '').replace(/^```\n/, '').replace(/\n```$/, '');
        }

        console.log("Parsing Gemini JSON Response...");

        let parsedData;
        try {
            parsedData = JSON.parse(rawText);
        } catch (parseErr) {
            console.error("Gemini provided invalid JSON:", rawText);
            return res.status(500).json({ message: "Failed to parse AI response. Please try again." });
        }

        // Validate the structure
        if (!parsedData.plan || !Array.isArray(parsedData.plan) || parsedData.plan.length !== 7) {
            return res.status(500).json({ message: "AI returned an invalid plan structure." });
        }

        // Save the generated plan to the database!
        const newPlan = new WorkoutPlan({
            user: userId,
            dailyCalorieTarget: parsedData.dailyCalorieTarget,
            macros: parsedData.macros || { protein: 0, carbs: 0, fats: 0 },
            plan: parsedData.plan,
            nutritionTips: parsedData.nutritionTips || [],
            lifestyleAdvice: parsedData.lifestyleAdvice || []
        });

        await newPlan.save();
        console.log("New 7-Day Plan Saved to DB!");

        res.status(201).json(newPlan);

    } catch (err) {
        console.error("Generate Plan Error:", err);
        res.status(500).json({ message: "Failed to generate AI workout plan" });
    }
};

exports.getLatestPlan = async (req, res) => {
    try {
        // Fetch the most recently generated plan for this user
        const plan = await WorkoutPlan.findOne({ user: req.user }).sort({ createdAt: -1 });

        if (!plan) {
            return res.status(200).json(null); // Explicitly return null if no plan exists yet
        }

        res.json(plan);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.markDayComplete = async (req, res) => {
    try {
        const { planId, day } = req.params;
        const { completed } = req.body; // boolean

        // Find the specific plan for this user
        const plan = await WorkoutPlan.findOne({ _id: planId, user: req.user });

        if (!plan) {
            return res.status(404).json({ message: "Workout plan not found" });
        }

        // Find the specific day
        const targetDay = plan.plan.find(p => p.day === parseInt(day));

        if (!targetDay) {
            return res.status(404).json({ message: "Day not found in plan" });
        }

        // Toggle or set the completed status
        targetDay.completed = completed;

        await plan.save();

        res.json({ message: "Day status updated", plan });
    } catch (err) {
        console.error("Mark Day Complete Error:", err);
        res.status(500).json({ message: "Failed to update day status" });
    }
};
