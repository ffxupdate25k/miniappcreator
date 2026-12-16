const crypto = require("crypto");

function validateTelegramInitData(initData, botToken, maxAgeSeconds = 86400) {
  if (!initData || !botToken) return null;

  const params = new URLSearchParams(initData);
  const receivedHash = params.get("hash");
  const authDate = Number(params.get("auth_date"));

  if (!receivedHash || !Number.isFinite(authDate)) return null;
  if (Math.floor(Date.now() / 1000) - authDate > maxAgeSeconds) return null;

  params.delete("hash");
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secretKey = crypto.createHmac("sha256", "WebAppData").update(botToken).digest();
  const calculatedHash = crypto.createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

  const a = Buffer.from(calculatedHash, "hex");
  const b = Buffer.from(receivedHash, "hex");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  let user;
  try {
    user = JSON.parse(params.get("user") || "null");
  } catch {
    return null;
  }

  if (!user || !Number.isSafeInteger(Number(user.id))) return null;

  return {
    id: String(user.id),
    first_name: String(user.first_name || ""),
    last_name: String(user.last_name || ""),
    username: user.username ? String(user.username) : null,
    photo_url: user.photo_url ? String(user.photo_url) : null
  };
}

function requireTelegramUser(req, res, next) {
  // Development-only shortcut for testing outside Telegram. Never enable on a public production deployment.
  if (process.env.DEV_AUTH === "true" && process.env.NODE_ENV !== "production") {
    const devId = req.get("x-dev-telegram-id");
    if (devId && /^\d{1,20}$/.test(devId)) {
      req.telegramUser = { id: devId, first_name: "Developer", username: "dev_user" };
      return next();
    }
  }

  const botToken = process.env.PLATFORM_BOT_TOKEN;
  const initData = req.get("x-telegram-init-data");
  const user = validateTelegramInitData(initData, botToken);

  if (!user) {
    return res.status(401).json({
      ok: false,
      error: "Open this app from your Telegram bot. Telegram authentication could not be verified."
    });
  }

  req.telegramUser = user;
  next();
}

module.exports = { requireTelegramUser, validateTelegramInitData };
