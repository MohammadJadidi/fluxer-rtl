const SCRIPT_PREFIX = 'fluxer_rtl_';

function normalizeOrigin(value) {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    return url.origin;
  } catch {
    return null;
  }
}

function patternForOrigin(origin) {
  return `${origin}/*`;
}

function scriptIdForOrigin(origin) {
  let hash = 2166136261;
  for (const character of origin) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return `${SCRIPT_PREFIX}${(hash >>> 0).toString(16)}`;
}

async function saveOrigin(origin) {
  const { customOrigins = [] } = await chrome.storage.local.get('customOrigins');
  if (!customOrigins.includes(origin)) {
    await chrome.storage.local.set({ customOrigins: [...customOrigins, origin] });
  }
}

async function registerOrigin(value) {
  const origin = normalizeOrigin(value);
  if (!origin) throw new Error('Invalid HTTP(S) origin');

  const pattern = patternForOrigin(origin);
  const allowed = await chrome.permissions.contains({ origins: [pattern] });
  if (!allowed) throw new Error('Site permission has not been granted');

  const id = scriptIdForOrigin(origin);
  const registered = await chrome.scripting.getRegisteredContentScripts({ ids: [id] });
  if (registered.length) {
    await chrome.scripting.unregisterContentScripts({ ids: [id] });
  }

  await chrome.scripting.registerContentScripts([{
    id,
    matches: [pattern],
    js: ['content.js'],
    css: ['rtl.css'],
    runAt: 'document_start',
    persistAcrossSessions: true
  }]);
  await saveOrigin(origin);
  return { origin, id };
}

async function syncCustomOrigins() {
  const { customOrigins = [] } = await chrome.storage.local.get('customOrigins');
  const validOrigins = [];

  for (const value of customOrigins) {
    const origin = normalizeOrigin(value);
    if (!origin) continue;
    const allowed = await chrome.permissions.contains({
      origins: [patternForOrigin(origin)]
    });
    if (!allowed) continue;
    await registerOrigin(origin);
    validOrigins.push(origin);
  }

  const validScriptIds = new Set(validOrigins.map(scriptIdForOrigin));
  const registeredScripts = await chrome.scripting.getRegisteredContentScripts();
  const orphanedIds = registeredScripts
    .map((script) => script.id)
    .filter((id) => id.startsWith(SCRIPT_PREFIX) && !validScriptIds.has(id));
  if (orphanedIds.length) {
    await chrome.scripting.unregisterContentScripts({ ids: orphanedIds });
  }

  if (validOrigins.length !== customOrigins.length) {
    await chrome.storage.local.set({ customOrigins: validOrigins });
  }
}

async function initialize() {
  const { enabled } = await chrome.storage.sync.get('enabled');
  if (typeof enabled !== 'boolean') {
    await chrome.storage.sync.set({ enabled: true });
  }
  await syncCustomOrigins();
}

async function setBadge(tabId, enabled) {
  if (!Number.isInteger(tabId)) return;
  await chrome.action.setBadgeBackgroundColor({ tabId, color: '#2563eb' });
  await chrome.action.setBadgeText({ tabId, text: enabled ? 'RTL' : '' });
}

chrome.runtime.onInstalled.addListener(() => initialize());
chrome.runtime.onStartup.addListener(() => syncCustomOrigins());

chrome.permissions.onRemoved.addListener(() => syncCustomOrigins());

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'FLUXER_RTL_REGISTER_ORIGIN') {
    registerOrigin(message.origin)
      .then((result) => sendResponse({ ok: true, ...result }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  if (message?.type === 'FLUXER_RTL_UPDATE_BADGE') {
    setBadge(message.tabId ?? sender.tab?.id, Boolean(message.enabled));
  }
});
