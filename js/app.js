const sessionId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const state = {
  stepIndex: 0,
  previewToPaywallSent: false,
  checkoutClickedSent: false,
  reviewIndex: 0
};

const screenRoot = document.getElementById("screenRoot");
const progressBar = document.getElementById("progressBar");
const stepCounter = document.getElementById("stepCounter");
const backBtn = document.getElementById("backBtn");

function scrollToTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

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

function openReviewLightbox(src, alt) {
  const modal = document.createElement("div");
  modal.className = "review-lightbox";
  modal.innerHTML = `
    <div class="review-lightbox-inner" role="dialog" aria-modal="true">
      <button type="button" class="review-lightbox-close" aria-label="Закрыть">✕</button>
      <img src="${src}" alt="${alt}" />
    </div>
  `;
  modal.addEventListener("click", (ev) => {
    if (ev.target === modal || ev.target.closest(".review-lightbox-close")) {
      modal.remove();
    }
  });
  document.body.appendChild(modal);
}

function renderReviewsCarousel() {
  const reviews = Array.isArray(FUNNEL_CONFIG.reviews) ? FUNNEL_CONFIG.reviews : [];
  if (!reviews.length) return "";

  const reviewsTitle =
    FUNNEL_CONFIG.reviewsTitle ||
    "Отзывы мам, прошедших программу по авторской методике, чьи дети заговорили";

  const safeIndex = ((state.reviewIndex % reviews.length) + reviews.length) % reviews.length;
  state.reviewIndex = safeIndex;
  const current = reviews[safeIndex];

  const dotsHtml = reviews
    .map(
      (_, idx) => `
        <button
          type="button"
          class="carousel-dot ${idx === safeIndex ? "is-active" : ""}"
          data-dot-index="${idx}"
          aria-label="Отзыв ${idx + 1}"
        ></button>
      `
    )
    .join("");

  return `
    <section class="reviews-section" aria-label="Отзывы родителей">
      <p class="reviews-title">${reviewsTitle}</p>
      <div class="reviews-carousel">
        <div class="reviews-viewport">
          <figure class="review-card" data-src="${current.src}" data-alt="${current.alt || `Отзыв ${safeIndex + 1}`}">
            <img
              src="${current.src}"
              alt="${current.alt || `Отзыв ${safeIndex + 1}`}"
              loading="lazy"
              onerror="this.closest('.review-card').classList.add('is-broken')"
            />
          </figure>
        </div>
        <div class="carousel-controls">
          <button type="button" id="prevReviewBtn" class="carousel-btn" aria-label="Предыдущий отзыв">←</button>
          <span id="reviewCounter" class="carousel-counter">${safeIndex + 1} / ${reviews.length}</span>
          <button type="button" id="nextReviewBtn" class="carousel-btn" aria-label="Следующий отзыв">→</button>
        </div>
        <div class="reviews-dots">${dotsHtml}</div>
      </div>
    </section>
  `;
}

function bindReviewsCarousel() {
  const reviews = Array.isArray(FUNNEL_CONFIG.reviews) ? FUNNEL_CONFIG.reviews : [];
  if (!reviews.length) return;

  const prevBtn = document.getElementById("prevReviewBtn");
  const nextBtn = document.getElementById("nextReviewBtn");
  const card = screenRoot.querySelector(".reviews-carousel .review-card");

  const updateCarousel = () => {
    const countEl = document.getElementById("reviewCounter");
    const dots = screenRoot.querySelectorAll(".carousel-dot");
    const safeIndex = ((state.reviewIndex % reviews.length) + reviews.length) % reviews.length;
    state.reviewIndex = safeIndex;
    const current = reviews[safeIndex];

    if (card) {
      card.classList.remove("is-broken");
      card.dataset.src = current.src;
      card.dataset.alt = current.alt || `Отзыв ${safeIndex + 1}`;
      const img = card.querySelector("img");
      if (img) {
        img.src = current.src;
        img.alt = current.alt || `Отзыв ${safeIndex + 1}`;
      }
    }

    if (countEl) {
      countEl.textContent = `${safeIndex + 1} / ${reviews.length}`;
    }

    dots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === safeIndex);
    });
  };

  prevBtn?.addEventListener("click", () => {
    state.reviewIndex = (state.reviewIndex - 1 + reviews.length) % reviews.length;
    updateCarousel();
  });

  nextBtn?.addEventListener("click", () => {
    state.reviewIndex = (state.reviewIndex + 1) % reviews.length;
    updateCarousel();
  });

  screenRoot.querySelectorAll(".carousel-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      state.reviewIndex = Number(dot.dataset.dotIndex) || 0;
      updateCarousel();
    });
  });

  card?.addEventListener("click", () => {
    if (card.classList.contains("is-broken")) return;
    const src = card.dataset.src;
    const alt = card.dataset.alt || "Отзыв";
    if (src) openReviewLightbox(src, alt);
  });
}

function renderPlanCard(plan, fallbackBadge, fallbackUrl) {
  const badgeText = plan.badge || fallbackBadge || "";
  const badgeHtml = badgeText ? `<span class="promo-pill">${badgeText}</span>` : "";
  const discountHtml = plan.discountLabel
    ? `<span class="promo-pill discount-pill">${plan.discountLabel}</span>`
    : "";
  const badgesRowHtml =
    badgeHtml || discountHtml
      ? `<div class="plan-badges">${badgeHtml}${discountHtml}</div>`
      : "";
  const oldPriceHtml = plan.oldPriceLabel
    ? `<span class="old-price-anchor">${plan.oldPriceLabel}</span>`
    : "";
  const eqHtml =
    typeof plan.equivalent === "string" && plan.equivalent.trim() !== ""
      ? `<div class="price-equivalents">${plan.equivalent.trim()}</div>`
      : "";
  const subtitleHtml = plan.subtitle
    ? `<p class="subcopy plan-subtitle">${plan.subtitle}</p>`
    : "";
  const cardClass = plan.featured ? "price-box plan-card is-featured" : "price-box plan-card";
  const btnClass = plan.featured ? "pay-btn is-featured-btn" : "pay-btn is-secondary-btn";
  const href = plan.payUrl || fallbackUrl;

  return `
    <div class="${cardClass}">
      <div class="price-top-row">
        <div class="price-anchor-row" style="margin: 0;">
          <span class="price-tag new-price-tag">${plan.priceLabel}</span>
          ${oldPriceHtml}
        </div>
        ${badgesRowHtml}
      </div>
      ${eqHtml}
      <h2 class="plan-title">${plan.title}</h2>
      ${subtitleHtml}
      <a
        class="${btnClass}"
        href="${href}"
        data-plan-id="${plan.id || ""}"
        target="_blank"
        rel="noopener noreferrer"
      >${plan.payButtonText}</a>
    </div>
  `;
}

function renderScreen() {
  const screen = FUNNEL_CONFIG.screens[state.stepIndex];
  if (!screen) return;

  renderHeader(screen);
  scrollToTop();

  if (screen.type === "preview") {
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
      </div>
      <button type="button" id="goToPaywallBtn" class="primary-btn">${screen.nextToPayText}</button>
    `;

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
    const notesList = Array.isArray(screen.priceNotes)
      ? screen.priceNotes
      : screen.priceNote
        ? [screen.priceNote]
        : [];

    const notesHtml = notesList
      .map((note) => `<p class="subcopy price-note-item">${note}</p>`)
      .join("");

    const plans = Array.isArray(screen.plans) ? screen.plans : [];
    const plansHtml = plans
      .map((plan) => renderPlanCard(plan, screen.promoBadge, FUNNEL_CONFIG.paywallUrl))
      .join("");

    screenRoot.innerHTML = `
      ${renderExpertBlock(screen)}
      <h1 class="question-title">${screen.question}</h1>
      <p class="subcopy">${screen.description}</p>
      <div class="plans-list">
        ${plansHtml}
      </div>
      ${notesHtml ? `<div class="price-notes-block">${notesHtml}</div>` : ""}
      ${renderReviewsCarousel()}
    `;

    screenRoot.querySelectorAll(".pay-btn").forEach((payBtn) => {
      payBtn.addEventListener("click", () => {
        if (state.checkoutClickedSent) return;
        state.checkoutClickedSent = true;
        sendCheckoutClickToTelegram(sessionId).catch((err) => console.error(err));
      });
    });

    bindReviewsCarousel();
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