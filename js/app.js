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
          <div class="reviews-header">
            <p class="reviews-title">${reviewsTitle}</p>
            <div class="reviews-controls">
              <button type="button" id="prevReviewBtn" class="review-nav-btn" aria-label="Предыдущий отзыв">‹</button>
              <span id="reviewCounter" class="review-counter">1 / ${reviews.length}</span>
              <button type="button" id="nextReviewBtn" class="review-nav-btn" aria-label="Следующий отзыв">›</button>
            </div>
          </div>
          <div id="reviewsTrack" class="reviews-track">
            ${reviews
              .map(
                (item, idx) => `
              <figure class="review-card" data-review-index="${idx}">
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
          <div id="reviewDots" class="review-dots">
            ${reviews
              .map(
                (_, idx) =>
                  `<button type="button" class="review-dot ${idx === 0 ? "active" : ""}" data-dot-index="${idx}" aria-label="Отзыв ${idx + 1}"></button>`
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

    let activeReviewIdx = 0;
    const track = document.getElementById("reviewsTrack");
    const counterEl = document.getElementById("reviewCounter");
    const prevBtn = document.getElementById("prevReviewBtn");
    const nextBtn = document.getElementById("nextReviewBtn");
    const dots = Array.from(screenRoot.querySelectorAll(".review-dot"));
    const cards = Array.from(screenRoot.querySelectorAll(".review-card"));

    function setActiveReview(index, scrollSmooth = true) {
      if (!cards.length) return;
      const clamped = Math.max(0, Math.min(cards.length - 1, index));
      activeReviewIdx = clamped;

      if (counterEl) {
        counterEl.textContent = `${clamped + 1} / ${cards.length}`;
      }
      dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === clamped);
      });
      if (track && cards[clamped]) {
        track.scrollTo({
          left: cards[clamped].offsetLeft - track.offsetLeft,
          behavior: scrollSmooth ? "smooth" : "auto"
        });
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => setActiveReview(activeReviewIdx - 1));
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => setActiveReview(activeReviewIdx + 1));
    }
    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        setActiveReview(Number(dot.dataset.dotIndex || 0));
      });
    });

    if (track && cards.length) {
      let scrollTimer = null;
      track.addEventListener(
        "scroll",
        () => {
          clearTimeout(scrollTimer);
          scrollTimer = setTimeout(() => {
            const currentLeft = track.scrollLeft;
            let closestIdx = 0;
            let minDiff = Infinity;
            cards.forEach((card, idx) => {
              const diff = Math.abs(card.offsetLeft - track.offsetLeft - currentLeft);
              if (diff < minDiff) {
                minDiff = diff;
                closestIdx = idx;
              }
            });
            activeReviewIdx = closestIdx;
            if (counterEl) {
              counterEl.textContent = `${closestIdx + 1} / ${cards.length}`;
            }
            dots.forEach((dot, i) => {
              dot.classList.toggle("active", i === closestIdx);
            });
          }, 80);
        },
        { passive: true }
      );
    }

    cards.forEach((card) => {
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
        const closeModal = () => modal.remove();
        modal.addEventListener("click", (ev) => {
          if (ev.target === modal || ev.target.closest(".review-lightbox-close")) {
            closeModal();
          }
        });
        document.body.appendChild(modal);
      });
    });

    requestAnimationFrame(() => setActiveReview(0, false));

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