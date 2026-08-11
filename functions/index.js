const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");

// Set this once with:
//   firebase functions:secrets:set ANTHROPIC_API_KEY
const anthropicKey = defineSecret("ANTHROPIC_API_KEY");

exports.cashpieChat = onRequest(
  { secrets: [anthropicKey], cors: true },
  async (req, res) => {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Method not allowed" });
      return;
    }

    try {
      const { system, messages } = req.body || {};
      if (!messages) {
        res.status(400).json({ error: "Missing messages" });
        return;
      }

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": anthropicKey.value(),
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system,
          messages,
        }),
      });

      const data = await response.json();
      res.status(response.status).json(data);
    } catch (err) {
      console.error("cashpieChat error:", err);
      res.status(500).json({ error: "Failed to reach the Cash Pie assistant." });
    }
  }
);
