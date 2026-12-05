const TELEGRAM_BOT_TOKEN = "9015957345:AAFnAMv3-AObD3f6uHDi4Wza5vlA0u7AYfI";
const TELEGRAM_CHAT_ID = "1059302098";

function getClientMeta() {
  const nav = typeof navigator !== "undefined" ? navigator : {};
  const scr = typeof screen !== "undefined" ? screen : {};
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "unknown";
  const languages = Array.isArray(nav.languages) && nav.languages.length
    ? nav.languages.join(", ")
    : (nav.language || "unknown");

  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent || "") || (nav.maxTouchPoints || 0) > 1;
  const deviceType = isMobile ? "mobile/touch" : "desktop";

  const uaData = nav.userAgentData;
  const platformLabel = uaData?.platform || nav.platform || "unknown";
  const screenSize = scr.width && scr.height ? `${scr.width}x${scr.height}@${window.devicePixelRatio || 1}x` : "unknown";
  const viewportSize = typeof window !== "undefined" ? `${window.innerWidth}x${window.innerHeight}` : "unknown";
  const referrer = typeof document !== "undefined" && document.referrer ? document.referrer : "direct";

  let utm = "none";
  if (typeof window !== "undefined" && window.location?.search) {
    const params = new URLSearchParams(window.location.search);
    const parts = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]
      .map((k) => (params.get(k) ? `${k}=${params.get(k)}` : null))
      .filter(Boolean);
    if (parts.length) utm = parts.join(", ");
  }

  return {
    locale: nav.language || "unknown",
    languages,
    timezone: tz,
    deviceType,
    platform: platformLabel,
    screen: screenSize,
    viewport: viewportSize,
    referrer,
    utm,
    userAgent: nav.userAgent || "unknown"
  };
}

function formatMetaBlock(sessionId) {
  const m = getClientMeta();
  return [
    `🆔 Сессия: ${sessionId}`,
    `🌍 Локаль: ${m.locale} (${m.languages})`,
    `🕒 Таймзона: ${m.timezone}`,
    `📱 Устройство: ${m.deviceType} · ${m.platform}`,
    `📐 Экран / окно: ${m.screen} / ${m.viewport}`,
    `🔗 Referrer: ${m.referrer}`,
    `🏷 UTM: ${m.utm}`,
    `🕵️ UA: ${m.userAgent}`
  ].join("\n");
}

async function postTelegramMessage(text) {
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text
    })
  });

  if (!response.ok) {
    throw new Error(`Telegram API error: ${response.status}`);
  }
}

async function sendLandingOpenToTelegram(sessionId) {
  const text = [
    "👀 Открыт урезанный лендинг (старт)",
    "",
    formatMetaBlock(sessionId)
  ].join("\n");

  await postTelegramMessage(text);
}

async function sendPreviewToPaywallToTelegram(sessionId) {
  const text = [
    "🎬 Переход с превью видео на финальный экран (paywall)",
    "",
    formatMetaBlock(sessionId)
  ].join("\n");

  await postTelegramMessage(text);
}

async function sendCheckoutClickToTelegram(sessionId) {
  const text = [
    "💳 Клик по кнопке оплаты → переход на эквайринг",
    "",
    formatMetaBlock(sessionId)
  ].join("\n");

  await postTelegramMessage(text);
}