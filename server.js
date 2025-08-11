// server.js
import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config(); // load .env

const app = express();
app.use(cors());
app.use(express.json());

// Endpoint ambil token transcript
app.get("/api/transcript", async (req, res) => {
  try {
    const openaiRes = await fetch(
      "https://api.openai.com/v1/realtime/transcription_sessions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
          "OpenAI-Beta": "realtime=v1",
        },
        body: JSON.stringify({
          input_audio_transcription: {
            language: "en",
            model: "gpt-4o-transcribe",
          },
        }),
      }
    );

    const session = await openaiRes.json();

    if (!openaiRes.ok) {
      console.error("OpenAI API error:", session);
      return res.status(500).json({ error: "Failed to create session" });
    }

    res.json({ client_secret: session.client_secret });
  } catch (err) {
    console.error("Session error:", err);
    res
      .status(500)
      .json({ error: err instanceof Error ? err.message : "Unexpected error" });
  }
});

// Serve file static
app.use(express.static("public"));

const port = process.env.PORT || 3080;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
