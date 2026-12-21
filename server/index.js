
import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (req, res) => {
  res.json({ status: "AI Cinema Studio Gemini API is running" });
});

app.post("/api/generate-script", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Gemini API key is not configured in Render."
      });
    }

    const { topic, language, format, duration, style, notes } = req.body;

    if (!topic || typeof topic !== "string" || topic.trim().length > 500) {
      return res.status(400).json({
        error: "Enter a topic of up to 500 characters."
      });
    }

    const languages = ["Hindi", "Marathi", "English"];
    const selectedLanguage = languages.includes(language)
      ? language
      : "Hindi";

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
You are an expert AI video scriptwriter.

Create an original, engaging video script in ${selectedLanguage}.

Topic: ${topic.trim()}
Format: ${format || "Vertical 9:16"}
Duration: ${duration || "60 seconds"}
Animation style: ${style || "Cinematic 3D Animation"}
Extra instructions: ${String(notes || "None").slice(0, 2000)}

Include:
1. A powerful opening hook.
2. Scene-by-scene narration.
3. Visual descriptions for every scene.
4. Camera movement suggestions.
5. Sound effects and background music suggestions.
6. A memorable ending.

For Indian mythology, respect traditional accounts.
Make the script suitable for an animated video.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt
    });

    res.json({ script: response.text || "No script generated." });

  } catch (error) {
    console.error("Gemini API error:", error);
    res.status(500).json({
      error: "Script generation failed. Check Gemini API configuration."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`AI Cinema Studio Gemini API running on port ${PORT}`);
});
