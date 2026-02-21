const DEFAULTS = {
  ui: {
    panelPosition: "right",
    themePreset: "dark",
    accentColor: "#25d366",
    wallpaperUrl: "",
    wallpaperOpacity: 0.18,
    compactMode: false,
    hideRightPanel: false,
    hideLeftPane: false
  },
  perChat: {
    // "Chat title" -> { compactMode, hideRightPanel, hideLeftPane }
  }
};

let memorySettings = deepClone(DEFAULTS);

export async function getSettings() {
  try {
    const stored = await browser.storage.sync.get("settings");
    return deepMerge(deepClone(DEFAULTS), stored.settings ?? {});
  } catch {
    return deepClone(memorySettings);
  }
}

export async function setSettings(nextSettings) {
  memorySettings = deepMerge(deepClone(DEFAULTS), nextSettings ?? {});
  try {
    await browser.storage.sync.set({ settings: memorySettings });
  } catch {
    // Fallback remains in memory for current session
  }
}

export async function setUiSettings(overrides) {
  const current = await getSettings();
  current.ui = {
    ...(current.ui ?? {}),
    ...(overrides ?? {})
  };
  await setSettings(current);
  return current;
}

export async function setChatOverrides(chatKey, overrides) {
  const current = await getSettings();
  current.perChat = current.perChat ?? {};
  current.perChat[chatKey] = {
    ...(current.perChat[chatKey] ?? {}),
    ...overrides
  };
  await setSettings(current);
  return current;
}

export function getEffectiveUiSettings(settings, chatKey) {
  const base = settings?.ui ?? {};
  const overrides = (settings?.perChat ?? {})[chatKey] ?? {};
  return { ...base, ...overrides };
}

function isObject(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

function deepMerge(target, source) {
  if (!isObject(source)) return target;
  for (const [k, v] of Object.entries(source)) {
    if (isObject(v) && isObject(target[k])) {
      target[k] = deepMerge(target[k], v);
    } else {
      target[k] = v;
    }
  }
  return target;
}

function deepClone(value) {
  // Settings are JSON-serializable by design
  return JSON.parse(JSON.stringify(value));
}
