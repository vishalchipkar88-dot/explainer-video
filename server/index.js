
const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (req, res) => {
  res.json({ status: "AI Cinema Studio API is running" });
});

app.post("/api/generate-script", async (req, res) => {
  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "OpenAI API key is not configured on the server."
      });
    }

    const { topic, language, format, duration, style, notes } = req.body;

    if (!topic || typeof topic !== "string" || topic.trim().length > 500) {
      return res.status(400).json({
        error: "Please provide a topic of up to 500 characters."
      });
    }

    const allowedLanguages = ["Hindi", "Marathi", "English"];
    const safeLanguage = allowedLanguages.includes(language)
      ? language
      : "Hindi";

    const client = new OpenAI({ apiKey });

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      instructions:
        "You are an expert video scriptwriter for AI Cinema Studio. " +
        "Write original, engaging, fact-conscious video narration. " +
        "Use the requested language naturally. Include a strong hook, " +
        "scene-by-scene narration, visual prompts, camera directions, " +
        "sound suggestions and a memorable ending. Do not invent facts. " +
        "For mythology, distinguish traditional stories from verified history.",
      input:
        "Create a complete video script.\n" +
        "Topic: " + topic.trim() + "\n" +
        "Language: " + safeLanguage + "\n" +
        "Format: " + String(format || "Vertical 9:16") + "\n" +
        "Duration: " + String(duration || "60 seconds") + "\n" +
        "Animation style: " + String(style || "Cinematic 3D Animation") + "\n" +
        "Extra instructions: " + String(notes || "None").slice(0, 2000)
    });

    res.json({ script: response.output_text });
  } catch (error) {
    console.error("Script generation error:", error.message);
    res.status(500).json({
      error: "Script generation failed. Please check the server configuration."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("AI Cinema Studio API running on port " + PORT);
});

