import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for form submission
  app.post("/api/submit", async (req, res) => {
    const formData = req.body;
    // Ensure we use the fallback if the env var is empty or just whitespace
    const envWebhook = process.env.WEBHOOK_URL;
    const webhookUrl = (envWebhook && envWebhook.trim() !== "") 
      ? envWebhook.trim() 
      : "https://n8n.agenteeven.com.br/webhook/97de72e1-3925-467b-a622-872abbb43db1";

    console.log("--- New Submission ---");
    console.log("Form data:", JSON.stringify(formData));
    console.log("Target Webhook:", webhookUrl);

    if (webhookUrl.includes("your-webhook-url.com")) {
      console.warn("WEBHOOK_URL is still the placeholder.");
      return res.status(200).json({ 
        success: true, 
        message: "Data received, but webhook is not configured." 
      });
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "User-Agent": "Lani-Form-Bot/1.0"
        },
        body: JSON.stringify({
          ...formData,
          submittedAt: new Date().toISOString(),
          source: "Lani Form",
          environment: process.env.NODE_ENV || "development"
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      const responseText = await response.text().catch(() => "No response body");
      console.log(`Webhook response status: ${response.status}`);
      console.log(`Webhook response body: ${responseText}`);

      if (response.ok) {
        res.json({ success: true, message: "Webhook sent successfully" });
      } else {
        let helpMessage = `Webhook returned error ${response.status}`;
        if (response.status === 404 && webhookUrl.includes('n8n')) {
          helpMessage += ". Dica: No n8n, o erro 404 geralmente significa que o Workflow NÃO está ATIVO. Ative o workflow ou use a URL de 'Test Webhook' (que contém /webhook-test/).";
        }
        res.status(500).json({ 
          success: false, 
          message: helpMessage,
          details: responseText
        });
      }
    } catch (error: any) {
      console.error("Webhook Error:", error);
      const isTimeout = error.name === 'AbortError';
      res.status(500).json({ 
        success: false, 
        message: isTimeout ? "Webhook request timed out (10s)" : "Failed to connect to webhook",
        error: error.message
      });
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
