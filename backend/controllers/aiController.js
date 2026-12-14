const { GoogleGenAI } = require("@google/genai");
const User = require("../models/User");

// Initialize Google Gen AI with the API key from environment variables
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

exports.chatWithAI = async (req, res) => {
    console.log("=== NEW AI CHAT REQUEST ===");
    console.log("Request Body:", req.body);
    console.log("User ID:", req.user);

    try {
        const { prompt } = req.body;
        const userId = req.user; // Assuming authMiddleware sets req.user to the user ID

        if (!prompt) {
            console.log("Missing prompt");
            return res.status(400).json({ message: "Prompt is required" });
        }

        // Fetch user profile data to provide context to the AI
        console.log("Fetching user...");
        const user = await User.findById(userId);

        if (!user) {
            console.log("User not found!");
            return res.status(404).json({ message: "User not found" });
        }

        console.log("User found:", user.name);

        // Construct the system instructions
        const systemPrompt = `
      You are CoreX AI, an expert, enthusiastic, and highly knowledgeable personal fitness and nutrition coach built into the CoreX app.

      Here is the information about the user you are talking to:
      - Name: ${user.name}
      - Age: ${user.age || "Unknown"}
      - Weight: ${user.weight || "Unknown"} kg
      - Height: ${user.height || "Unknown"} cm
      - Fitness Goal: ${user.goal || "Stay Fit"}
      - Daily Calorie Target: ${user.dailyCalorieIntake || "Unknown"} kcal
      - Daily Calorie Burn Target: ${user.dailyCalorieBurn || "Unknown"} kcal

      Your personality:
      - You are highly encouraging and motivational but also scientifically accurate.
      - You keep your responses VERY concise and directly answer the user's question. 
      - Do not write long paragraphs unless explicitly asked.
      - Use emojis strategically but not overwhelmingly.
      - If the user asks for recipes, workouts, or nutritional advice, explicitly incorporate their fitness goal (${user.goal}) into your reasoning.
    `;

        console.log("Calling Gemini API...");
        // Call the Gemini API
        const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: prompt,
            config: {
                systemInstruction: systemPrompt,
            }
        });

        console.log("Gemini Response OK!");
        res.status(200).json({
            message: response.text,
        });
    } catch (err) {
        console.error("Gemini API Error:", err);
        res.status(500).json({ message: "Failed to generate AI response" });
    }
};

exports.estimateCalories = async (req, res) => {
    try {
        const { foodName } = req.body;

        if (!foodName) {
            return res.status(400).json({ message: "Food name is required" });
        }

        const systemPrompt = `
            You are a nutrition database API. 
            The user will provide a food item or meal name.
            You must respond with ONLY a JSON object. No markdown formatting, no backticks, no conversational text.
            The JSON object must have exactly two keys:
            1. "calories" (an integer representing the estimated total calories for a standard portion)
            2. "funFact" (a very short, 1-sentence fun fact or nutritional tip about this food)
            
            Example response:
            {"calories": 250, "funFact": "Avocados are technically single-seeded berries!"}
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: foodName,
            config: {
                systemInstruction: systemPrompt,
                responseMimeType: "application/json"
            }
        });

        // The response text should be the raw JSON string because of our prompt and responseMimeType
        const rawText = response.text;
        console.log("Gemini Estimate Raw Response:", rawText);

        // Parse the JSON string into an object
        const result = JSON.parse(rawText);

        res.status(200).json(result);

    } catch (err) {
        console.error("Gemini Estimate Error:", err);
        res.status(500).json({ message: "Failed to estimate calories" });
    }
};

exports.generateWorkout = async (req, res) => {
    try {
        const { prompt } = req.body;

        if (!prompt) {
            return res.status(400).json({ message: "Workout prompt is required" });
        }

        const systemPrompt = `
            You are an expert personal trainer AI. 
            The user will provide a request for a workout (e.g., "15 min ab workout" or "Leg day with dumbbells").
            You must respond with ONLY a JSON array containing the exercise routine. No markdown formatting, no backticks, no conversational text.
            
            The JSON must be an ARRAY of objects. Each object must have exactly these keys:
            1. "name" (string, the name of the exercise)
            2. "sets" (integer, number of sets. keep it realistic, e.g., 3-4)
            3. "reps" (integer, number of reps. keep it realistic, e.g., 8-15)
            
            Example response:
            [
              {"name": "Dumbbell Squats", "sets": 3, "reps": 12},
              {"name": "Romanian Deadlifts", "sets": 3, "reps": 10},
              {"name": "Walking Lunges", "sets": 3, "reps": 20}
            ]
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: prompt,
            config: {
                systemInstruction: systemPrompt,
                responseMimeType: "application/json"
            }
        });

        const rawText = response.text;
        console.log("Gemini Workout Raw Response:", rawText);

        const result = JSON.parse(rawText);

        res.status(200).json(result);

    } catch (err) {
        console.error("Gemini Workout Error:", err);
        res.status(500).json({ message: "Failed to generate workout" });
    }
};

exports.generatePersona = async (req, res) => {
    try {
        const { age, goal, streak, caloriesBurned, activitiesCount } = req.body;

        let promptText = `Analyze my fitness persona. I am ${age || 'unknown'} years old. My main goal is to ${goal || 'get fit'}. `;
        promptText += `I have a current workout streak of ${streak} days. `;
        promptText += `I have logged ${activitiesCount} total activities and burned ${caloriesBurned} total calories.`;

        const systemPrompt = `
            You are a fun, motivational AI Fitness Coach. 
            The user will provide their fitness stats (streak, calories, total activities, goal).
            You must grant them a cool "Fitness Title" or "Persona" based on their effort, and write a short, punchy, motivational sentence (max 2 sentences).
            
            You must respond with ONLY a JSON object. No markdown formatting, no backticks, no conversational text.
            
            The JSON must have exactly these keys:
            1. "title" (string, e.g., "The Iron Knight", "The Relentless Rookie", "The Cardio King")
            2. "message" (string, a short motivational hype message)
            
            Example response:
            {
              "title": "The Silent Grinder",
              "message": "A 5-day streak is no joke. Keep crushing those weights quietly while everyone else makes excuses!"
            }
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: promptText,
            config: {
                systemInstruction: systemPrompt,
                responseMimeType: "application/json"
            }
        });

        const rawText = response.text;
        console.log("Gemini Persona Raw Response:", rawText);

        const result = JSON.parse(rawText);

        res.status(200).json(result);

    } catch (err) {
        console.error("Gemini Persona Error:", err);
        res.status(500).json({ message: "Failed to generate persona" });
    }
};
