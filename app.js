const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
}

const projectsEl = document.getElementById("projects");
const noticeEl = document.getElementById("notice");
const userLine = document.getElementById("userLine");
const dialog = document.getElementById("createDialog");
const form = document.getElementById("createForm");
const newBtn = document.getElementById("newProjectBtn");

function headers() {
  const result = { "Content-Type": "application/json" };
  if (tg?.initData) result["X-Telegram-Init-Data"] = tg.initData;
  // Local testing only. Server accepts this only when DEV_AUTH=true and NODE_ENV is not production.
  if (!tg?.initData && location.hostname === "localhost") {
    result["X-Dev-Telegram-Id"] = "100000001";
  }
  return result;
}

function showNotice(message) {
  noticeEl.textContent = message;
  noticeEl.classList.add("show");
}
function clearNotice() {
  noticeEl.textContent = "";
  noticeEl.classList.remove("show");
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

async function api(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...headers(), ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function renderProjects(projects) {
  if (!projects.length) {
    projectsEl.innerHTML = '<div class="empty-state"><div style="font-size:26px">✧</div><strong>No projects yet</strong><p>Create your first Mini App project to get started.</p></div>';
    return;
  }
  projectsEl.innerHTML = projects.map(project => `
    <article class="project-card">
      <h3>${escapeHtml(project.name)}</h3>
      <p>Created ${new Date(project.created_at).toLocaleDateString()}</p>
      <div class="project-meta"><span class="draft">${escapeHtml(project.status || "draft")}</span><span class="slug">${escapeHtml(project.slug)}</span></div>
    </article>`).join("");
}

async function loadWorkspace() {
  clearNotice();
  try {
    const me = await api("/api/me");
    userLine.textContent = `Signed in as ${me.user.first_name || "Telegram user"}${me.user.username ? " · @" + me.user.username : ""}`;
    const result = await api("/api/projects");
    renderProjects(result.projects || []);
  } catch (error) {
    projectsEl.innerHTML = '<div class="empty-state"><strong>Could not load your workspace</strong><p>Check your Telegram launch and environment settings, then refresh.</p></div>';
    userLine.textContent = "Authentication required";
    showNotice(error.message);
  }
}

newBtn.addEventListener("click", () => {
  clearNotice();
  dialog.showModal();
  document.getElementById("projectName").focus();
});
document.getElementById("closeDialog").addEventListener("click", () => dialog.close());

form.addEventListener("submit", async event => {
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = "Creating…";
  try {
    await api("/api/projects", {
      method: "POST",
      body: JSON.stringify({ name: document.getElementById("projectName").value })
    });
    form.reset();
    dialog.close();
    await loadWorkspace();
  } catch (error) {
    showNotice(error.message);
  } finally {
    button.disabled = false;
    button.textContent = "Create project";
  }
});

loadWorkspace();
