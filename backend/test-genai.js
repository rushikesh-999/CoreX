require("dotenv").config();
const { GoogleGenAI } = require("@google/genai");

async function test() {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: "Say hello",
            config: {
                systemInstruction: "You are a bot",
            }
        });
        console.log("Success:", response.text);
    } catch (err) {
        console.error("Error:", err);
    }
}

test();
