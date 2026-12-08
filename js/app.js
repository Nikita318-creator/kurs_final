const sessionId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const state = {
  stepIndex: 0,
  previewToPaywallSent: false,
  checkoutClickedSent: false
};

const screenRoot = document.getElementById("screenRoot");
const progressBar = document.getElementById("progressBar");
const stepCounter = document.getElementById("stepCounter");
const backBtn = document.getElementById("backBtn");

function renderHeader(screen) {
  const total = FUNNEL_CONFIG.screens.length;
  stepCounter.textContent = `${screen.id} / ${total}`;
  progressBar.style.width = `${(screen.id / total) * 100}%`;
  backBtn.disabled = state.stepIndex === 0;
}

function renderExpertBlock(screen) {
  return `
    <div class="expert-header">
      <img
        class="expert-photo"
        src="${screen.photo}"
        alt="Эксперт-дефектолог"
        onerror="this.style.display='none'"
      />
      <div class="quote-bubble">${screen.quote}</div>
    </div>
  `;
}

function renderScreen() {
  const screen = FUNNEL_CONFIG.screens[state.stepIndex];
  renderHeader(screen);

  if (screen.type === "preview") {
    const reviews = FUNNEL_CONFIG.reviews || [];
    const reviewsTitle =
      FUNNEL_CONFIG.reviewsTitle ||
      "Отзывы мам, прошедших программу по авторской методике, чьи дети заговорили";

    const reviewsHtml = reviews.length
      ? `
        <div class="reviews-section" aria-label="Отзывы родителей">
          <p class="reviews-title">${reviewsTitle}</p>
          <div class="reviews-list">
            ${reviews
              .map(
                (item, idx) => `
              <figure class="review-card">
                <img
                  src="${item.src}"
                  alt="${item.alt || `Отзыв ${idx + 1}`}"
                  loading="lazy"
                  onerror="this.closest('.review-card').classList.add('is-broken')"
                />
              </figure>
            `
              )
              .join("")}
          </div>
        </div>
      `
      : "";

    const videosHtml = FUNNEL_CONFIG.demoVideos
      .map(
        (v) => `
        <div>
          <p class="subcopy" style="color: var(--text); margin-bottom: 6px;">${v.title}</p>
          <iframe class="demo-video-frame" src="${v.url}" allowfullscreen loading="lazy"></iframe>
        </div>
      `
      )
      .join("");

    screenRoot.innerHTML = `
      ${renderExpertBlock(screen)}
      <h1 class="question-title">${screen.question}</h1>
      <p class="subcopy">${screen.description}</p>
      <div id="demoContainer" class="demo-box">
        ${videosHtml}
        ${reviewsHtml}
      </div>
      <button type="button" id="goToPaywallBtn" class="primary-btn">${screen.nextToPayText}</button>
    `;

    screenRoot.querySelectorAll(".review-card").forEach((card) => {
      card.addEventListener("click", () => {
        const img = card.querySelector("img");
        if (!img || card.classList.contains("is-broken")) return;
        const modal = document.createElement("div");
        modal.className = "review-lightbox";
        modal.innerHTML = `
          <div class="review-lightbox-inner" role="dialog" aria-modal="true">
            <button type="button" class="review-lightbox-close" aria-label="Закрыть">✕</button>
            <img src="${img.src}" alt="${img.alt}" />
          </div>
        `;
        modal.addEventListener("click", (ev) => {
          if (ev.target === modal || ev.target.closest(".review-lightbox-close")) {
            modal.remove();
          }
        });
        document.body.appendChild(modal);
      });
    });

    document.getElementById("goToPaywallBtn").addEventListener("click", () => {
      if (!state.previewToPaywallSent) {
        state.previewToPaywallSent = true;
        sendPreviewToPaywallToTelegram(sessionId).catch((err) => console.error(err));
      }
      state.stepIndex += 1;
      renderScreen();
    });
    return;
  }

  if (screen.type === "paywall") {
    const equivalentsHtml = (screen.priceEquivalents || [])
      .map((line) => `<div>${line}</div>`)
      .join("");

    const notesList = Array.isArray(screen.priceNotes)
      ? screen.priceNotes
      : screen.priceNote
        ? [screen.priceNote]
        : [];

    const notesHtml = notesList
      .map((note) => `<p class="subcopy price-note-item">${note}</p>`)
      .join("");

    screenRoot.innerHTML = `
      ${renderExpertBlock(screen)}
      <h1 class="question-title">${screen.question}</h1>
      <p class="subcopy">${screen.description}</p>
      <div class="price-box">
        <div class="price-top-row">
          <span class="subcopy">${screen.priceHeader || "Стоимость полного доступа"}</span>
          ${screen.promoBadge ? `<span class="promo-pill">${screen.promoBadge}</span>` : ""}
        </div>
        <div class="price-anchor-row">
          <span class="price-tag new-price-tag">${screen.priceLabel}</span>
          ${screen.oldPriceLabel ? `<span class="old-price-anchor">${screen.oldPriceLabel}</span>` : ""}
        </div>
        ${equivalentsHtml ? `<div class="price-equivalents">${equivalentsHtml}</div>` : ""}
        ${notesHtml}
      </div>
      <a class="pay-btn" href="${FUNNEL_CONFIG.paywallUrl}" target="_blank" rel="noopener noreferrer">${screen.payButtonText}</a>
    `;

    const payBtn = screenRoot.querySelector(".pay-btn");
    if (payBtn) {
      payBtn.addEventListener("click", () => {
        if (state.checkoutClickedSent) return;
        state.checkoutClickedSent = true;
        sendCheckoutClickToTelegram(sessionId).catch((err) => console.error(err));
      });
    }
  }
}

backBtn.addEventListener("click", () => {
  if (state.stepIndex > 0) {
    state.stepIndex -= 1;
    renderScreen();
  }
});

sendLandingOpenToTelegram(sessionId).catch((err) => console.error(err));
renderScreen();