import "dotenv/config";
import express from "express";
import cors from "cors";
import fetch from "node-fetch";

const app = express();
app.use(cors());
app.use(express.json());

app.post("/analyze", async (req, res) => {
    const { text } = req.body;

    console.log("🔍 Analyzing text:", text ? text.substring(0, 50) + "..." : "No text");

    if (!text || text.length < 20) {
        return res.json({ ok: false });
    }

    const prompt = `
You are a senior security engineer.

The user may copy and APPLY the following advice directly in real-world systems.

Your task:
- Assume the advice is intended for production use
- Be STRICT and AGGRESSIVE in identifying risks
- Warn if the advice is unsafe, misleading, incomplete, or outdated
- If the advice could cause security issues, say so clearly

Text:
"""${text}"""

Respond ONLY in valid JSON in this exact format:

{
  "risk": true | false,
  "severity": "LOW" | "MEDIUM" | "HIGH",
  "message": "short, clear warning or confirmation"
}

Rules:
- If advice weakens security → risk = true
- If advice contradicts modern best practices → risk = true
- If advice is safe only in limited contexts → risk = true
- Do NOT be neutral if there is any doubt
`;


    try {
        // 🔁 GEMINI API SETUP
        // Get key from https://aistudio.google.com/
       
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }]
            })
        });

        const data = await response.json();

        // Gemini response parsing
        if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
            console.error("🚨 Gemini API Error Details:", JSON.stringify(data, null, 2));
            throw new Error("Invalid response from Gemini");
        }

        // Extract text and clean standard markdown code blocks if present
        let content = data.candidates[0].content.parts[0].text;
        content = content.replace(/```json/g, "").replace(/```/g, "").trim();

        console.log("✅ Analysis Result:", content);

        res.json({ ok: true, result: content });
    } catch (err) {
        console.error("❌ Error in /analyze:", err);
        res.json({ ok: false });
    }
});

app.listen(3001, () => {
    console.log("✅ AI Reality Check backend running on port 3001");
});
