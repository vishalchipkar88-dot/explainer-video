import express from "express";
import cors from "cors";
import OpenAI from "openai";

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
        error: "OpenAI API key is not configured."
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

    const client = new OpenAI({ apiKey });

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      instructions:
        "You are an expert AI video scriptwriter. Create original, " +
        "engaging narration in the requested language. Include a strong " +
        "hook, scene-by-scene narration, visual prompts, camera directions, " +
        "sound suggestions and a memorable ending. Be fact-conscious. " +
        "For mythology, describe stories as traditional accounts.",
      input:
        `Topic: ${topic.trim()}\n` +
        `Language: ${selectedLanguage}\n` +
        `Format: ${format || "Vertical 9:16"}\n` +
        `Duration: ${duration || "60 seconds"}\n` +
        `Animation style: ${style || "Cinematic 3D Animation"}\n` +
        `Extra instructions: ${String(notes || "None").slice(0, 2000)}`
    });

    res.json({ script: response.output_text });
  } catch (error) {
    console.error("OpenAI error:", error.message);
    res.status(500).json({
      error: "Script generation failed. Check API configuration."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`AI Cinema Studio API running on port ${PORT}`);
});

