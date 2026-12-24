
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

    const { topic, channel,language, format, duration, style, notes } = req.body;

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
- Bhoot Comedy Universe: Create funny Marathi horror-comedy stories with village characters, ghost pranks, short punchy dialogues, comic timing, and a hilarious twist.
- Rahasya Katha: Create suspenseful mystery and supernatural horror stories with tension, eerie atmosphere, clues, suspenseful narration, and a shocking reveal. Avoid unnecessary comedy.
- Bhartiy Chitra Katha: Create respectful Indian mythology stories with epic cinematic scenes, traditional costumes, divine atmosphere, accurate storytelling, and emotional Hindi narration.
- Custom Story: Follow the user's topic and extra instructions.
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
      model: "gemini-3.1-flash-lite",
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
});app.post("/api/generate-scenes", async (req, res) => {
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

Make the scenes visually consistent and suitable for a vertical 9:16 video.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt
    });

    res.json({ scenes: response.text || "" });

  } catch (error) {
    console.error("Scene generation error:", error);
    res.status(500).json({
      error: error.message || "Unknown scene generation error."
    });
  }
});
app.post("/api/generate-image", async (req, res) => {
  try {
   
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
      error: "Image generation failed. Check Render logs."
    });
  }
});

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: `Create a detailed image-generation prompt for Nano Banana 3.

Style: Cinematic 3D hyper-realistic Indian mythology.
Format: Vertical 9:16.
Preserve character appearance and scene continuity.
No text, logos or watermarks.

Story scene: ${prompt}

Return only the final image prompt.`
    });

    res.json({
      imagePrompt: response.text || "No image prompt generated."
    });

  } catch (error) {
    console.error("Image prompt error:", error);
    res.status(500).json({
      error: "Image prompt generation failed."
      });
    }
});


