// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config(); // Load .env file

// DEBUG: Check if API key loads
console.log("API Key Loaded:", process.env.OPENROUTER_API_KEY);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("ChatGPT Clone Backend Running 🚀");
});

// Chat route
app.post("/chat", async (req, res) => {
  const userMessage = req.body.message;
  console.log("User message:", userMessage);

  if (!userMessage) {
    return res.status(400).json({ message: "Message cannot be empty" });
  }

  if (!process.env.OPENROUTER_API_KEY) {
    return res.status(500).json({ message: "OpenRouter API key missing" });
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "ChatGPT Clone"
      },
      body: JSON.stringify({
        model:  "openrouter/free",  // ✅ Valid free model
        messages: [
          { role: "system", content: "You are a helpful assistant." },
          { role: "user", content: userMessage }
        ]
      })
    });

    const data = await response.json();
    console.log("OpenRouter response:", data);

    if (data.error) {
      return res.status(500).json({
        message: `OpenRouter error: ${data.error.message}`
      });
    }

    if (!data.choices || !data.choices.length) {
      return res.status(500).json({ message: "No response from model" });
    }

    const botMessage = data.choices[0].message.content;
    res.json({ message: botMessage });

  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({ message: "Error getting response" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
