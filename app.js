/**
 * Ukiyo Cuadro // 2026 — BSEMC 4A Journals
 * Hero + Floating Pill Layout with 3D Angled Carousel & Spotlight Animations
 */
(function () {
  const rawClassmates = Array.isArray(window.UKIYOCUADRO_CLASSMATES)
    ? window.UKIYOCUADRO_CLASSMATES
    : [];

  // Ensure strict A–Z surname ordering
  const classmates = [...rawClassmates].sort((a, b) =>
    a.name.localeCompare(b.name, "en", { sensitivity: "base" })
  );

  const state = {
    filter: "all", // 'all' | 'published' | 'pending'
    search: "",
    view: "crate", // 'crate' | 'grid'
    activeIndex: 0,
    lastSpotlightId: null,
    modalStudentId: null,
    readerMode: "embed", // 'embed' | 'preview3d'
    book3dPage: 0,
    mobileHintDismissed: false
  };

  // DOM References
  const appShell = document.getElementById("app-shell");
  const navCubeSlot = document.getElementById("nav-cube-slot");
  const heroCubeSlot = document.getElementById("hero-cube-slot");
  const exploreBtn = document.getElementById("explore-btn");
  const searchInput = document.getElementById("search-input");
  const filterPills = Array.from(document.querySelectorAll(".filter-pill"));
  const viewCrateBtn = document.getElementById("view-crate-btn");
  const viewGridBtn = document.getElementById("view-grid-btn");

  const crateStage = document.getElementById("crate-stage");
  const crateViewport = document.getElementById("crate-viewport");
  const collectionEl = document.getElementById("journal-collection");
  const shelfPrevBtn = document.getElementById("shelf-prev");
  const shelfNextBtn = document.getElementById("shelf-next");
  const azRail = document.getElementById("az-rail");
  const spotlightSection = document.getElementById("spotlight-section");
  const emptyState = document.getElementById("empty-state");
  const resetFiltersBtn = document.getElementById("reset-filters-btn");

  const toolbarIndex = document.getElementById("toolbar-index");
  const toolbarName = document.getElementById("toolbar-name");
  const readoutIndex = document.getElementById("readout-index");
  const readoutName = document.getElementById("readout-name");
  const readabilityBadge = document.getElementById("readability-badge");

  // Modal DOM
  const modal = document.getElementById("reader-modal");
  const flipbookContainer = document.getElementById("flipbook-container");
  const storyProgressBar = document.getElementById("story-progress-bar");
  const modalIndex = document.getElementById("modal-index");
  const modalStudentName = document.getElementById("modal-student-name");
  const readerModeSwitch = document.getElementById("reader-mode-switch");
  const modeButtons = Array.from(document.querySelectorAll(".mode-btn"));
  const modalFullscreenBtn = document.getElementById("modal-fullscreen-btn");
  const modalExternalLink = document.getElementById("modal-external-link");
  const modalPrevBtn = document.getElementById("modal-prev-btn");
  const modalNextBtn = document.getElementById("modal-next-btn");
  const modalCloseBtn = document.getElementById("modal-close-btn");

  const embedFrameWrap = document.getElementById("embed-frame-wrap");
  const iframeLoading = document.getElementById("iframe-loading");
  const flipbookIframe = document.getElementById("flipbook-iframe");
  const mobileReaderHint = document.getElementById("mobile-reader-hint");
  const mobileHintNewTab = document.getElementById("mobile-hint-newtab");
  const mobileHintDismiss = document.getElementById("mobile-hint-dismiss");

  const preview3dWrap = document.getElementById("preview3d-wrap");
  const book3dStage = document.getElementById("book3d-stage");
  const book3dEl = document.getElementById("book3d");
  const bottomFlipBar = document.getElementById("bottom-flip-bar");
  const flipPromptBtn = document.getElementById("flip-prompt-btn");
  const book3dPrev = document.getElementById("book3d-prev");
  const book3dNext = document.getElementById("book3d-next");
  const book3dCounter = document.getElementById("book3d-counter");

  const pendingStage = document.getElementById("pending-stage");
  const pendingMonogram = document.getElementById("pending-monogram");
  const pendingName = document.getElementById("pending-name");
  const jumpNextPublishedBtn = document.getElementById("jump-next-published-btn");

  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  // === HELPERS ===
  function normalizeText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function getMonogram(name) {
    const parts = name.split(",");
    const surname = (parts[0] || "").trim();
    const initials = (parts[1] || "").trim().replace(/[^A-Za-z]/g, "");
    const firstLetter = surname.charAt(0) || "U";
    const secondLetter = initials.charAt(0) || surname.charAt(1) || "C";
    return (firstLetter + secondLetter).toUpperCase();
  }

  function getFlipbookCoverUrl(url) {
    if (!url) return null;
    const base = url.split("#")[0].replace(/\/+$/, "");
    return `${base}/files/shot.jpg`;
  }

  function getFilteredClassmates() {
    const query = normalizeText(state.search.trim());
    return classmates.filter((item) => {
      if (state.filter === "published" && !item.url) return false;
      if (state.filter === "pending" && item.url) return false;
      if (!query) return true;

      const normName = normalizeText(item.name);
      if (query.length === 1 && /^[a-z]$/.test(query)) {
        return normName.startsWith(query);
      }
      return normName.includes(query) || item.id.includes(query);
    });
  }

  // === 7-CUBE ISOMETRIC SVG EMBLEM ===
  function createSevenCubeLogoSVG(idPrefix, interactive) {
    const cx = 140;
    const cy = 138;
    const orbitDist = 66;

    function cubeMarkup(x, y, r, isCenter, cls) {
      const dx = r * 0.866;
      const dy = r * 0.5;
      const topPts = `${x},${y - r} ${x + dx},${y - dy} ${x},${y} ${x - dx},${y - dy}`;
      const leftPts = `${x - dx},${y - dy} ${x},${y} ${x},${y + r} ${x - dx},${y + dy}`;
      const rightPts = `${x},${y} ${x + dx},${y - dy} ${x + dx},${y + dy} ${x},${y + r}`;
      const topFill = isCenter ? `url(#${idPrefix}-center-top)` : `url(#${idPrefix}-orbit-top)`;
      const leftFill = isCenter ? `url(#${idPrefix}-center-left)` : `url(#${idPrefix}-orbit-left)`;
      const rightFill = `url(#${idPrefix}-lit-right)`;

      return `
        <g class="${cls}">
          <polygon points="${topPts}" fill="${topFill}" stroke="#FFF3B0" stroke-width="1.5" stroke-linejoin="round" />
          <polygon points="${leftPts}" fill="${leftFill}" stroke="#FFD166" stroke-width="1.5" stroke-linejoin="round" />
          <polygon points="${rightPts}" fill="${rightFill}" stroke="#FFF3B0" stroke-width="1.5" stroke-linejoin="round" />
        </g>
      `;
    }

    const anglesDeg = [-90, -150, -30, 150, 30, 90];
    const orbitMarkup = anglesDeg.map((deg, idx) => {
      const rad = (deg * Math.PI) / 180;
      const x = +(cx + Math.cos(rad) * orbitDist).toFixed(1);
      const y = +(cy + Math.sin(rad) * orbitDist).toFixed(1);
      const cls = interactive ? `cube-orbit cube-orbit-${idx + 1}` : "";
      return { deg, markup: cubeMarkup(x, y, 22, false, cls) };
    });

    const backOrbits = orbitMarkup.filter((o) => o.deg < 0).map((o) => o.markup).join("");
    const frontOrbits = orbitMarkup.filter((o) => o.deg > 0).map((o) => o.markup).join("");
    const centerCube = cubeMarkup(cx, cy, 31, true, "cube-center");

    return `
      <svg viewBox="0 0 280 276" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="${idPrefix}-center-top" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FF4D79" />
            <stop offset="100%" stop-color="#E11D48" />
          </linearGradient>
          <linearGradient id="${idPrefix}-center-left" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#9D4EDD" />
            <stop offset="100%" stop-color="#241042" />
          </linearGradient>
          <linearGradient id="${idPrefix}-orbit-top" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#9D4EDD" />
            <stop offset="100%" stop-color="#6B21A8" />
          </linearGradient>
          <linearGradient id="${idPrefix}-orbit-left" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#6B21A8" />
            <stop offset="100%" stop-color="#140926" />
          </linearGradient>
          <linearGradient id="${idPrefix}-lit-right" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FFF3B0" />
            <stop offset="35%" stop-color="#FFD166" />
            <stop offset="100%" stop-color="#FF9E00" />
          </linearGradient>
        </defs>
        ${backOrbits}
        ${centerCube}
        ${frontOrbits}
      </svg>
    `;
  }

  // === RENDER COLLECTION & A–Z RAIL ===
  function renderCounts() {
    const publishedCount = classmates.filter((c) => Boolean(c.url)).length;
    const pendingCount = classmates.length - publishedCount;
    const allEl = document.getElementById("count-all");
    const pubEl = document.getElementById("count-published");
    const penEl = document.getElementById("count-pending");
    const heroMetaEl = document.getElementById("hero-meta-text");
    if (allEl) allEl.textContent = classmates.length;
    if (pubEl) pubEl.textContent = publishedCount;
    if (penEl) penEl.textContent = pendingCount;
    if (heroMetaEl) {
      heroMetaEl.textContent = `A–Z • ${classmates.length} Journals • ${publishedCount} Live Flipbooks`;
    }
  }

  function nudgePendingBadge() {
    readabilityBadge.classList.remove("is-nudged");
    void readabilityBadge.offsetWidth;
    readabilityBadge.classList.add("is-nudged");
  }

  function renderCards() {
    const list = getFilteredClassmates();
    collectionEl.innerHTML = "";
    azRail.innerHTML = "";

    if (list.length === 0) {
      crateStage.classList.add("hidden");
      spotlightSection.classList.add("hidden");
      emptyState.classList.remove("hidden");
      if (toolbarIndex) toolbarIndex.textContent = "--";
      if (toolbarName) toolbarName.textContent = "NO MATCHES";
      return;
    }

    crateStage.classList.remove("hidden");
    spotlightSection.classList.remove("hidden");
    emptyState.classList.add("hidden");

    const fragment = document.createDocumentFragment();
    const railFragment = document.createDocumentFragment();

    list.forEach((student, idx) => {
      const isLive = Boolean(student.url);
      const monogram = getMonogram(student.name);
      const coverUrl = getFlipbookCoverUrl(student.url);

      const card = document.createElement("article");
      card.className = "journal-card";
      card.dataset.id = student.id;
      card.dataset.index = String(idx);
      card.dataset.aura = student.aura;
      card.dataset.ready = isLive ? "true" : "false";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute(
        "aria-label",
        `${student.id} ${student.name}, ${isLive ? "Ready to Read — Click Journal" : "Journal Not Yet Uploaded"}`
      );

      card.innerHTML = `
        <span class="active-ink-ring" aria-hidden="true"></span>
        <span class="book-spine-sheen" aria-hidden="true"></span>
        ${
          coverUrl
            ? `<img class="journal-cover-img" src="${coverUrl}" alt="${student.name} Seminars and Field Studies Journal cover" loading="lazy" />`
            : ""
        }
        <div class="card-cover-fallback" aria-hidden="${coverUrl ? "true" : "false"}">
          <div class="fallback-top">
            <span class="card-index">${student.id}</span>
            <span class="fallback-status">${isLive ? "COVER PENDING" : "COMING SOON"}</span>
          </div>
          <div class="fallback-center">
            <div class="charm-iso-frame">
              <span class="charm-monogram">${monogram}</span>
            </div>
          </div>
          <div class="fallback-identity">
            <h3 class="student-name">${student.name}</h3>
            <p class="student-subtitle">Seminars &amp; Field Studies Journal</p>
          </div>
        </div>
      `;

      const coverImgs = card.querySelectorAll(".journal-cover-img");
      coverImgs.forEach((img) => {
        if (img.complete && img.naturalWidth > 0) {
          card.classList.add("has-cover-img");
        }
        img.addEventListener("load", () => {
          card.classList.add("has-cover-img");
        });
        img.addEventListener("error", () => {
          card.classList.remove("has-cover-img");
          img.style.display = "none";
        });
      });

      // Subtle 3D tilt on desktop hover (skip touch so taps stay crisp)
      card.addEventListener("pointermove", (e) => {
        if (!isLive || reduceMotionQuery.matches || isPointerDown || e.pointerType === "touch") return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rotateY = (x * 10).toFixed(2);
        const rotateX = (-y * 10).toFixed(2);
        if (state.view === "grid") {
          card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        } else if (card.classList.contains("is-centered")) {
          card.dataset.tiltX = rotateX;
          card.dataset.tiltY = rotateY;
          updateCenteredCard();
        }
      });

      card.addEventListener("pointerleave", () => {
        if (state.view === "grid") {
          card.style.transform = "";
        } else {
          delete card.dataset.tiltX;
          delete card.dataset.tiltY;
          updateCenteredCard();
        }
      });

      card.addEventListener("click", () => {
        if (didDragRecently) return;
        if (isLive) {
          openModalById(student.id);
        } else if (state.view === "grid" || card.classList.contains("is-centered")) {
          openModalById(student.id);
        } else {
          scrollToCardIndex(idx);
          nudgePendingBadge();
        }
      });

      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (isLive || state.view === "grid" || card.classList.contains("is-centered")) {
            openModalById(student.id);
          } else {
            scrollToCardIndex(idx);
            nudgePendingBadge();
          }
        }
      });

      fragment.appendChild(card);

      const surnameInitial = student.name.charAt(0).toUpperCase();
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `az-chip ${isLive ? "is-live" : ""}`;
      chip.dataset.index = String(idx);
      chip.title = `${student.id} — ${student.name}`;
      chip.innerHTML = `<span class="az-dot" aria-hidden="true"></span><span>${student.id} ${surnameInitial}</span>`;
      chip.addEventListener("click", () => scrollToCardIndex(idx));
      railFragment.appendChild(chip);
    });

    collectionEl.appendChild(fragment);
    azRail.appendChild(railFragment);

    state.activeIndex = Math.min(state.activeIndex, list.length - 1);
    updateActiveIndicators(state.activeIndex, list);
    if (state.view === "crate") {
      requestAnimationFrame(() => updateCenteredCard());
    }
  }

  // === HORIZONTAL 3D CAROUSEL SCROLL & CONTINUOUS COVER-FLOW PHYSICS ===
  let scrollTicking = false;
  let didDragRecently = false;
  let targetScrollLeft = 0;
  let glideRafId = null;

  function clampScroll(val) {
    const maxScroll = Math.max(0, (crateViewport.scrollWidth || 0) - crateViewport.clientWidth);
    if (maxScroll === 0) return Math.max(0, val);
    return Math.max(0, Math.min(maxScroll, val));
  }

  function startGlideTo(nextTarget) {
    targetScrollLeft = clampScroll(nextTarget);
    if (reduceMotionQuery.matches) {
      crateViewport.scrollLeft = targetScrollLeft;
      updateCenteredCard();
      return;
    }
    if (glideRafId !== null) return;

    function stepGlide() {
      const current = crateViewport.scrollLeft;
      const diff = targetScrollLeft - current;
      if (Math.abs(diff) < 0.6) {
        crateViewport.scrollLeft = targetScrollLeft;
        glideRafId = null;
        updateCenteredCard();
        return;
      }
      crateViewport.scrollLeft = current + diff * 0.16;
      updateCenteredCard();
      glideRafId = requestAnimationFrame(stepGlide);
    }

    glideRafId = requestAnimationFrame(stepGlide);
  }

  function stopGlide() {
    if (glideRafId !== null) {
      cancelAnimationFrame(glideRafId);
      glideRafId = null;
    }
  }

  function updateActiveIndicators(index, list) {
    const activeStudent = list[index] || list[0];
    if (!activeStudent) return;
    state.activeIndex = index;

    const changed = state.lastSpotlightId !== activeStudent.id;
    state.lastSpotlightId = activeStudent.id;

    if (toolbarIndex) toolbarIndex.textContent = `#${activeStudent.id}`;
    if (toolbarName) toolbarName.textContent = activeStudent.name;
    readoutIndex.textContent = `#${activeStudent.id}`;
    readoutName.textContent = activeStudent.name;
    if (changed && !reduceMotionQuery.matches) {
      readoutName.classList.remove("is-animating");
      requestAnimationFrame(() => readoutName.classList.add("is-animating"));
    }

    const isReady = Boolean(activeStudent.url);
    readabilityBadge.classList.toggle("is-ready", isReady);
    readabilityBadge.classList.toggle("is-pending", !isReady);
    readabilityBadge.textContent = isReady
      ? "✦ READY TO READ — CLICK JOURNAL"
      : "⏳ JOURNAL NOT YET UPLOADED";

    const cards = collectionEl.querySelectorAll(".journal-card");
    cards.forEach((c, i) => {
      c.classList.toggle("is-centered", i === index);
      if (i !== index) {
        delete c.dataset.tiltX;
        delete c.dataset.tiltY;
      }
    });

    const chips = azRail.querySelectorAll(".az-chip");
    chips.forEach((chip, i) => chip.classList.toggle("is-active", i === index));
  }

  function updateCenteredCard() {
    if (state.view !== "crate") return;
    const list = getFilteredClassmates();
    const cards = Array.from(collectionEl.querySelectorAll(".journal-card"));
    if (!cards.length) return;

    // Use untransformed layout coordinates (offsetLeft / offsetWidth) so transforms never cause jitter loops
    const vpCenter = crateViewport.scrollLeft + crateViewport.clientWidth / 2;
    const step = (cards[0].offsetWidth || 268) + 20;

    let closestIdx = 0;
    let closestDist = Infinity;

    cards.forEach((card, idx) => {
      const cardCenter = card.offsetLeft + (card.offsetWidth || 268) / 2;
      const delta = cardCenter - vpCenter;
      const absDelta = Math.abs(delta);
      if (absDelta < closestDist) {
        closestDist = absDelta;
        closestIdx = idx;
      }

      if (!reduceMotionQuery.matches) {
        const norm = Math.max(-1.6, Math.min(1.6, delta / step));
        const absNorm = Math.min(1, Math.abs(norm));
        const smooth = absNorm * absNorm * (3 - 2 * absNorm); // 0 at center, 1 off-center
        const focus = 1 - smooth; // 1 at center, 0 off-center

        const scale = 0.89 + focus * 0.21;
        const ty = -10 * focus;
        const rotZ = -8.5 * smooth;
        const rotY = 18 * Math.sin(norm * (Math.PI * 0.5));
        const tiltX = Number(card.dataset.tiltX || 0) * focus;
        const tiltY = Number(card.dataset.tiltY || 0) * focus;

        card.style.transform = `perspective(1200px) translateY(${ty.toFixed(1)}px) rotateZ(${rotZ.toFixed(2)}deg) rotateY(${(rotY + tiltY).toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;

        const isReady = card.dataset.ready === "true";
        card.style.opacity = (isReady ? 0.84 + focus * 0.16 : 0.54 + focus * 0.22).toFixed(3);
      } else {
        card.style.transform = "";
        card.style.opacity = "";
      }
    });

    updateActiveIndicators(closestIdx, list);
  }

  function scrollToCardIndex(idx) {
    const list = getFilteredClassmates();
    const cards = collectionEl.querySelectorAll(".journal-card");
    const target = cards[idx];
    if (!target) return;

    if (state.view === "grid") {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      updateActiveIndicators(idx, list);
      return;
    }

    const left =
      target.offsetLeft - crateViewport.clientWidth / 2 + (target.offsetWidth || 268) / 2;
    startGlideTo(left);
  }

  readabilityBadge.addEventListener("click", () => {
    const list = getFilteredClassmates();
    const activeStudent = list[state.activeIndex];
    if (activeStudent && activeStudent.url) {
      openModalById(activeStudent.id);
    } else {
      nudgePendingBadge();
    }
  });

  crateViewport.addEventListener("scroll", () => {
    if (glideRafId !== null || scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      updateCenteredCard();
      scrollTicking = false;
    });
  }, { passive: true });

  crateViewport.addEventListener("wheel", (e) => {
    if (state.view !== "crate") return;
    const primaryDelta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (primaryDelta !== 0) {
      e.preventDefault();
      const base = glideRafId !== null ? targetScrollLeft : crateViewport.scrollLeft;
      startGlideTo(base + primaryDelta * 1.1);
    }
  }, { passive: false });

  let isPointerDown = false;
  let dragStartX = 0;
  let dragStartScroll = 0;
  let lastDragX = 0;
  let dragVelocity = 0;

  crateViewport.addEventListener("pointerdown", (e) => {
    if (state.view !== "crate" || e.button !== 0 || e.pointerType === "touch") return;
    stopGlide();
    isPointerDown = true;
    didDragRecently = false;
    dragStartX = e.clientX;
    lastDragX = e.clientX;
    dragVelocity = 0;
    dragStartScroll = crateViewport.scrollLeft;
    crateViewport.classList.add("is-dragging");
  });

  window.addEventListener("pointermove", (e) => {
    if (!isPointerDown) return;
    const dx = e.clientX - dragStartX;
    dragVelocity = e.clientX - lastDragX;
    lastDragX = e.clientX;
    if (Math.abs(dx) > 10) {
      didDragRecently = true;
      crateViewport.scrollLeft = clampScroll(dragStartScroll - dx);
      targetScrollLeft = crateViewport.scrollLeft;
      updateCenteredCard();
    }
  });

  window.addEventListener("pointerup", () => {
    if (!isPointerDown) return;
    isPointerDown = false;
    crateViewport.classList.remove("is-dragging");
    if (Math.abs(dragVelocity) > 1.5) {
      startGlideTo(crateViewport.scrollLeft - dragVelocity * 8);
    }
    if (didDragRecently) {
      setTimeout(() => {
        didDragRecently = false;
      }, 60);
    }
  });

  window.addEventListener("resize", () => {
    if (state.view === "crate") {
      requestAnimationFrame(() => updateCenteredCard());
    }
  }, { passive: true });

  shelfPrevBtn.addEventListener("click", () => {
    scrollToCardIndex(Math.max(0, state.activeIndex - 1));
  });

  shelfNextBtn.addEventListener("click", () => {
    const list = getFilteredClassmates();
    scrollToCardIndex(Math.min(list.length - 1, state.activeIndex + 1));
  });

  // === VIEW SWITCH (SHELF VS GRID) ===
  function setViewMode(view) {
    state.view = view;
    const isGrid = view === "grid";
    stopGlide();
    crateStage.classList.toggle("is-grid", isGrid);
    viewCrateBtn.classList.toggle("is-active", !isGrid);
    viewGridBtn.classList.toggle("is-active", isGrid);
    if (isGrid) {
      collectionEl.querySelectorAll(".journal-card").forEach((c) => {
        c.style.transform = "";
        c.style.opacity = "";
      });
    } else {
      requestAnimationFrame(() => scrollToCardIndex(state.activeIndex));
    }
  }

  viewCrateBtn.addEventListener("click", () => setViewMode("crate"));
  viewGridBtn.addEventListener("click", () => setViewMode("grid"));

  // === FILTERS & SEARCH ===
  function resetShelfScroll() {
    stopGlide();
    targetScrollLeft = 0;
    if (state.view === "crate") {
      crateViewport.scrollLeft = 0;
      requestAnimationFrame(() => updateCenteredCard());
    }
  }

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      state.filter = pill.dataset.filter;
      filterPills.forEach((p) => p.classList.toggle("is-active", p === pill));
      state.activeIndex = 0;
      renderCards();
      resetShelfScroll();
    });
  });

  searchInput.addEventListener("input", () => {
    state.search = searchInput.value;
    state.activeIndex = 0;
    renderCards();
    resetShelfScroll();
  });

  resetFiltersBtn.addEventListener("click", () => {
    state.filter = "all";
    state.search = "";
    searchInput.value = "";
    filterPills.forEach((p) =>
      p.classList.toggle("is-active", p.dataset.filter === "all")
    );
    renderCards();
  });

  // === FOCUSED FLIPBOOK READER STAGE ===
  function buildStoryProgressBar(activeId) {
    storyProgressBar.innerHTML = "";
    const frag = document.createDocumentFragment();
    classmates.forEach((student) => {
      const seg = document.createElement("button");
      seg.type = "button";
      seg.className = `story-segment ${student.url ? "is-live" : ""} ${
        student.id === activeId ? "is-active" : ""
      }`;
      seg.title = `#${student.id} ${student.name}`;
      seg.setAttribute("aria-label", `Jump to #${student.id} ${student.name}`);
      seg.addEventListener("click", () => openModalById(student.id));
      frag.appendChild(seg);
    });
    storyProgressBar.appendChild(frag);
  }

  function render3DBookPreview(student) {
    state.book3dPage = 0;
    const sheets = [
      {
        frontKicker: `BATCH BSEMC 4A // ENTRY #${student.id}`,
        frontTitle: student.name,
        frontBody: "Seminars & Field Studies Journal. Click edges or drag corners to flip through the pages.",
        frontFooterLeft: "PAGE 01",
        frontFooterRight: "CLICK TO FLIP →",
        backKicker: "INSIDE COVER",
        backTitle: "Archive Metadata",
        backBody: `Compiled in Ukiyo Cuadro — BSEMC 4A Journals. Indexed alphabetically (A–Z) under entry #${student.id}.`,
        backFooterLeft: "PAGE 02",
        backFooterRight: student.aura.toUpperCase() + " AURA"
      },
      {
        frontKicker: "SECTION 01 // SEMINARS & FIELD STUDIES",
        frontTitle: "Industry Immersion",
        frontBody: "Captures studio visits, seminar talks, production workflows, and creative technology insights gathered during BSEMC 4A Seminars & Field Studies.",
        frontFooterLeft: "PAGE 03",
        frontFooterRight: "FLIP FORWARD →",
        backKicker: "SECTION 02 // SEMINAR NOTES",
        backTitle: "Workshops & Talks",
        backBody: "Reflects on guest speaker sessions, multimedia design demonstrations, and collaborative team takeaways.",
        backFooterLeft: "PAGE 04",
        backFooterRight: "2026 EDITION"
      },
      {
        frontKicker: "SECTION 03 // REFLECTION",
        frontTitle: "Personal Milestones",
        frontBody: "Synthesizes key learnings into practical takeaways for thesis work and future media production.",
        frontFooterLeft: "PAGE 05",
        frontFooterRight: "FLIP FORWARD →",
        backKicker: "SECTION 04 // VISUAL LOG",
        backTitle: "Highlights & Moments",
        backBody: "Curated snapshots, annotations, and reflections preserved inside the full FlipHTML5 publication.",
        backFooterLeft: "PAGE 06",
        backFooterRight: "BSEMC 4A"
      },
      {
        frontKicker: "FULL PUBLICATION",
        frontTitle: "Read Full FlipHTML5 Issue",
        frontBody: student.url
          ? "Ready to view the complete FlipHTML5 pages? Switch to 'FlipHTML5 Live' above or open a direct FlipHTML5 tab."
          : "This Seminars & Field Studies Journal is currently pending upload.",
        frontFooterLeft: "PAGE 07",
        frontFooterRight: "END OF PREVIEW",
        backKicker: "COLOPHON",
        backTitle: "Ukiyo Cuadro // 2026",
        backBody: "Batch BSEMC 4A • Floating World Frame Journal Archive.",
        backFooterLeft: "PAGE 08",
        backFooterRight: `#${student.id}`
      }
    ];

    const coverUrl = getFlipbookCoverUrl(student.url);

    book3dEl.innerHTML = "";
    sheets.forEach((data, idx) => {
      const sheet = document.createElement("div");
      sheet.className = "book3d-sheet";
      sheet.style.zIndex = String(sheets.length - idx);
      const frontCoverImg =
        idx === 0 && coverUrl
          ? `<img class="sheet-cover-img" src="${coverUrl}" alt="${student.name} cover" onload="if(this.nextElementSibling)this.nextElementSibling.style.display='none'" onerror="this.style.display='none'" />`
          : "";
      sheet.innerHTML = `
        <div class="sheet-face sheet-front">
          <span class="sheet-kicker">${data.frontKicker}</span>
          ${frontCoverImg}
          <div>
            <h3 class="sheet-heading">${data.frontTitle}</h3>
            <p class="sheet-body">${data.frontBody}</p>
          </div>
          <div class="sheet-footer">
            <span>${data.frontFooterLeft}</span>
            <span>${data.frontFooterRight}</span>
          </div>
        </div>
        <div class="sheet-face sheet-back">
          <div>
            <span class="sheet-kicker">${data.backKicker}</span>
            <h3 class="sheet-heading">${data.backTitle}</h3>
            <p class="sheet-body">${data.backBody}</p>
          </div>
          <div class="sheet-footer">
            <span>${data.backFooterLeft}</span>
            <span>${data.backFooterRight}</span>
          </div>
        </div>
      `;
      sheet.addEventListener("click", () => {
        if (state.book3dPage <= idx) {
          setBook3dPage(idx + 1, sheets.length);
        } else {
          setBook3dPage(idx, sheets.length);
        }
      });
      book3dEl.appendChild(sheet);
    });

    setBook3dPage(0, sheets.length);
  }

  function setBook3dPage(page, totalSheets) {
    const count = totalSheets || book3dEl.querySelectorAll(".book3d-sheet").length;
    state.book3dPage = Math.max(0, Math.min(count, page));

    const sheets = Array.from(book3dEl.querySelectorAll(".book3d-sheet"));
    sheets.forEach((sheet, idx) => {
      const flipped = idx < state.book3dPage;
      sheet.classList.toggle("is-flipped", flipped);
      sheet.style.zIndex = flipped ? String(idx + 1) : String(count - idx + 1);
    });

    const totalPages = count * 2;
    const currentPageNum = String(Math.min(totalPages, state.book3dPage * 2 + 1)).padStart(2, "0");
    const totalPageStr = String(totalPages).padStart(2, "0");
    book3dCounter.textContent = `Page ${currentPageNum} / ${totalPageStr}`;
  }

  function getDirectFlipbookUrl(url) {
    if (!url) return "";
    if (url.includes("#")) return url;
    return `${url.replace(/\/+$/, "")}/#p=1`;
  }

  function applyReaderMode(mode, student) {
    if (!student || !student.url) {
      embedFrameWrap.classList.add("hidden");
      preview3dWrap.classList.add("hidden");
      bottomFlipBar.classList.add("hidden");
      pendingStage.classList.remove("hidden");
      return;
    }

    state.readerMode = mode;
    modeButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.mode === mode));

    pendingStage.classList.add("hidden");
    if (mode === "embed") {
      preview3dWrap.classList.add("hidden");
      bottomFlipBar.classList.add("hidden");
      embedFrameWrap.classList.remove("hidden");
    } else {
      embedFrameWrap.classList.add("hidden");
      preview3dWrap.classList.remove("hidden");
      bottomFlipBar.classList.remove("hidden");
    }
  }

  function openModalById(studentId) {
    const idx = classmates.findIndex((c) => c.id === studentId);
    if (idx === -1) return;
    const student = classmates[idx];
    state.modalStudentId = student.id;

    modalIndex.textContent = `#${student.id}`;
    modalStudentName.textContent = student.name;
    buildStoryProgressBar(student.id);
    render3DBookPreview(student);

    if (student.url) {
      const directUrl = getDirectFlipbookUrl(student.url);
      readerModeSwitch.classList.remove("hidden");
      if (modalFullscreenBtn) modalFullscreenBtn.classList.remove("hidden");
      modalExternalLink.classList.remove("hidden");
      modalExternalLink.href = directUrl;
      if (mobileHintNewTab) mobileHintNewTab.href = directUrl;
      if (mobileReaderHint) {
        mobileReaderHint.classList.toggle("hidden", state.mobileHintDismissed);
      }

      iframeLoading.classList.remove("is-loaded");
      flipbookIframe.src = directUrl;
      setTimeout(() => iframeLoading.classList.add("is-loaded"), 2800);

      applyReaderMode(state.readerMode, student);
    } else {
      flipbookIframe.src = "about:blank";
      readerModeSwitch.classList.add("hidden");
      if (modalFullscreenBtn) modalFullscreenBtn.classList.add("hidden");
      modalExternalLink.classList.add("hidden");
      if (mobileReaderHint) mobileReaderHint.classList.add("hidden");
      pendingMonogram.textContent = getMonogram(student.name);
      pendingName.textContent = student.name;
      applyReaderMode("embed", student);
    }

    modal.classList.remove("hidden");
    appShell.classList.add("is-blurred");
    document.body.style.overflow = "hidden";
    if (window.UkiyoAura) window.UkiyoAura.setThrottled(true);
  }

  function closeModal() {
    if (document.fullscreenElement && typeof document.exitFullscreen === "function") {
      document.exitFullscreen().catch(() => {});
    }
    modal.classList.add("hidden");
    appShell.classList.remove("is-blurred");
    flipbookIframe.src = "about:blank";
    state.modalStudentId = null;
    document.body.style.overflow = "";
    if (window.UkiyoAura) window.UkiyoAura.setThrottled(false);
  }

  function stepModal(delta) {
    const currentIdx = classmates.findIndex((c) => c.id === state.modalStudentId);
    if (currentIdx === -1) return;
    const nextIdx = (currentIdx + delta + classmates.length) % classmates.length;
    openModalById(classmates[nextIdx].id);
  }

  flipbookIframe.addEventListener("load", () => {
    iframeLoading.classList.add("is-loaded");
  });

  if (mobileHintDismiss && mobileReaderHint) {
    mobileHintDismiss.addEventListener("click", () => {
      state.mobileHintDismissed = true;
      mobileReaderHint.classList.add("hidden");
    });
  }

  if (modalFullscreenBtn && flipbookContainer) {
    modalFullscreenBtn.addEventListener("click", () => {
      if (document.fullscreenElement && typeof document.exitFullscreen === "function") {
        document.exitFullscreen().catch(() => {});
      } else if (typeof flipbookContainer.requestFullscreen === "function") {
        flipbookContainer.requestFullscreen().catch(() => {});
      }
    });
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const student = classmates.find((c) => c.id === state.modalStudentId);
      if (student && student.url) {
        applyReaderMode(btn.dataset.mode, student);
      }
    });
  });

  function triggerPageFlip(delta) {
    const student = classmates.find((c) => c.id === state.modalStudentId);
    if (!student || !student.url) return;
    if (state.readerMode !== "preview3d") {
      applyReaderMode("preview3d", student);
    }
    setBook3dPage(state.book3dPage + delta);
  }

  book3dPrev.addEventListener("click", () => triggerPageFlip(-1));
  book3dNext.addEventListener("click", () => triggerPageFlip(1));
  flipPromptBtn.addEventListener("click", () => {
    const totalSheets = book3dEl.querySelectorAll(".book3d-sheet").length;
    if (state.readerMode !== "preview3d") {
      const student = classmates.find((c) => c.id === state.modalStudentId);
      if (student && student.url) applyReaderMode("preview3d", student);
      return;
    }
    const next = state.book3dPage >= totalSheets ? 0 : state.book3dPage + 1;
    setBook3dPage(next, totalSheets);
  });

  let bookDragStartX = null;
  book3dStage.addEventListener("pointerdown", (e) => {
    bookDragStartX = e.clientX;
  });
  book3dStage.addEventListener("pointerup", (e) => {
    if (bookDragStartX === null) return;
    const dx = e.clientX - bookDragStartX;
    bookDragStartX = null;
    if (dx < -40) triggerPageFlip(1);
    else if (dx > 40) triggerPageFlip(-1);
  });

  jumpNextPublishedBtn.addEventListener("click", () => {
    const currentIdx = classmates.findIndex((c) => c.id === state.modalStudentId);
    for (let offset = 1; offset <= classmates.length; offset++) {
      const candidate = classmates[(currentIdx + offset) % classmates.length];
      if (candidate.url) {
        openModalById(candidate.id);
        return;
      }
    }
  });

  modalPrevBtn.addEventListener("click", () => stepModal(-1));
  modalNextBtn.addEventListener("click", () => stepModal(1));
  modalCloseBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // === GLOBAL KEYBOARD SHORTCUTS ===
  window.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== searchInput && modal.classList.contains("hidden")) {
      e.preventDefault();
      searchInput.focus();
      return;
    }

    if (!modal.classList.contains("hidden")) {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") stepModal(-1);
      if (e.key === "ArrowRight") stepModal(1);
      return;
    }

    if (document.activeElement !== searchInput && state.view === "crate") {
      const list = getFilteredClassmates();
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollToCardIndex(Math.max(0, state.activeIndex - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollToCardIndex(Math.min(list.length - 1, state.activeIndex + 1));
      }
    }
  });

  // === HERO INTERACTIONS & BOOTSTRAP ===
  function scrollToLibrary() {
    document.getElementById("library")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  exploreBtn.addEventListener("click", scrollToLibrary);
  heroCubeSlot.addEventListener("click", scrollToLibrary);

  navCubeSlot.innerHTML = createSevenCubeLogoSVG("nav-cube", false);
  heroCubeSlot.innerHTML = createSevenCubeLogoSVG("hero-cube", true);

  renderCounts();
  renderCards();
})();
