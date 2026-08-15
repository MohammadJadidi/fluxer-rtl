(() => {
if (globalThis.__KANDA_FLUXER_RTL_LOADED__) return;
globalThis.__KANDA_FLUXER_RTL_LOADED__ = true;

const ROOT_CLASS = 'fluxer-rtl-enabled';
const ROOT_MARKER = 'data-fluxer-rtl';
const FONT_STYLE_ID = 'fluxer-rtl-vazir-font';
const TIME_SELECTOR = "[role='log'] time[datetime]";
const DIVIDER_SELECTOR = [
  "[class*='ChannelDivider.module__text']",
  "[data-flx*='divider.text' i]"
].join(',');
const persianDateFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-persian', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric'
});
const persianTimeFormatter = new Intl.DateTimeFormat('fa-IR-u-nu-persian', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});
let isEnabled = false;
let dateObserver;

function formatPersianDate(date) {
  const parts = persianDateFormatter.formatToParts(date);
  const value = (type) => parts.find((part) => part.type === type)?.value || '';
  return `${value('weekday')} ${value('day')} ${value('month')} ${value('year')}`.trim();
}

function ensureVazirFont() {
  if (document.getElementById(FONT_STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = FONT_STYLE_ID;
  style.textContent = `
    @font-face {
      font-family: 'Fluxer Vazir';
      src: url('${chrome.runtime.getURL('fonts/Vazir.ttf')}') format('truetype');
      font-style: normal;
      font-weight: 100 600;
      font-display: swap;
    }
    @font-face {
      font-family: 'Fluxer Vazir';
      src: url('${chrome.runtime.getURL('fonts/Vazir-Bold.ttf')}') format('truetype');
      font-style: normal;
      font-weight: 700 900;
      font-display: swap;
    }
  `;
  document.documentElement.append(style);
}

function findDirectTextNode(element) {
  return Array.from(element.childNodes).find(
    (node) => node.nodeType === Node.TEXT_NODE && node.nodeValue.trim()
  );
}

function localizeTime(timeElement) {
  const date = new Date(timeElement.dateTime);
  const textNode = findDirectTextNode(timeElement);
  if (Number.isNaN(date.getTime()) || !textNode) return;

  if (!timeElement.dataset.fluxerRtlOriginalText) {
    timeElement.dataset.fluxerRtlOriginalText = textNode.nodeValue;
  }
  if (!timeElement.dataset.fluxerRtlOriginalFullDateTime) {
    timeElement.dataset.fluxerRtlOriginalFullDateTime =
      timeElement.getAttribute('data-full-date-time') || '__missing__';
  }

  const localizedTime = persianTimeFormatter.format(date);
  const localizedFullDate = formatPersianDate(date) + '، ' + localizedTime;

  if (textNode.nodeValue !== localizedTime) {
    textNode.nodeValue = localizedTime;
  }
  timeElement.setAttribute('data-full-date-time', localizedFullDate);
  timeElement.dataset.fluxerRtlLocalized = 'true';
}

function localizeDivider(divider) {
  const originalText = divider.dataset.fluxerRtlOriginalText || divider.textContent.trim();
  const date = new Date(`${originalText} 12:00:00`);
  if (Number.isNaN(date.getTime())) return;

  divider.dataset.fluxerRtlOriginalText = originalText;
  const localizedText = formatPersianDate(date);
  if (divider.textContent !== localizedText) {
    divider.textContent = localizedText;
  }
  divider.dataset.fluxerRtlLocalized = 'true';
}

function localizeDates(root = document) {
  if (!isEnabled) return;

  if (root.nodeType === Node.ELEMENT_NODE && root.matches(TIME_SELECTOR)) {
    localizeTime(root);
  }
  if (root.nodeType === Node.ELEMENT_NODE && root.matches(DIVIDER_SELECTOR)) {
    localizeDivider(root);
  }

  root.querySelectorAll?.(TIME_SELECTOR).forEach(localizeTime);
  root.querySelectorAll?.(DIVIDER_SELECTOR).forEach(localizeDivider);
}

function restoreDates() {
  document.querySelectorAll('[data-fluxer-rtl-original-text]').forEach((element) => {
    const originalText = element.dataset.fluxerRtlOriginalText;
    if (element.matches('time')) {
      const textNode = findDirectTextNode(element);
      if (textNode) textNode.nodeValue = originalText;
      const originalFullDateTime = element.dataset.fluxerRtlOriginalFullDateTime;
      if (originalFullDateTime === '__missing__') {
        element.removeAttribute('data-full-date-time');
      } else if (originalFullDateTime) {
        element.setAttribute('data-full-date-time', originalFullDateTime);
      }
    } else {
      element.textContent = originalText;
    }
    delete element.dataset.fluxerRtlOriginalText;
    delete element.dataset.fluxerRtlOriginalFullDateTime;
    delete element.dataset.fluxerRtlLocalized;
  });
}

function startDateObserver() {
  if (dateObserver) return;

  dateObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      const target = mutation.target.nodeType === Node.TEXT_NODE
        ? mutation.target.parentElement
        : mutation.target;
      if (target) localizeDates(target);
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) localizeDates(node);
      });
    }
  });
  dateObserver.observe(document.documentElement, {
    childList: true,
    characterData: true,
    subtree: true
  });
}

function stopDateObserver() {
  dateObserver?.disconnect();
  dateObserver = undefined;
}

function applyDirection(enabled) {
  const root = document.documentElement;
  isEnabled = enabled;

  root.classList.toggle(ROOT_CLASS, enabled);
  root.toggleAttribute(ROOT_MARKER, enabled);

  chrome.runtime.sendMessage({
    type: 'FLUXER_RTL_UPDATE_BADGE',
    enabled
  }).catch(() => {});

  if (enabled) {
    ensureVazirFont();
    localizeDates();
    startDateObserver();
  } else {
    stopDateObserver();
    restoreDates();
  }
}

async function loadSetting() {
  const { enabled = true } = await chrome.storage.sync.get('enabled');
  applyDirection(enabled);
}

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'sync' && changes.enabled) {
    applyDirection(changes.enabled.newValue);
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== 'FLUXER_RTL_SET_ENABLED') return;

  applyDirection(Boolean(message.enabled));
  sendResponse({ enabled: isEnabled });
});

loadSetting();
})();
