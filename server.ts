import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Do not expose Express fingerprinting headers.
app.disable("x-powered-by");

// Basic browser-facing security headers. HTTPS is expected at the hosting edge.
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Permissions-Policy", "camera=(), geolocation=(), payment=()");
  next();
});

// Bound JSON payloads before route-level validation.
app.use(express.json({ limit: "6mb" }));

// Per-instance IP rate limit. On serverless platforms this is best-effort;
// use an edge/WAF or shared store for limits that persist across instances.
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT = 20;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
app.use((req, res, next) => {
  // Netlify enforces the shared edge limit in netlify/functions/api.ts.
  // Keep this in-memory limiter only as a local/non-Netlify development fallback.
  if (process.env.NETLIFY === "true") return next();
  const normalizedPath = req.path.replace("/.netlify/functions/api", "/api");
  if (req.method !== "POST" || normalizedPath !== "/api/chat") return next();
  const now = Date.now();
  // Netlify supplies this platform-controlled client IP header; otherwise use Express IP.
  const netlifyIp = req.headers["x-nf-client-connection-ip"];
  const key = (typeof netlifyIp === "string" && netlifyIp.trim()) || req.ip || req.socket.remoteAddress || "unknown";
  let bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + RATE_WINDOW_MS };
    rateBuckets.set(key, bucket);
  }
  bucket.count += 1;

  // Keep memory bounded and remove expired entries opportunistically.
  if (rateBuckets.size > 5000) {
    for (const [ip, entry] of rateBuckets) {
      if (entry.resetAt <= now) rateBuckets.delete(ip);
    }
  }

  res.setHeader("RateLimit-Limit", String(RATE_LIMIT));
  res.setHeader("RateLimit-Remaining", String(Math.max(0, RATE_LIMIT - bucket.count)));
  res.setHeader("RateLimit-Reset", String(Math.ceil(bucket.resetAt / 1000)));
  if (bucket.count > RATE_LIMIT) {
    res.setHeader("Retry-After", String(Math.ceil((bucket.resetAt - now) / 1000)));
    res.status(429).json({ error: "Too many requests. Please try again later." });
    return;
  }
  next();
});

// Normalize Netlify Lambda URL paths to standard Express endpoints
app.use((req, res, next) => {
  if (req.url.startsWith("/.netlify/functions/api")) {
    req.url = req.url.replace("/.netlify/functions/api", "/api");
  }
  next();
});

// Safe deployment diagnostic: reports configuration presence only, never secret values.
app.get("/api/health", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({
    status: "ok",
    provider: "Gemini",
    apiKeyConfigured: Boolean(process.env.GEMINI_API_KEY?.trim())
  });
});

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
        // Enforce timeout at the SDK transport layer so stalled requests are aborted.
        timeout: 11_000,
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
      !item || typeof item.content !== "string" || item.content.length > 12000 ||
      !["user", "assistant", "model"].includes(item.role)
    ) || history.reduce((total: number, item: any) => total + (typeof item?.content === "string" ? item.content.length : 0), 0) > 50000) {
       res.status(400).json({ error: "Conversation history is invalid or too large." });
       return;
    }

    if (typeof personality !== "string" || personality.length > 40 ||
        typeof language !== "string" || language.length > 20) {
      res.status(400).json({ error: "Assistant settings are invalid." });
      return;
    }

    const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];
    if (image !== undefined && image !== null || imageMimeType !== undefined && imageMimeType !== null) {
      if (typeof image !== "string" || typeof imageMimeType !== "string" ||
          !allowedImageTypes.includes(imageMimeType) || image.length > 5_500_000) {
        res.status(400).json({ error: "Image must be a JPEG, PNG, or WebP file under 4 MB." });
        return;
      }
      const dataUrlMatch = image.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
      const rawBase64 = dataUrlMatch ? dataUrlMatch[2] : image;
      const declaredType = dataUrlMatch ? dataUrlMatch[1] : imageMimeType;
      const imageBytes = Buffer.from(rawBase64, "base64");
      const hasValidSignature =
        (imageMimeType === "image/jpeg" && imageBytes.length >= 3 && imageBytes[0] === 0xff && imageBytes[1] === 0xd8 && imageBytes[2] === 0xff) ||
        (imageMimeType === "image/png" && imageBytes.length >= 8 && imageBytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) ||
        (imageMimeType === "image/webp" && imageBytes.length >= 12 && imageBytes.toString("ascii", 0, 4) === "RIFF" && imageBytes.toString("ascii", 8, 12) === "WEBP");
      if (declaredType !== imageMimeType || !/^[A-Za-z0-9+/]+={0,2}$/.test(rawBase64) ||
          rawBase64.length % 4 !== 0 || imageBytes.length > 4 * 1024 * 1024 || !hasValidSignature) {
        res.status(400).json({ error: "Image data is invalid or exceeds the 4 MB limit." });
        return;
      }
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
      const base64Data = image.startsWith("data:") ? image.split(",")[1] : image;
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

    // Start with Flash-Lite for lower latency, then fall back to Flash.
    // Each SDK request is capped at 11s, keeping two attempts below Netlify's 30s limit.
    const modelNames = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];
    let response: any = null;
    let lastModelError: any = null;

    for (let modelIndex = 0; modelIndex < modelNames.length; modelIndex++) {
      const modelName = modelNames[modelIndex];
      let requestTimer: ReturnType<typeof setTimeout> | undefined;
      try {
        console.info(`[Gemini] Trying model: ${modelName}`);
        const generation = client.models.generateContent({
          model: modelName,
          contents: formattedContents,
          config: {
            systemInstruction: baseSystemPrompt,
            responseMimeType: "application/json",
            maxOutputTokens: 1024,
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

        response = await generation;
        console.info(`[Gemini] Successful response from model: ${modelName}`);
        break;
      } catch (modelError: any) {
        lastModelError = modelError;
        const message = modelError?.message || String(modelError);
        const isTemporaryUnavailable =
          message.includes("503") || message.includes("UNAVAILABLE") ||
          message.includes("high demand") ||
          message.includes("temporarily unavailable") ||
          message.toLowerCase().includes("timeout") ||
          message.includes("ETIMEDOUT");
        console.error(`[Gemini] Model ${modelName} failed:`, modelError);
        if (!isTemporaryUnavailable || modelIndex === modelNames.length - 1) {
          throw modelError;
        }
        console.warn("[Gemini] Primary model unavailable; trying the fallback model.");
      } finally {
        if (requestTimer) clearTimeout(requestTimer);
      }
    }

    if (!response) {
      throw lastModelError || new Error("GEMINI_NO_RESPONSE: No Gemini model returned a response.");
    }

    const jsonText = response.text || "{}";
    const structuredResponse = JSON.parse(jsonText);
    
    res.json(structuredResponse);

  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    
    // Fallback info text custom crafted based on the specific error signature (e.g. 503 high demand)
    const errorMsg = error.message || String(error);
    let errorDetail = "";
    if (errorMsg.toLowerCase().includes("timeout") || errorMsg.includes("ETIMEDOUT")) {
      errorDetail = "Gemini did not respond within the allowed time. The server tried its fallback model; please retry once. If this continues, the Gemini service may be slow or overloaded.";
    } else if (errorMsg.includes("503") || errorMsg.includes("UNAVAILABLE") || errorMsg.includes("high demand") || errorMsg.includes("temporary")) {
      errorDetail = "The Gemini Service is currently experiencing **extremely high demand** from other workspaces. These service spikes are usually temporary and resolve in a few seconds.";
    } else if (errorMsg.includes("API_KEY_INVALID") || errorMsg.includes("API key not valid") || errorMsg.includes("Key not found")) {
      errorDetail = "Your `GEMINI_API_KEY` was found, but the model has rejected it as **invalid or unverified**. Please re-check the key values in your settings tab.";
    } else if (errorMsg.includes("Quota") || errorMsg.includes("429") || errorMsg.includes("limit")) {
      errorDetail = "This model is currently rate-limited or the workspace quota was fully exhausted.";
    } else {
      errorDetail = "An unexpected error occurred while communicating with the model service.";
    }

    res.status(502).json({ 
      error: "AI service is temporarily unavailable", 
      details: errorDetail,
      text: `### AI service temporarily unavailable\n\nI could not complete that request. ${errorDetail}\n\nPlease try again shortly. If the issue continues, the site administrator should check the server-side Gemini configuration and provider logs.`,
      speechText: "I am sorry, the AI core is temporarily experiencing high congestion or could not load. Please ask again in a moment or test my other tabs.",
      suggestedQuestions: ["Can you say that again?", "How do I check my API Key?"],
      action: null
    });
  }
});

// Conversation persistence endpoints are intentionally disabled until
// authenticated, user-scoped authorization and database RLS are implemented.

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
