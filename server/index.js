
import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (req, res) => {
  res.json({
    status: "AI Cinema Studio Gemini API is running"
  });
});

// GENERATE SCRIPT
app.post("/api/generate-script", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Gemini API key is not configured in Render."
      });
    }

    const {
      topic, channel, language, format,
      duration, style, notes
    } = req.body;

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
Channel: ${channel || "Custom Story"}

Follow these channel-specific rules:
- Bhoot Comedy Universe: Funny Marathi horror-comedy stories.
- Rahasya Katha: Suspenseful mystery and supernatural horror.
- Bhartiy Chitra Katha: Respectful Indian mythology stories.
- Custom Story: Follow the user's topic and instructions.

Create an original video script in ${selectedLanguage}.
Topic: ${topic.trim()}
Format: ${format || "Vertical 9:16"}
Duration: ${duration || "60 seconds"}
Animation style: ${style || "Cinematic 3D Animation"}
Extra instructions: ${String(notes || "None").slice(0, 2000)}

Include:
1. Opening hook
2. Scene-by-scene narration
3. Visual descriptions
4. Camera movements
5. Sound effects and music
6. Memorable ending

For Indian mythology, respect traditional accounts.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: prompt
    });

    res.json({
      script: response.text || "No script generated."
    });

  } catch (error) {
    console.error("Script generation error:", error);
    res.status(500).json({
      error: "Script generation failed. Check Render logs."
    });
  }
});

// GENERATE SCENES
app.post("/api/generate-scenes", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Gemini API key is not configured."
      });
    }

    const { topic, channel, language, duration, style } = req.body;

    if (!topic || typeof topic !== "string") {
      return res.status(400).json({
        error: "Please enter a video topic."
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
Create a scene-by-scene video plan.
Topic: ${topic}
Channel: ${channel || "Custom Story"}
Language: ${language || "Hindi"}
Duration: ${duration || "60 seconds"}
Visual style: ${style || "Cinematic 3D Animation"}

Return 6 scenes. For each scene provide:
1. Scene number
2. Narration
3. Detailed visual image prompt
4. Camera movement
5. Sound effect

Maintain visual consistency and vertical 9:16 format.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt
    });

    res.json({
      scenes: response.text || ""
    });

  } catch (error) {
    console.error("Scene generation error:", error);
    res.status(500).json({
      error: error.message || "Scene generation failed."
    });
  }
});

// GENERATE ACTUAL IMAGE
app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        error: "Image prompt is required."
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Gemini API key is not configured."
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-image",
      contents: `Create a cinematic, hyper-realistic Indian mythology image.

Scene: ${prompt}

Style: Epic Indian mythological 3D cinematic art.
Composition: Vertical 9:16.
Lighting: Dramatic golden light, volumetric atmosphere.
Details: Traditional Indian costumes and ornaments.
Maintain realistic faces and anatomy.
No text, logos or watermarks.`,
      config: {
        responseModalities: ["IMAGE"]
      }
    });

    const parts =
      response.candidates?.[0]?.content?.parts || [];

    const imagePart = parts.find(
      part => part.inlineData?.data
    );

    if (!imagePart) {
      return res.status(500).json({
        error: "Gemini did not return an image."
      });
    }

    res.json({
      image: `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`
    });

  } catch (error) {
    console.error("Image generation error:", error);
    res.status(500).json({
      error: error.message || "Image generation failed."
    });
  }
});

// START SERVER AFTER ALL ROUTES
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`AI Cinema Studio Gemini API running on port ${PORT}`);
});
