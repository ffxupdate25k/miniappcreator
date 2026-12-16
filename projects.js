const crypto = require("crypto");
const { getDatabase } = require("./database");

async function listProjects(ownerTelegramId) {
  const { data, error } = await getDatabase()
    .from("projects")
    .select("id, name, slug, status, created_at")
    .eq("owner_telegram_id", ownerTelegramId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

async function createProject(user, name) {
  const slugBase = name.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 35) || "my-app";
  const slug = `${slugBase}-${crypto.randomBytes(3).toString("hex")}`;

  const { data, error } = await getDatabase()
    .from("projects")
    .insert({
      name,
      slug,
      owner_telegram_id: user.id,
      owner_username: user.username || null,
      status: "draft"
    })
    .select("id, name, slug, status, created_at")
    .single();

  if (error) throw error;
  return data;
}

module.exports = { listProjects, createProject };
