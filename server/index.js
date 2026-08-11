const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/cashpie-chat", async (req, res) => {
  try {
    const { system, messages } = req.body;
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 1000, system, messages }),
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to reach Cash Pie assistant." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Cash Pie API running on port " + PORT));
