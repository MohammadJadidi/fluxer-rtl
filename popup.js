const OFFICIAL_HOSTS = new Set([
  'web.fluxer.app',
  'web.canary.fluxer.app',
  'circle.kanda.ir'
]);

const toggle = document.querySelector('#enabled');
const setting = document.querySelector('#setting');
const siteStatus = document.querySelector('#site-status');
const enableSiteButton = document.querySelector('#enable-site');
const note = document.querySelector('#note');
let activeTab;
let activeOrigin;

function getHttpOrigin(url) {
  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

function isOfficialTab(tab) {
  try {
    return OFFICIAL_HOSTS.has(new URL(tab?.url).hostname);
  } catch {
    return false;
  }
}

async function hasOriginPermission(origin) {
  return chrome.permissions.contains({ origins: [`${origin}/*`] });
}

async function looksLikeFluxer(tabId) {
  try {
    const [{ result = false }] = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => Boolean(
        document.querySelector('[data-flx], [data-channel-textarea]') ||
        /fluxer|kandachat/i.test(document.title)
      )
    });
    return result;
  } catch {
    return false;
  }
}

async function updateCurrentTab(enabled) {
  if (!activeTab?.id) return;
  try {
    await chrome.tabs.sendMessage(activeTab.id, {
      type: 'FLUXER_RTL_SET_ENABLED',
      enabled
    });
  } catch {
    // The content script may not be registered on this origin yet.
  }
  await chrome.runtime.sendMessage({
    type: 'FLUXER_RTL_UPDATE_BADGE',
    tabId: activeTab.id,
    enabled
  });
}

async function enableCurrentOrigin() {
  if (!activeOrigin || !activeTab?.id) return;
  enableSiteButton.disabled = true;
  siteStatus.textContent = 'در حال دریافت مجوز همین دامنه…';

  const pattern = `${activeOrigin}/*`;
  const granted = await chrome.permissions.request({ origins: [pattern] });
  if (!granted) {
    siteStatus.textContent = 'مجوز دامنه داده نشد';
    enableSiteButton.disabled = false;
    return;
  }

  const result = await chrome.runtime.sendMessage({
    type: 'FLUXER_RTL_REGISTER_ORIGIN',
    origin: activeOrigin
  });
  if (!result?.ok) {
    siteStatus.textContent = 'ثبت دامنه ناموفق بود';
    enableSiteButton.disabled = false;
    return;
  }

  await chrome.scripting.insertCSS({
    target: { tabId: activeTab.id },
    files: ['rtl.css']
  });
  await chrome.scripting.executeScript({
    target: { tabId: activeTab.id },
    files: ['content.js']
  });

  enableSiteButton.hidden = true;
  setting.hidden = false;
  siteStatus.textContent = 'این نسخهٔ Self-hosted فعال شد';
  note.textContent = 'از این پس افزونه فقط روی همین دامنه به‌صورت خودکار اجرا می‌شود.';
}

async function initialize() {
  [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  activeOrigin = getHttpOrigin(activeTab?.url);
  const { enabled = true } = await chrome.storage.sync.get('enabled');
  toggle.checked = enabled;

  if (!activeOrigin) {
    setting.hidden = true;
    siteStatus.textContent = 'یک صفحهٔ Fluxer را باز کنید';
    return;
  }

  if (isOfficialTab(activeTab)) {
    siteStatus.textContent = 'نسخهٔ رسمی Fluxer پشتیبانی می‌شود';
    return;
  }

  if (await hasOriginPermission(activeOrigin)) {
    siteStatus.textContent = 'نسخهٔ Self-hosted روی این دامنه فعال است';
    return;
  }

  const detected = await looksLikeFluxer(activeTab.id);
  setting.hidden = true;
  enableSiteButton.hidden = false;
  siteStatus.textContent = detected
    ? 'نسخهٔ Self-hosted Fluxer شناسایی شد'
    : 'اگر این صفحه Fluxer است، دامنه را فعال کنید';
  note.textContent = 'Chrome فقط برای همین دامنه مجوز درخواست می‌کند؛ سایر سایت‌ها قابل دسترسی نیستند.';
}

toggle.addEventListener('change', async () => {
  await chrome.storage.sync.set({ enabled: toggle.checked });
  await updateCurrentTab(toggle.checked);
});

enableSiteButton.addEventListener('click', enableCurrentOrigin);

initialize();
