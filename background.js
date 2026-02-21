import { getSettings, setChatOverrides, setUiSettings } from "./shared/settings.js";

const LOG = (...args) => console.log("[WAWT-BG]", ...args);

LOG("Background script loaded");

browser.runtime.onMessage.addListener(async (msg) => {
  LOG("Message received:", msg?.type);

  if (msg.type === "WAWT_GET_SETTINGS") {
    const settings = await getSettings();
    LOG("Sending settings");
    return { ok: true, settings };
  }

  if (msg.type === "WAWT_SET_CHAT_OVERRIDES") {
    const { chatKey, overrides } = msg.payload ?? {};
    if (typeof chatKey !== "string" || !chatKey.trim()) {
      return { ok: false, error: "NO_CHAT" };
    }
    if (!overrides || typeof overrides !== "object") {
      return { ok: false, error: "NO_OVERRIDES" };
    }
    const settings = await setChatOverrides(chatKey.trim(), overrides);
    return { ok: true, settings };
  }

  if (msg.type === "WAWT_SET_UI_SETTINGS") {
    const { overrides } = msg.payload ?? {};
    if (!overrides || typeof overrides !== "object") {
      return { ok: false, error: "NO_OVERRIDES" };
    }
    const settings = await setUiSettings(overrides);
    return { ok: true, settings };
  }
});
