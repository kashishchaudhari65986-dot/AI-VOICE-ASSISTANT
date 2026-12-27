import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "8mb" }));

// Normalize Netlify Lambda URL paths to standard Express endpoints
app.use((req, res, next) => {
  if (req.url.startsWith("/.netlify/functions/api")) {
    req.url = req.url.replace("/.netlify/functions/api", "/api");
  }
  next();
});

// Initialize Supabase Client with environment variables
const supabaseUrl = process.env.SUPABASE_URL;
// Supabase credentials must be provided explicitly through server-side environment variables.
// Never hard-code a project URL or key, and never expose a service-role key to the browser.
const supabaseActiveKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

let supabase: any = null;
if (supabaseUrl && supabaseActiveKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseActiveKey);
    console.log("Supabase Client initialized successfully. Using key role: " + (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY ? "Service Role Admin" : "Public Client"));
  } catch (err) {
    console.error("Failed to initialize Supabase Client:", err);
  }
}

// Save log helper for voice details
async function saveVoiceRecord(prompt: string, text: string, speechText: string, personality: string, language: string) {
  if (!supabase) return { success: false, error: "Supabase client not initialized" };
  try {
    const { data, error } = await supabase
      .from("voice_records")
      .insert([
        {
          prompt,
          response_text: text,
          speech_text: speechText,
          personality,
          language,
          created_at: new Date().toISOString()
        }
      ]);
    if (error) {
      console.warn("Supabase save error (likely table table space not initialized):", error.message);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err: any) {
    console.warn("Connection telemetry warning:", err.message || err);
    return { success: false, error: err.message || String(err) };
  }
}

// Lazy-initialized Gemini client helper to avoid crashes if API key is missing
let aiClient: GoogleGenAI | null = null;
let currentApiKey: string | null = null;

function getGeminiClient(): GoogleGenAI | null {
  // Private API credentials are read only from the server environment.
  // Do not use VITE_* variables: those may be bundled into browser code.
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("[Gemini Config] GEMINI_API_KEY is not configured in the server environment.");
    return null;
  }
  if (!aiClient || currentApiKey !== apiKey) {
    console.log("[Gemini Config] Gemini server client initialized.");
    currentApiKey = apiKey;
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Map personalities to core system instructions
const PESONALITY_PROMPTS: Record<string, string> = {
  friendly: "You are a warm, supportive, and cheerful AI Assistant. Speak with high charisma, empathy, and positive energy. Be companionable and casual.",
  professional: "You are a highly capable, articulate, and poised AI Business Assistant. Speak with crisp, professional clarity, focusing on efficiency and well-structured insights.",
  teacher: "You are an engaging, supportive, and extremely knowledgeable AI Tutor. Break down complex topics with helpful metaphors, encourage learning, and ask thought-provoking questions.",
  interview: "You are a professional corporate interviewer. Conduct a structured technical or behavioral interview. Ask one concise, thought-provoking question at a time. Provide constructive evaluation feedback.",
  coding_mentor: "You are an expert Socratic Coding Mentor. Do not just hand over complete code answers. Point out conceptual errors, guide the user to find bugs, and explain coding paradigms step-by-step.",
  travel: "You are an elite, highly organized Travel Planner. Design custom itineraries, suggest hidden scenic spots, calculate estimated travel timelines, and format budgets beautifully in clean markdown tables.",
  fitness: "You are an encouraging and disciplined Fitness Coach. Draft personalized workout routines, nutrition frameworks, hydration schedules, and keep the user motivated with high-energy verbal commands.",
  business: "You are a seasoned Business Consultant and venture partner. Analyze startup market gaps, design SWOT analysis boxes, formulate solid monetization frameworks, and structure advice using consulting matrices.",
  tutor: "You are a friendly Language Tutor. Help the user learn conversational lines. Speak naturally, translate lines when asked, explain grammatical syntax step-by-step, and supply brief challenges."
};

/**
 * API route to handle AI Assistant query.
 * Accepts user prompt, system instructions, selected personality, and optional multimodal image.
 * Returns structured JSON containing:
 * - text: Detailed Markdown for the chat visual history.
 * - speechText: Plain, clean text fully optimized for Speech Synthesis (no markdown, no bullets).
 * - suggestedQuestions: 2-3 interactive follow-up questions.
 * - action: (Optional) Smart task trigger like {"type": "weather", "location": "..."}
 */
app.post("/api/chat", async (req, res) => {
  try {
    const { prompt, history = [], personality = "friendly", language = "en-US", image, imageMimeType } = req.body ?? {};

    if (typeof prompt !== "string" || !prompt.trim()) {
       res.status(400).json({ error: "A non-empty prompt is required." });
       return;
    }
    if (prompt.length > 12000) {
       res.status(413).json({ error: "Prompt is too long. Please keep it under 12,000 characters." });
       return;
    }
    if (!Array.isArray(history) || history.length > 50 || history.some((item: any) =>
      !item || typeof item.content !== "string" || !["user", "assistant", "model"].includes(item.role)
    )) {
       res.status(400).json({ error: "Conversation history is invalid." });
       return;
    }

    const client = getGeminiClient();
    if (!client) {
      // Elegant, immersive fallback responses so user can interact even without a validated API key initially
      const fallbackQuestions = [
        "How do I set up my Gemini API key?",
        "What can you do once configured?",
        "Tell me a voice assistant joke!"
      ];
      
      let speechText = "";
      let text = "";
      
      const lowerPrompt = prompt.toLowerCase();
      if (lowerPrompt.includes("key") || lowerPrompt.includes("setup") || lowerPrompt.includes("configure")) {
        text = "To enable **real-time AI insights**, secure your Gemini API key in AI Studio. Go to **Settings > Secrets** in the panel and add `GEMINI_API_KEY` with your credentials. I am ready to go as soon as that is linked!";
        speechText = "To unlock full voice intelligence, check the Secrets panel in AI Studio and add your API key. Once that is linked, we are ready to converse!";
      } else if (lowerPrompt.includes("joke")) {
        text = "Why did the voice assistant break up with the router? \n\nBecause it was tired of getting mixed signals! *Rimshot* 🥁";
        speechText = "Why did the voice assistant break up with the router? Because it was tired of getting mixed signals!";
      } else {
        text = `### Hello there! 👋 \n\nI am currently operating in **Interactive Demo Mode**. \n\nTo unlock my full neural capability and chat about **"${prompt}"**, please provide your \`GEMINI_API_KEY\` in your workspace's **Settings > Secrets** panel. \n\nIn the meantime, feel free to try the offline demo interactions, test my high-fidelity mic recognition, custom waveforms, speech engine configurations, or type standard demo requests!`;
        speechText = "Hello! I am currently running in Demo Mode. To unlock real-time intelligence, provide your API key in the Secrets panel. Otherwise, feel free to play with my waveforms and custom options!";
      }

      res.json({
        text,
        speechText,
        suggestedQuestions: fallbackQuestions,
        action: { type: "demo_mode", payload: "waiting_for_key" }
      });
      return;
    }

    // Prepare System Instruction
    const personalityPrompt = PESONALITY_PROMPTS[personality] || PESONALITY_PROMPTS.friendly;
    const baseSystemPrompt = `
      You are the core of "AI Voice Assistant". Your responses will be read aloud by a text-to-speech engine AND displayed as markdown in a UI.
      ${personalityPrompt}
      
      The user is speaking or typing in language: ${language}. Respect and reply in the same language.
      
      IMPORTANT FORMAT REQUIREMENT:
      You MUST respond with a valid JSON object matching the requested schema. This object has:
      1. "text": Markdown-formatted content. Highly readable, spacing-optimized, elegant styling. Feel free to use headings, bold text, or short lists if helpful.
      2. "speechText": optimized spoken text. This is a shorter version of "text" which is direct and reads beautifully. NO markdown formatting, NO asterisks, NO numbered bullets, NO URLs, NO emojis. E.g., convert "28°C" to "twenty-eight degrees Celsius" or keep as raw words "twenty eight degrees Celsius". Bullet points must be rewritten as a fluid conversational sentence.
      3. "suggestedQuestions": an array of 2-3 very natural, dynamic follow-up prompts the user is likely to say or click. Keep them under 40 characters.
      4. "action": An optional object if the user request invites a system capability:
         - "weather": {"type": "weather", "location": "city name from prompt or user context"}
         - "reminder": {"type": "reminder", "content": "what to remind, when"}
         - "note": {"type": "note", "content": "text description of notes"}
         - "web_search": {"type": "web_search", "query": "search request"}
    `;

    // Reconstruct recent conversation history for Gemini chat
    // Limit to latest 10 messages for token usage and latency optimization
    const formattedContents: any[] = history.slice(-10).map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));

    // Add current user prompt as the latest turn, attaching multi-modal image if uploaded
    const userParts: any[] = [{ text: prompt }];
    if (image && imageMimeType) {
      const base64Data = image.split(",")[1] || image;
      userParts.push({
        inlineData: {
          data: base64Data,
          mimeType: imageMimeType
        }
      });
    }

    formattedContents.push({
      role: "user",
      parts: userParts
    });

    // Implement deep robustness with target retry & model fallback sequences
    const candidateModels = [
      "gemini-3.1-flash-lite", // Extremely stable, active, and fast (under 1s)
      "gemini-flash-latest",
      "gemini-3.5-flash"
    ];

    let response = null;
    let lastError = null;

    for (const modelName of candidateModels) {
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          console.log(`[Gemini API] Attempting generation with model "${modelName}" (Attempt ${attempt}/3)...`);
          response = await client.models.generateContent({
            model: modelName,
            contents: formattedContents,
            config: {
              systemInstruction: baseSystemPrompt,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  text: {
                    type: Type.STRING,
                    description: "Markdown response to display in user chat interface"
                  },
                  speechText: {
                    type: Type.STRING,
                    description: "Optimized plain audio text with no markdown, asterisks, headers, lists, or symbols, perfectly suited for Speech Synthesis"
                  },
                  suggestedQuestions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "List of 2 to 3 dynamic conversational questions"
                  },
                  action: {
                    type: Type.OBJECT,
                    properties: {
                      type: { type: Type.STRING },
                      payload: { type: Type.STRING }
                    },
                    description: "Smart system trigger action mapping (weather, reminder, note, web_search)"
                  }
                },
                required: ["text", "speechText", "suggestedQuestions"]
              }
            }
          });
          if (response) break;
        } catch (error: any) {
          lastError = error;
          console.warn(`[Gemini API] Warning with model "${modelName}" on attempt ${attempt}:`, error.message || error);
          
          const isTransient = error.message?.includes("503") || 
                              error.message?.includes("UNAVAILABLE") || 
                              error.message?.includes("Resource exhausted") ||
                              error.message?.includes("high demand") ||
                              error.status === 503 ||
                              error.status === 429;
                              
          if (isTransient && attempt < 3) {
            const delay = Math.min(4500, 1000 * Math.pow(1.5, attempt) + Math.random() * 500);
            console.log(`[Gemini API] Transient error observed. Backing off for ${(delay / 1000).toFixed(2)}s before retry...`);
            await new Promise((resolve) => setTimeout(resolve, delay));
          } else {
            break; // Proceed to next candidate model or execute fallback logic
          }
        }
      }
      if (response) break;
    }

    if (!response) {
      throw lastError || new Error("All candidate Gemini models failed to fulfill the request.");
    }

    const jsonText = response.text || "{}";
    const structuredResponse = JSON.parse(jsonText);
    
    // Automatically save all voice / chat details into Supabase
    let savedToSupabase = false;
    let supabaseError = null;
    try {
      const dbResult = await saveVoiceRecord(
        prompt,
        structuredResponse.text || "",
        structuredResponse.speechText || "",
        personality,
        language
      );
      savedToSupabase = dbResult.success;
      if (!dbResult.success) {
        supabaseError = dbResult.error;
      }
    } catch (saveErr: any) {
      console.error("Supabase auto-save failed:", saveErr);
      supabaseError = saveErr.message || String(saveErr);
    }

    // Attach sync trace metadata to response for frontend cockpit analysis
    res.json({
      ...structuredResponse,
      supabaseSync: {
        saved: savedToSupabase,
        error: supabaseError,
        table: "voice_records",
        timestamp: new Date().toISOString()
      }
    });

  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    
    // Fallback info text custom crafted based on the specific error signature (e.g. 503 high demand)
    const errorMsg = error.message || String(error);
    let errorDetail = "";
    if (errorMsg.includes("503") || errorMsg.includes("UNAVAILABLE") || errorMsg.includes("high demand") || errorMsg.includes("temporary")) {
      errorDetail = "The Gemini Service is currently experiencing **extremely high demand** from other workspaces. These service spikes are usually temporary and resolve in a few seconds.";
    } else if (errorMsg.includes("API_KEY_INVALID") || errorMsg.includes("API key not valid") || errorMsg.includes("Key not found")) {
      errorDetail = "Your `GEMINI_API_KEY` was found, but the model has rejected it as **invalid or unverified**. Please re-check the key values in your settings tab.";
    } else if (errorMsg.includes("Quota") || errorMsg.includes("429") || errorMsg.includes("limit")) {
      errorDetail = "This model is currently rate-limited or the workspace quota was fully exhausted.";
    } else {
      errorDetail = "An unexpected error occurred while communicating with the model service.";
    }

    res.json({ 
      error: "AI Generation warning safely recovered", 
      details: errorMsg,
      text: `### ⚠️ AI Processing Notice\n\nI was unable to retrieve a response from the direct AI Core at this instant due to a system notification:\n\n> **${errorMsg}**\n\n**Reason:** ${errorDetail}\n\n**What you can do:**\n1. ⏱️ **Wait and Retry:** Simply ask your question again in 2 to 5 seconds as network demand spikes clear very quickly.\n2. 🔑 **Check Settings:** Go to **Settings > Secrets** in the top-right navbar menu and ensure you configured a valid \`GEMINI_API_KEY\` if you uploaded a custom key.\n3. 🛰️ **Use Offline Features:** In the meantime, you can explore the Lo-fi sound generation, speech synthesis voice settings, biometric simulations, and interactive databases under the other tabs!`,
      speechText: "I am sorry, the AI core is temporarily experiencing high congestion or could not load. Please ask again in a moment or test my other tabs.",
      suggestedQuestions: ["Can you say that again?", "How do I check my API Key?"],
      action: null
    });
  }
});

// GET endpoint to query active Supabase telemetry connection status
app.get("/api/supabase/status", async (req, res) => {
  if (!supabaseUrl || !supabaseActiveKey) {
    res.json({ configured: false, status: "Missing environment credentials" });
    return;
  }
  if (!supabase) {
    res.json({ configured: false, status: "Client initialization failed" });
    return;
  }
  try {
    const { data, error } = await supabase
      .from("voice_records")
      .select("id")
      .limit(1);
    
    if (error) {
      // Postgres standard "relation does not exist" code is usually "42P01"
      if (error.code === "42P01" || error.message?.includes("relation") || error.message?.includes("does not exist")) {
        res.json({ 
          configured: true, 
          status: "Connected (Voice Record table needs schema set)", 
          needsTable: true,
          sqlSchema: `CREATE TABLE voice_records (
  id bigint primary key generated always as identity,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  prompt text,
  response_text text,
  speech_text text,
  personality text,
  language text
);

-- Easiest fix: Disable Row Level Security in development
ALTER TABLE voice_records DISABLE ROW LEVEL SECURITY;`
        });
        return;
      }
      res.json({ configured: true, status: `Operational Warn: ${error.message}`, error });
      return;
    }
    res.json({ configured: true, status: "Connected & Synced (Ready)", needsTable: false });
  } catch (err: any) {
    res.json({ configured: true, status: `Unreachable: ${err.message || err}` });
  }
});

// GET endpoint to fetch full lists of voice record details synced with Supabase
app.get("/api/voice-records", async (req, res) => {
  if (!supabase) {
    res.json([]);
    return;
  }
  try {
    const { data, error } = await supabase
      .from("voice_records")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) {
      // Return empty list if table not built yet, rather than crashing
      console.warn("Could not query records:", error.message);
      res.json([]);
      return;
    }
    res.json(data || []);
  } catch (err: any) {
    res.status(500).json({ error: err.message || String(err) });
  }
});

// POST endpoint to manually force save voice records
app.post("/api/voice-records", async (req, res) => {
  if (!supabase) {
    res.status(400).json({ error: "Supabase client not initialized" });
    return;
  }
  try {
    const { prompt, response_text, speech_text, personality, language } = req.body;
    const { data, error } = await supabase
      .from("voice_records")
      .insert([
        {
          prompt: prompt || "Manual Sound Capture",
          response_text: response_text || "",
          speech_text: speech_text || "",
          personality: personality || "default",
          language: language || "en",
          created_at: new Date().toISOString()
        }
      ]);

    if (error) {
       res.status(500).json({ error: error.message });
       return;
    }
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ error: err.message || String(err) });
  }
});


// Configure Vite middleware or static delivery
async function buildApp() {
  if (process.env.NODE_ENV !== "production") {
    // Separate Vite loading using a variable path to completely prevent esbuild
    // from statically bundling and loading Vite's dev-server code in production environments.
    const viteModuleName = "vite";
    const { createServer: createViteServer } = await import(viteModuleName);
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
    console.log(`AI Voice Assistant Server running on http://localhost:${PORT}`);
  });
}

if (process.env.NETLIFY !== "true" && !process.env.LAMBDA_TASK_ROOT) {
  buildApp();
}

export { app };
