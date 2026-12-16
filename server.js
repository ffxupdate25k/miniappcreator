require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const path = require("path");
const { requireTelegramUser } = require("./auth");
const { listProjects, createProject } = require("./projects");

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: false
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname)));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "mini-app-studio", time: new Date().toISOString() });
});

app.get("/api/me", requireTelegramUser, (req, res) => {
  res.json({ ok: true, user: req.telegramUser });
});

app.get("/api/projects", requireTelegramUser, async (req, res, next) => {
  try {
    const projects = await listProjects(req.telegramUser.id);
    res.json({ ok: true, projects });
  } catch (error) {
    next(error);
  }
});

app.post("/api/projects", requireTelegramUser, async (req, res, next) => {
  try {
    const name = String(req.body?.name || "").trim();
    if (name.length < 2 || name.length > 50) {
      return res.status(400).json({ ok: false, error: "Project name must be 2–50 characters." });
    }
    const project = await createProject(req.telegramUser, name);
    res.status(201).json({ ok: true, project });
  } catch (error) {
    next(error);
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.use((err, _req, res, _next) => {
  console.error("[API ERROR]", err.message);
  const status = Number(err.status) || 500;
  res.status(status).json({
    ok: false,
    error: status === 500 ? "Something went wrong. Check the server logs." : err.message
  });
});

app.listen(PORT, () => {
  console.log(`Mini App Studio running on port ${PORT}`);
});
