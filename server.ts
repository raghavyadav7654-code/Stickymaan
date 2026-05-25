import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Helper to check for API key
const checkApiKey = (res: express.Response) => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
    res.status(500).json({
      error: "Gemini API key is not configured.",
      details: "Please configure your GEMINI_API_KEY in the Settings > Secrets panel of Google AI Studio to unlock the AI Blueprint and Accountability Coach features."
    });
    return false;
  }
  return true;
};

// 1. ENDPOINT: Generate Personalized 6-Month Monk Mode Blueprint
app.post("/api/blueprint/generate", async (req, res) => {
  try {
    if (!checkApiKey(res)) return;

    const { focusAreas, badHabits, vision, dailyFocusSkill } = req.body;

    if (!focusAreas || !badHabits || !vision) {
      return res.status(400).json({ error: "Focus areas, habits, and vision statement are required." });
    }

    const focusStr = Array.isArray(focusAreas) ? focusAreas.join(", ") : focusAreas;
    const habitsStr = Array.isArray(badHabits) ? badHabits.join(", ") : badHabits;

    const prompt = `
      You are the ultimate architect of extreme self-discipline and quiet personal transformation. A user has decided to commit to 6 Months of "Monk Mode" to rebuild their life quietly from scratch, cutting off all online validations, parties, and focus-destroying habits.

      Build a highly customized, hyper-detailed, realistic and motivating 6-Month Monk Mode Blueprint based on their starting profile:
      - Core Skills to Focus & Learn: ${focusStr}
      - Primary Project/Career Skill: ${dailyFocusSkill || "General Skill building"}
      - Toxic Distractions to Completely Eliminate: ${habitsStr}
      - Core Six-Month Vision (Their target output): ${vision}

      Your output must feature three precise consecutive recovery phases:
      Phase 1: "Pain & Habituation" (Months 1-2) - Waking up early, overcoming initial withdrawal, learning boredom, establishing standard rhythms.
      Phase 2: "Deep Internal Power" (Months 3-4) - Advanced study, strength build-up, working alone, building custom compounding systems.
      Phase 3: "Dangerous Results" (Months 5-6) - Creating the ultimate launch ready project, extreme focus, becoming unrecognizable, preparing to re-enter.

      Make the steps highly actionable, stark, and direct. Focus on mental grit. Do not be generic. Include a specific numeric or concrete target milestone for each phase.
    `;

    const systemInstruction = 
      "You are a stoic mentor and master of Monk Mode. You write in a sharp, elegant, authoritative, and direct tone. Avoid corporate motivational fluff; write with a focused and wise voice. Return output strictly matches the requested JSON schema.";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["focusAreas", "eliminatedDistractions", "sixMonthVision", "phases"],
          properties: {
            focusAreas: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Refined list of core learning and growth focus areas."
            },
            eliminatedDistractions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of absolute distraction triggers that are banned."
            },
            sixMonthVision: {
              type: Type.STRING,
              description: "A stoic, crisp summary of their transformed state in 6 months."
            },
            phases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["phaseNumber", "title", "focus", "description", "dailyMilestone", "actionSteps"],
                properties: {
                  phaseNumber: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  focus: { type: Type.STRING, description: "Theme focus of this phase." },
                  description: { type: Type.STRING, description: "A few blunt, stark sentences about the reality of this phase." },
                  dailyMilestone: { type: Type.STRING, description: "The daily standard expected during this phase." },
                  actionSteps: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "3 to 4 hyper-specific individual tactical action items for this phase."
                  }
                }
              }
            }
          }
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No text returned from Gemini API");
    }

    const data = JSON.parse(responseText.trim());
    // Attach current date
    data.generatedAt = new Date().toISOString();

    res.json(data);
  } catch (error: any) {
    console.error("Blueprint generation error:", error);
    res.status(500).json({ error: "Failed to generate blueprint.", details: error.message });
  }
});

// 2. ENDPOINT: Daily Reflection &Stoic Discipline Coach
app.post("/api/reflection/coach", async (req, res) => {
  try {
    if (!checkApiKey(res)) return;

    const {
      dayIndex,
      earlyWake,
      exercise,
      noDeviance,
      deepWork,
      customVowStatus, // { vowName: boolean }
      reflectionText,
      dailyFocusSkill
    } = req.body;

    // Check custom vows completion
    const customVowDetails = customVowStatus
      ? Object.entries(customVowStatus)
          .map(([k, v]) => `- ${k}: ${v ? "COMPLETED" : "FAILED"}`)
          .join("\n")
      : "None";

    const prompt = `
      Day Index: ${dayIndex + 1} of 180 (Month ${(Math.floor(dayIndex / 30) + 1)})
      Core focus skill of the user's journey: ${dailyFocusSkill || "Self refinement"}

      Standard Vow Execution:
      - Early Wake (Establish standard rhythms): ${earlyWake ? "COMPLETED" : "FAILED"}
      - Exercising (Physical strength and discipline): ${exercise ? "COMPLETED" : "FAILED"}
      - Cleanse (No social media distraction, no attention seeking, no parties): ${noDeviance ? "COMPLETED" : "FAILED"}
      - Deep Work (Minimum 1 hour studying/working silently): ${deepWork ? "COMPLETED" : "FAILED"}

      Custom Vows Execution:
      ${customVowDetails}

      User Reflection Log:
      "${reflectionText || "Left blank. No reflection written."}"

      Analyze their output today. Give them a highly focused stoic rating (0-100) and sharp feedback.
      - If they failed multiple habits, be stern but show them that failure is the test of modern character. Encourage them to wake up immediately and fight tomorrow without crying over today.
      - If they succeeded in everything, acknowledge their silence. Remind them that one good day is nothing; consistency over 180 days is what creates dangerous results.
      - Keep the tone incredibly powerful, direct, sparse, and deeply motivational. Avoid wordiness.
    `;

    const systemInstruction = 
      "You are a stoic mentor. You evaluate an individual's self-discipline. Your speech is highly authoritative, raw, direct, and non-sugarcoated. You respect real effort and hate excuses. Return output strictly in JSON.";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["rating", "feedback"],
          properties: {
            rating: {
              type: Type.INTEGER,
              description: "A stoic rating from 0 to 100 based strictly on checkmarks and reflection value. Hard standards."
            },
            feedback: {
              type: Type.STRING,
              description: "A blunt, robust, raw feedback block. Limit to 3 sentences maximum."
            }
          }
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No feedback returned from Gemini API");
    }

    const data = JSON.parse(responseText.trim());
    res.json(data);
  } catch (error: any) {
    console.error("Coach feedback error:", error);
    res.status(500).json({ error: "Failed to generate coaching feedback.", details: error.message });
  }
});


// Express dynamic bundling / static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[MONK MODE SERVER] running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
