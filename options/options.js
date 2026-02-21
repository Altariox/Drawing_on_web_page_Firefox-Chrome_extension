import { getSettings, setSettings } from "../shared/settings.js";

const $ = (id) => document.getElementById(id);

async function load() {
  const settings = await getSettings();
  settings.ui = settings.ui ?? {};

  $("themePreset").value = settings.ui.themePreset ?? "dark";
  $("accentColor").value = settings.ui.accentColor ?? "#25d366";
  $("wallpaperUrl").value = settings.ui.wallpaperUrl ?? "";
  $("wallpaperOpacity").value = settings.ui.wallpaperOpacity ?? 0.18;

  $("compactMode").checked = !!settings.ui?.compactMode;
  $("hideRightPanel").checked = !!settings.ui?.hideRightPanel;
  $("hideLeftPane").checked = !!settings.ui?.hideLeftPane;
}

async function save() {
  const settings = await getSettings();
  settings.ui = settings.ui ?? {};

  settings.ui.themePreset = $("themePreset").value;
  settings.ui.accentColor = normalizeHexColor($("accentColor").value, "#25d366");
  settings.ui.wallpaperUrl = $("wallpaperUrl").value.trim();
  settings.ui.wallpaperOpacity = clampFloat($("wallpaperOpacity").value, 0, 0.7);

  settings.ui.compactMode = $("compactMode").checked;
  settings.ui.hideRightPanel = $("hideRightPanel").checked;
  settings.ui.hideLeftPane = $("hideLeftPane").checked;

  const status = $("status");

  await setSettings(settings);

  status.textContent = status.textContent || "Enregistré.";
  setTimeout(() => (status.textContent = ""), 1500);
}

function clampFloat(v, min, max) {
  const n = Number.parseFloat(String(v));
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function normalizeHexColor(v, fallback) {
  return /^#[0-9a-fA-F]{6}$/.test(String(v).trim()) ? String(v).trim() : fallback;
}

$("save").addEventListener("click", () => save().catch(console.error));

load().catch(console.error);
