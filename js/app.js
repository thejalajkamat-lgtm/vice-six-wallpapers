/* =========================================================
   VICE SIX — gallery behaviour
   Vanilla JS, no dependencies
   ========================================================= */

(() => {
  "use strict";

  const SAVED_KEY = "vice-six-saved-v1";
  const wallpapers = Array.isArray(window.VICE_SIX_WALLPAPERS) ? window.VICE_SIX_WALLPAPERS : [];
  const wallpaperById = new Map(wallpapers.map((w) => [w.id, w]));
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const state = { filter: "all", query: "" };
  const saved = loadSaved();

  const grid = document.getElementById("gallery-grid");
  const filtersEl = document.getElementById("filters");
  const searchInput = document.getElementById("search-input");
  const resultCount = document.getElementById("result-count");
  const resetBtn = document.getElementById("reset-filters");
  const emptyState = document.getElementById("empty-state");
  const lightbox = document.getElementById("lightbox");
  const toastEl = document.getElementById("toast");
  const toastText = document.getElementById("toast-text");

  const FILTERS = [
    { id: "all", label: "All" },
    { id: "phone", label: "Phone" },
    { id: "desktop", label: "Desktop" },
    { id: "sunset", label: "Sunset" },
    { id: "neon", label: "Neon" },
    { id: "cars", label: "Cars" },
    { id: "characters", label: "Characters" },
    { id: "saved", label: "Saved", icon: "heart" }
  ];

  let currentList = [];
  let currentIndex = 0;
  let lastTrigger = null;
  let toastTimer = 0;

  init();

  /* -------------------------------------------------------
     Init
     ------------------------------------------------------- */
  function init() {
    renderFilters();
    renderCards();
    updateCounts();
    applyFilters();
    bindEvents();
    initReveal();
    initParallax();
    initHeader();
  }

  /* -------------------------------------------------------
     Data helpers
     ------------------------------------------------------- */
  function loadSaved() {
    try {
      const raw = window.localStorage.getItem(SAVED_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(
        Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string" && wallpaperById.has(id)) : []
      );
    } catch {
      return new Set();
    }
  }

  function persistSaved() {
    try {
      window.localStorage.setItem(SAVED_KEY, JSON.stringify([...saved]));
    } catch {
      /* localStorage unavailable — favourites just won't persist */
    }
  }

  function byId(id) {
    return wallpaperById.get(id);
  }

  function gcd(a, b) {
    while (b) {
      [a, b] = [b, a % b];
    }
    return a;
  }

  function ratioLabel(w) {
    const divisor = gcd(w.width, w.height);
    const rw = w.width / divisor;
    const rh = w.height / divisor;
    if (rw <= 24 && rh <= 24) return `${rw}:${rh}`;

    const ratio = w.width / w.height;
    const known = [
      [9 / 16, "9:16"],
      [16 / 9, "16:9"],
      [2 / 3, "2:3"],
      [4 / 3, "4:3"],
      [3 / 2, "3:2"],
      [1, "1:1"]
    ];
    const found = known.find(([value]) => Math.abs(ratio - value) < 0.015);
    return found ? found[1] : `${w.width}×${w.height}`;
  }

  function orientationLabel(w) {
    if (w.orientation === "portrait") return "Phone";
    if (w.orientation === "square") return "Square";
    return "Desktop";
  }

  function formatSize(kb) {
    if (kb < 1024) return `${kb} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function matches(w) {
    if (!w) return false;

    if (state.filter === "saved" && !saved.has(w.id)) return false;
    if (state.filter === "phone" && w.orientation !== "portrait") return false;
    if (state.filter === "desktop" && w.orientation === "portrait") return false;
    if (
      ["sunset", "neon", "cars", "characters", "minimal"].includes(state.filter) &&
      !w.tags.includes(state.filter)
    ) {
      return false;
    }

    const query = state.query.trim().toLowerCase();
    if (!query) return true;

    const haystack = [
      w.title,
      w.description,
      w.orientation,
      orientationLabel(w),
      ...w.tags
    ]
      .join(" ")
      .toLowerCase();

    return query.split(/\s+/).every((token) => haystack.includes(token));
  }

  function countFor(filter) {
    if (filter === "all") return wallpapers.length;
    if (filter === "saved") return saved.size;
    if (filter === "phone") return wallpapers.filter((w) => w.orientation === "portrait").length;
    if (filter === "desktop") return wallpapers.filter((w) => w.orientation !== "portrait").length;
    return wallpapers.filter((w) => w.tags.includes(filter)).length;
  }

  /* -------------------------------------------------------
     Rendering
     ------------------------------------------------------- */
  function renderFilters() {
    filtersEl.innerHTML = FILTERS.map((filter) => `
      <button
        class="filter${filter.id === state.filter ? " is-active" : ""}"
        type="button"
        data-filter="${filter.id}"
        aria-pressed="${filter.id === state.filter}"
      >
        ${filter.icon ? `<svg class="icon" aria-hidden="true"><use href="#i-${filter.icon}"></use></svg>` : ""}
        ${filter.label}
        <span class="chip-count" data-count="${filter.id}">${countFor(filter.id)}</span>
      </button>
    `).join("");
  }

  function renderCards() {
    grid.innerHTML = wallpapers.map((w) => {
      const isSaved = saved.has(w.id);
      return `
        <article class="wall-card" data-id="${w.id}" style="--accent: ${w.accent}">
          <button class="card-open" type="button" data-open>
            <img
              class="card-img"
              src="${w.thumb}"
              alt="${escapeHtml(w.title)} — GTA VI fan wallpaper"
              width="${w.width}"
              height="${w.height}"
              loading="eager"
              decoding="async"
            >
            <span class="card-pills" aria-hidden="true">
              <span class="pill">${ratioLabel(w)}</span>
              <span class="pill pill-soft">${orientationLabel(w)}</span>
            </span>
            <span class="card-shade" aria-hidden="true"></span>
            <span class="card-caption">
              <span class="card-title">${escapeHtml(w.title)}</span>
              <span class="card-meta">${w.width} × ${w.height} · ${formatSize(w.kb)}</span>
            </span>
          </button>
          <button
            class="icon-btn fav-btn"
            type="button"
            data-fav
            aria-pressed="${isSaved}"
            aria-label="${isSaved ? "Remove" : "Save"} ${escapeHtml(w.title)}"
          >
            <svg class="icon" aria-hidden="true"><use href="#i-heart"></use></svg>
          </button>
          <a
            class="icon-btn dl-btn"
            href="${w.file}"
            download="vice-six-${w.id}.jpg"
            data-download
            data-title="${escapeHtml(w.title)}"
            aria-label="Download ${escapeHtml(w.title)}"
          >
            <svg class="icon" aria-hidden="true"><use href="#i-download"></use></svg>
          </a>
        </article>
      `;
    }).join("");
  }

  function applyFilters() {
    let visible = 0;

    grid.querySelectorAll(".wall-card").forEach((card) => {
      const show = matches(byId(card.dataset.id));
      card.hidden = !show;
      if (show) visible += 1;
    });

    const filtering = state.filter !== "all" || Boolean(state.query.trim());
    if (!visible) {
      resultCount.textContent = "No wallpapers found";
    } else if (!filtering) {
      resultCount.textContent = `Showing all ${wallpapers.length} wallpapers`;
    } else {
      resultCount.textContent = `Showing ${visible} of ${wallpapers.length} wallpapers`;
    }

    grid.hidden = visible === 0;
    emptyState.hidden = visible !== 0;
    if (!visible) updateEmptyCopy();
    resetBtn.hidden = !filtering;

    syncFilterButtons();
    updateCounts();
    return visible;
  }

  function updateEmptyCopy() {
    const kicker = document.getElementById("empty-kicker");
    const title = document.getElementById("empty-title");
    const copy = document.getElementById("empty-copy");

    if (state.filter === "saved" && !state.query) {
      kicker.textContent = "Your vault is empty.";
      title.textContent = "Save something worth staring at.";
      copy.textContent = "Tap the heart on any wallpaper to keep it here for later.";
    } else {
      kicker.textContent = "Nothing but palm trees.";
      title.textContent = "No wallpapers match that.";
      copy.textContent = "Try a different mood, or clear the filters and start over.";
    }
  }

  function syncFilterButtons() {
    filtersEl.querySelectorAll(".filter").forEach((btn) => {
      const active = btn.dataset.filter === state.filter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function updateCounts() {
    document.querySelectorAll("[data-count]").forEach((el) => {
      el.textContent = countFor(el.dataset.count);
    });
    document.querySelectorAll("[data-collection-count]").forEach((el) => {
      el.textContent = countFor(el.dataset.collectionCount);
    });
    document.querySelectorAll("[data-count-wallpapers]").forEach((el) => {
      el.textContent = wallpapers.length;
    });
  }

  /* -------------------------------------------------------
     Favourites
     ------------------------------------------------------- */
  function toggleSaved(id) {
    const w = byId(id);
    if (!w) return;

    if (saved.has(id)) {
      saved.delete(id);
      toast(`Removed “${w.title}” from your vault`);
    } else {
      saved.add(id);
      toast(`Saved “${w.title}” to your vault`);
    }

    persistSaved();
    syncSavedButtons();
    updateCounts();
    if (lightbox.open && currentList[currentIndex] && currentList[currentIndex].id === id) {
      updateLightboxSave(w);
    }
    if (state.filter === "saved") applyFilters();
  }

  function syncSavedButtons() {
    grid.querySelectorAll(".wall-card").forEach((card) => {
      const w = byId(card.dataset.id);
      const btn = card.querySelector("[data-fav]");
      if (!w || !btn) return;
      const isSaved = saved.has(w.id);
      btn.setAttribute("aria-pressed", String(isSaved));
      btn.setAttribute("aria-label", `${isSaved ? "Remove" : "Save"} ${w.title}`);
    });
  }

  /* -------------------------------------------------------
     Lightbox
     ------------------------------------------------------- */
  function openLightbox(id, trigger) {
    let list = wallpapers.filter(matches);
    let index = list.findIndex((w) => w.id === id);

    if (index === -1) {
      list = wallpapers.slice();
      index = list.findIndex((w) => w.id === id);
    }
    if (index === -1) return;

    currentList = list;
    currentIndex = index;
    lastTrigger = trigger || document.activeElement;

    renderLightbox();
    document.body.classList.add("is-locked");
    if (!lightbox.open) lightbox.showModal();
  }

  function renderLightbox() {
    const w = currentList[currentIndex];
    if (!w) return;

    const img = document.getElementById("lb-img");
    img.src = w.file;
    img.alt = `${w.title} — GTA VI fan wallpaper`;

    document.getElementById("lightbox-title").textContent = w.title;
    document.getElementById("lb-desc").textContent = w.description;
    document.getElementById("lb-counter").textContent = `${currentIndex + 1} / ${currentList.length}`;
    document.getElementById("lb-res").textContent = `${w.width} × ${w.height}`;
    document.getElementById("lb-orient").textContent =
      w.orientation === "portrait" ? "Portrait · Phone" : w.orientation === "square" ? "Square · Universal" : "Landscape · Desktop";
    document.getElementById("lb-size").textContent = `${formatSize(w.kb)} · JPG`;

    document.getElementById("lb-tags").innerHTML = w.tags
      .map((tag) => `<span class="tag">${tag}</span>`)
      .join("");

    const download = document.getElementById("lb-download");
    download.href = w.file;
    download.download = `vice-six-${w.id}.jpg`;
    download.dataset.title = w.title;
    const downloadLabel = download.querySelector("span");
    if (downloadLabel) downloadLabel.textContent = "Download original";

    updateLightboxSave(w);
    lightbox.style.setProperty("--lb-accent", w.accent);
  }

  function updateLightboxSave(w) {
    const btn = document.getElementById("lb-save");
    const isSaved = saved.has(w.id);
    btn.setAttribute("aria-pressed", String(isSaved));
    document.getElementById("lb-save-label").textContent = isSaved
      ? "Remove from favourites"
      : "Save to favourites";
  }

  function stepLightbox(delta) {
    if (currentList.length < 2) return;
    currentIndex = (currentIndex + delta + currentList.length) % currentList.length;
    renderLightbox();
  }

  function closeLightbox() {
    if (!lightbox.open) return;
    lightbox.close();
    /* The native close event can be queued; unlock scrolling immediately. */
    document.body.classList.remove("is-locked");
  }

  /* -------------------------------------------------------
     Toast
     ------------------------------------------------------- */
  function toast(message, icon = "download") {
    toastText.textContent = message;
    const toastUse = document.getElementById("toast-use");
    if (toastUse) toastUse.setAttribute("href", `#i-${icon}`);
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2800);
  }

  /* -------------------------------------------------------
     Events
     ------------------------------------------------------- */
  function bindEvents() {
    filtersEl.addEventListener("click", (event) => {
      const btn = event.target.closest(".filter");
      if (!btn) return;
      state.filter = btn.dataset.filter;
      applyFilters();
    });

    searchInput.addEventListener("input", () => {
      state.query = searchInput.value;
      applyFilters();
    });

    searchInput.addEventListener("search", () => {
      state.query = searchInput.value;
      applyFilters();
    });

    resetBtn.addEventListener("click", resetFilters);

    grid.addEventListener("click", (event) => {
      const fav = event.target.closest("[data-fav]");
      if (fav) {
        toggleSaved(fav.closest(".wall-card")?.dataset.id);
        return;
      }

      const opener = event.target.closest("[data-open]");
      if (opener) {
        openLightbox(opener.closest(".wall-card")?.dataset.id, opener);
      }
    });

    document.querySelectorAll("[data-random]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!wallpapers.length) return;
        const pick = wallpapers[Math.floor(Math.random() * wallpapers.length)];
        openLightbox(pick.id, btn);
      });
    });

    document.querySelectorAll("[data-collection]").forEach((card) => {
      card.addEventListener("click", () => {
        state.filter = card.dataset.collection;
        state.query = "";
        searchInput.value = "";
        applyFilters();
        document.getElementById("gallery").scrollIntoView({
          behavior: prefersReduced ? "auto" : "smooth",
          block: "start"
        });
      });
    });

    document.querySelectorAll("[data-reset]").forEach((btn) => {
      btn.addEventListener("click", resetFilters);
    });

    document.querySelectorAll("[data-share]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const url = window.location.href.split("#")[0];
        const payload = {
          title: document.title,
          text: "VICE SIX — GTA VI fan wallpapers, free to download.",
          url
        };

        if (navigator.share) {
          try {
            await navigator.share(payload);
            return;
          } catch (error) {
            if (error && error.name === "AbortError") return;
          }
        }

        try {
          await navigator.clipboard.writeText(url);
          toast("Link copied — share the sunset.", "share");
        } catch {
          const field = document.createElement("textarea");
          field.value = url;
          field.setAttribute("readonly", "");
          field.style.cssText = "position:fixed;top:0;left:0;opacity:0;";
          document.body.appendChild(field);
          field.select();
          try {
            document.execCommand("copy");
            toast("Link copied — share the sunset.", "share");
          } catch {
            toast("Copy the link from your address bar.", "share");
          }
          field.remove();
        }
      });
    });

    document.addEventListener("click", (event) => {
      const link = event.target.closest("[data-download]");
      if (!link) return;
      toast(`Downloading “${link.dataset.title || "wallpaper"}” — enjoy the view.`);
    });

    document.getElementById("lb-close").addEventListener("click", closeLightbox);
    document.getElementById("lb-prev").addEventListener("click", () => stepLightbox(-1));
    document.getElementById("lb-next").addEventListener("click", () => stepLightbox(1));
    document.getElementById("lb-save").addEventListener("click", () => {
      const w = currentList[currentIndex];
      if (w) toggleSaved(w.id);
    });

    document.getElementById("lb-download").addEventListener("click", (event) => {
      const w = currentList[currentIndex];
      if (!w) return;
      const label = event.currentTarget.querySelector("span");
      if (!label) return;
      label.textContent = "Download started ✓";
      const id = w.id;
      window.setTimeout(() => {
        if (currentList[currentIndex] && currentList[currentIndex].id === id) {
          label.textContent = "Download original";
        }
      }, 1800);
    });

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepLightbox(1);
      }
    });

    lightbox.addEventListener("close", () => {
      document.body.classList.remove("is-locked");
      if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "/" || lightbox.open) return;
      if (isTyping(event.target)) return;
      event.preventDefault();
      searchInput.focus();
    });
  }

  function resetFilters() {
    state.filter = "all";
    state.query = "";
    searchInput.value = "";
    applyFilters();
  }

  function isTyping(el) {
    if (!el) return false;
    const tag = el.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
  }

  /* -------------------------------------------------------
     Chrome & motion
     ------------------------------------------------------- */
  function initHeader() {
    const header = document.getElementById("site-header");
    if (!header) return;

    const update = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  function initReveal() {
    const items = document.querySelectorAll("[data-reveal]");
    if (!items.length) return;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -48px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  function initParallax() {
    const hero = document.querySelector(".hero");
    if (!hero || prefersReduced) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let frame = 0;
    let lastX = 0;
    let lastY = 0;

    hero.addEventListener("pointermove", (event) => {
      lastX = event.clientX;
      lastY = event.clientY;
      if (frame) return;

      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const rect = hero.getBoundingClientRect();
        const x = (lastX - rect.left) / rect.width - 0.5;
        const y = (lastY - rect.top) / rect.height - 0.5;
        hero.style.setProperty("--px", `${(x * 22).toFixed(2)}px`);
        hero.style.setProperty("--py", `${(y * 15).toFixed(2)}px`);
      });
    });

    hero.addEventListener("pointerleave", () => {
      hero.style.setProperty("--px", "0px");
      hero.style.setProperty("--py", "0px");
    });
  }
})();
