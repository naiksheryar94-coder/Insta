import express from "express";
import cors from "cors";
import PostPeer from "@postpeer/node";

const app = express();
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || "*" }));
app.use(express.json({ limit: "1mb" }));

const apiKey = process.env.POSTPEER_API_KEY;
if (!apiKey) console.warn("POSTPEER_API_KEY is not set");
const client = new PostPeer({ apiKey, baseURL: "https://api.postpeer.dev", timeout: 30000, maxRetries: 1 });

app.get("/health", (_req, res) => res.json({ ok: true }));

app.get("/api/auth-check", async (_req, res) => {
  try { await client.health.verifyAccessKey(); res.json({ ok: true }); }
  catch (e) { res.status(401).json({ error: e.message || "PostPeer key validation failed" }); }
});

app.get("/api/integrations", async (_req, res) => {
  try {
    const result = await client.connect.integrations.list({ query: { platform: "instagram", limit: 100 } });
    res.json(result.data);
  } catch (e) { res.status(502).json({ error: e.message || "Could not load integrations" }); }
});

app.get("/api/connect/instagram", async (req, res) => {
  try {
    const result = await client.connect.getOAuthUrl({ path: { platform: "instagram" }, query: {} });
    res.json(result.data);
  } catch (e) { res.status(502).json({ error: e.message || "Could not create Instagram connection URL" }); }
});

app.get("/api/conversations", async (req, res) => {
  const accountId = String(req.query.accountId || "");
  if (!accountId) return res.status(400).json({ error: "accountId is required" });
  try {
    const result = await client.messages.list({ query: { platform: "instagram", accountId, limit: 50 } });
    res.json(result.data);
  } catch (e) { res.status(502).json({ error: e.message || "Could not load conversations" }); }
});

app.get("/api/conversations/:id", async (req, res) => {
  try {
    const result = await client.messages.get({ path: { conversationId: req.params.id }, query: {
      platform: "instagram", accountId: String(req.query.accountId || ""), limit: 50
    } });
    res.json(result.data);
  } catch (e) { res.status(502).json({ error: e.message || "Could not load messages" }); }
});

app.post("/api/messages", async (req, res) => {
  const { accountId, recipientId, text } = req.body || {};
  if (!accountId || !recipientId || typeof text !== "string" || !text.trim())
    return res.status(400).json({ error: "accountId, recipientId and non-empty text are required" });
  try {
    const result = await client.messages.send({ body: { platform: "instagram", accountId, recipientId, text: text.trim() } });
    res.json(result.data);
  } catch (e) { res.status(502).json({ error: e.message || "Message could not be sent" }); }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`PostPeer proxy listening on ${port}`));
