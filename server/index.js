import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { WebSocketServer } from "ws";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

// ✅ EXPRESS
const app = express();
app.use(cors());
app.use(express.json());

// ✅ SERVER START
const server = app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});

// ✅ WEBSOCKET
const wss = new WebSocketServer({ server });

// ✅ GEMINI SETUP
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ✅ TRANSLATE FUNCTION
async function translateText(text) {
  try {
    const res = await fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(
        text
      )}`
    );

    const data = await res.json();

    return data[0][0][0];
  } catch (err) {
    console.error(err);
    return "Translation failed";
  }
}

// ✅ SOCKET CONNECTION
wss.on("connection", (ws) => {
  console.log("✅ Client connected");

  ws.on("message", async (msg) => {
    try {
      const text = msg.toString();
      console.log("📩 Received:", text);

      const translated = await translateText(text);

      ws.send(
        JSON.stringify({
          original: text,
          translated: translated,
        })
      );
    } catch (err) {
      console.error("Socket Error:", err.message);

      ws.send(
        JSON.stringify({
          original: msg.toString(),
          translated: "⚠️ Error",
        })
      );
    }
  });

  ws.on("close", () => {
    console.log("❌ Client disconnected");
  });
});