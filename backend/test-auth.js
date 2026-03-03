async function testAI() {
    try {
        console.log("1. Registering a test user...");
        const email = "testai" + Date.now() + "@test.com";

        const regRes = await fetch("http://localhost:5000/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: "Test AI", email: email, password: "password123" })
        });
        const regData = await regRes.json();

        console.log("2. Logging in...");
        const loginRes = await fetch("http://localhost:5000/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email, password: "password123" })
        });
        const loginData = await loginRes.json();

        const token = loginData.token;
        if (!token) throw new Error("No token returned! " + JSON.stringify(loginData));

        console.log("3. Testing the AI endpoint...");
        const aiRes = await fetch("http://localhost:5000/api/ai/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({ prompt: "Hello AI!" })
        });

        const text = await aiRes.text();
        console.log("Status:", aiRes.status);
        console.log("Response Text:", text.substring(0, 500));

    } catch (err) {
        console.error("Test failed!", err);
    }
}

testAI();
