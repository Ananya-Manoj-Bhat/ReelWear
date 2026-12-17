
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config({ path: "server/.env" });

const app = express();

app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
  res.send("ReelWear Gemini backend is working!");
});

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.post("/api/shopping-list", async (req, res) => {
  try {
    const { character, movie, style, description } = req.body;

    const prompt = `
      You are a fashion stylist.

      Analyze this movie character's outfit and suggest
      clothing items and accessories to recreate a similar look.

      Character: ${character}
      Movie: ${movie}
      Style: ${style}
      Outfit description: ${description}

      Return a JSON array containing 5 to 7 suggestions.
      Each item must have:
      - name
      - category
      - description

      Return only valid JSON.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const rawText = response.text.trim();


const cleanedText = rawText
  .replace(/^```json\s*/i, "")
  .replace(/^```\s*/, "")
  .replace(/\s*```$/, "");

const suggestions = JSON.parse(cleanedText);

    res.json({ suggestions });
  } catch (error) {
    console.error("Gemini error:", error);
    res.status(500).json({
      error: "Unable to generate shopping list.",
    });
  }
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Gemini backend running on port ${PORT}`);
});