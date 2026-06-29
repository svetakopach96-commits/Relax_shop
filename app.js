// ===== НАСТРОЙКИ TELEGRAM =====
// Токен берёшь у @BotFather, chat_id — у @userinfobot (или из чата с ботом).
const TELEGRAM_CONFIG = {
  BOT_TOKEN: "8996440717:AAEQu83tiv0-xPBVUbHo-EFMvf6Jv0Z4YeI",
  CHAT_ID: "222022823",
};

const PAGE_SIZE = 24;

// ===== STATE =====
let ALL_PRODUCTS = [];
let CATEGORIES = []; // [{ru, ua, count}]
let state = {
  category: "all", // храним русский вариант категории как стабильный id
  search: "",
  page: 1,
  selectedProduct: null,
};

// ===== LOAD DATA =====
async function loadProducts() {
  const res = await fetch("data/products.json");
  ALL_PRODUCTS = await res.json();

  const catMap = new Map(); // key: ru name -> {ru, ua, count}
  ALL_PRODUCTS.forEach((p) => {
    const key = p.category.ru;
    if (!catMap.has(key)) {
      catMap.set(key, { ru: p.category.ru, ua: p.category.ua, count: 0 });
    }
    catMap.get(key).count += 1;
  });
  CATEGORIES = [...catMap.values()].sort((a, b) => b.count - a.count);

  renderCategoryBar();
  applyFiltersAndRender();
}

// ===== CATEGORY BAR =====
function renderCategoryBar() {
  const bar = document.getElementById("catbarInner");
  const allChip = `<button class="chip ${state.category === "all" ? "is-active" : ""}" data-cat="all">${t("allProducts")}</button>`;
  const chips = CATEGORIES.map(
    (c) => `<button class="chip ${state.category === c.ru ? "is-active" : ""}" data-cat="${escapeAttr(c.ru)}">${escapeHtml(catLabel(c))} <span style="opacity:.6">(${c.count})</span></button>`
  ).join("");
  bar.innerHTML = allChip + chips;

  bar.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.cat;
      state.page = 1;
      bar.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      applyFiltersAndRender();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function catLabel(catObj) {
  return CURRENT_LANG === "ua" ? catObj.ua : catObj.ru;
}
function productName(p) {
  return CURRENT_LANG === "ua" ? p.name.ua : p.name.ru;
}
function productSubcat(p) {
  const sc = p.subcategory;
  const label = CURRENT_LANG === "ua" ? sc.ua : sc.ru;
  const fallback = CURRENT_LANG === "ua" ? p.category.ua : p.category.ru;
  return label && label !== "Без подкатегории" && label !== "Без підкатегорії" ? label : fallback;
}

// ===== FILTERING =====
function getFilteredProducts() {
  let list = ALL_PRODUCTS;

  if (state.category !== "all") {
    list = list.filter((p) => p.category.ru === state.category);
  }

  if (state.search.trim()) {
    const q = state.search.trim().toLowerCase();
    list = list.filter((p) => productName(p).toLowerCase().includes(q));
  }

  return list;
}

function applyFiltersAndRender() {
  const filtered = getFilteredProducts();
  renderStatusBar(filtered.length);
  renderGrid(filtered);
  renderPagination(filtered.length);
}

// ===== STATUS BAR =====
function renderStatusBar(count) {
  const resultsCount = document.getElementById("resultsCount");
  const clearBtn = document.getElementById("clearFilters");
  const lang = I18N[CURRENT_LANG];
  resultsCount.textContent = `${count} ${lang.pluralProduct(count)}`;

  const hasFilters = state.category !== "all" || state.search.trim();
  clearBtn.hidden = !hasFilters;
}

// ===== GRID =====
function renderGrid(filtered) {
  const grid = document.getElementById("productGrid");
  const emptyState = document.getElementById("emptyState");

  if (filtered.length === 0) {
    grid.innerHTML = "";
    emptyState.hidden = false;
    return;
  }
  emptyState.hidden = true;

  const start = (state.page - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);

  grid.innerHTML = pageItems.map((p) => `
    <article class="card">
      <div class="card__image">
        <img src="${escapeAttr(p.image)}" alt="${escapeAttr(productName(p))}" loading="lazy"
             onerror="this.closest('.card__image').classList.add('card__image--fallback')">
      </div>
      <div class="card__body">
        <p class="card__cat">${escapeHtml(productSubcat(p))}</p>
        <h3 class="card__name">${escapeHtml(productName(p))}</h3>
        <div class="card__price-row">
          <span class="card__price">${formatPrice(p.price)} ${t("grn")}</span>
          <button class="card__buy" data-id="${escapeAttr(p.id)}">${t("buyBtn")}</button>
        </div>
      </div>
    </article>
  `).join("");

  grid.querySelectorAll("[data-id]").forEach((btn) => {
    btn.addEventListener("click", () => openOrderDrawer(btn.dataset.id));
  });
}

// ===== PAGINATION =====
function renderPagination(totalCount) {
  const pagination = document.getElementById("pagination");
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  if (totalPages <= 1) {
    pagination.innerHTML = "";
    return;
  }

  let html = `<button data-page="${state.page - 1}" ${state.page === 1 ? "disabled" : ""}>‹</button>`;

  const windowSize = 2;
  const pages = new Set([1, totalPages]);
  for (let i = state.page - windowSize; i <= state.page + windowSize; i++) {
    if (i >= 1 && i <= totalPages) pages.add(i);
  }
  const sorted = [...pages].sort((a, b) => a - b);

  let prev = 0;
  for (const p of sorted) {
    if (p - prev > 1) html += `<span>…</span>`;
    html += `<button data-page="${p}" class="${p === state.page ? "is-active" : ""}">${p}</button>`;
    prev = p;
  }

  html += `<button data-page="${state.page + 1}" ${state.page === totalPages ? "disabled" : ""}>›</button>`;

  pagination.innerHTML = html;

  pagination.querySelectorAll("button[data-page]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const page = parseInt(btn.dataset.page, 10);
      if (page < 1 || page > totalPages) return;
      state.page = page;
      applyFiltersAndRender();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

// ===== SEARCH =====
function setupSearch() {
  const input = document.getElementById("searchInput");
  let debounceTimer;
  input.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      state.search = input.value;
      state.page = 1;
      applyFiltersAndRender();
    }, 250);
  });
}

// ===== CLEAR FILTERS =====
function setupClearFilters() {
  document.getElementById("clearFilters").addEventListener("click", () => {
    state.category = "all";
    state.search = "";
    state.page = 1;
    document.getElementById("searchInput").value = "";
    renderCategoryBar();
    applyFiltersAndRender();
  });
}

// ===== ORDER DRAWER =====
function openOrderDrawer(productId) {
  const product = productId ? ALL_PRODUCTS.find((p) => p.id === productId) : null;
  state.selectedProduct = product || null;
  renderDrawerProduct();
  document.getElementById("orderDrawer").classList.add("is-open");
  document.getElementById("drawerOverlay").classList.add("is-open");
}

function closeOrderDrawer() {
  document.getElementById("orderDrawer").classList.remove("is-open");
  document.getElementById("drawerOverlay").classList.remove("is-open");
}

function renderDrawerProduct() {
  const container = document.getElementById("drawerProduct");
  const p = state.selectedProduct;
  if (!p) {
    container.className = "drawer__product-empty";
    container.innerHTML = `<p class="drawer__product-empty">${t("drawerEmptyProduct")}</p>`;
    return;
  }
  container.className = "drawer__product";
  container.innerHTML = `
    <img src="${escapeAttr(p.image)}" alt="${escapeAttr(productName(p))}" onerror="this.style.display='none'">
    <div>
      <p class="drawer__product-name">${escapeHtml(productName(p))}</p>
      <p class="drawer__product-price">${formatPrice(p.price)} ${t("grn")}</p>
    </div>
  `;
}

function setupDrawer() {
  document.getElementById("openOrderBtn").addEventListener("click", () => openOrderDrawer(null));
  document.getElementById("closeDrawer").addEventListener("click", closeOrderDrawer);
  document.getElementById("drawerOverlay").addEventListener("click", closeOrderDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeOrderDrawer();
  });
}

// ===== TELEGRAM SUBMIT =====
async function sendOrderToTelegram(data) {
  const { BOT_TOKEN, CHAT_ID } = TELEGRAM_CONFIG;

  if (BOT_TOKEN === "ВСТАВЬ_ТОКЕН_СЮДА" || CHAT_ID === "ВСТАВЬ_CHAT_ID_СЮДА") {
    console.warn("Telegram бот не настроен — заявка не отправлена. Впиши BOT_TOKEN и CHAT_ID в app.js");
    return { ok: false, reason: "not_configured" };
  }

  const p = state.selectedProduct;
  const text =
    `🛒 Нова заявка / Новая заявка\n\n` +
    (p ? `Товар: ${productName(p)}\nЦіна/Цена: ${formatPrice(p.price)} грн\n\n` : `Товар: не вибрано на сайті\n\n`) +
    `Ім'я/Имя: ${data.name}\n` +
    `Телефон: ${data.phone}\n` +
    `Місто/Город: ${data.city || "не вказано"}`;

  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: CHAT_ID, text }),
    });
    const json = await res.json();
    return { ok: json.ok === true };
  } catch (err) {
    console.error("Ошибка отправки в Telegram:", err);
    return { ok: false, reason: "network" };
  }
}

function setupForm() {
  const form = document.getElementById("orderForm");
  const status = document.getElementById("formStatus");
  const submitBtn = document.getElementById("submitBtn");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      city: form.city.value.trim(),
    };

    submitBtn.disabled = true;
    submitBtn.textContent = t("submitBtnSending");
    status.textContent = "";
    status.className = "order__note";

    const result = await sendOrderToTelegram(data);

    if (result.ok) {
      status.textContent = t("formSuccess");
      status.className = "order__note order__note--success";
      form.reset();
      setTimeout(closeOrderDrawer, 1400);
    } else if (result.reason === "not_configured") {
      status.textContent = t("formDemo");
      status.className = "order__note order__note--success";
      form.reset();
    } else {
      status.textContent = t("formError");
      status.className = "order__note order__note--error";
    }

    submitBtn.disabled = false;
    submitBtn.textContent = t("submitBtn");
  });
}

// ===== HELPERS =====
function formatPrice(n) {
  return Math.round(n).toLocaleString("uk-UA");
}
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}
function escapeAttr(str) {
  return (str ?? "").replace(/"/g, "&quot;");
}

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
  applyStaticTranslations();
  setupLangSwitch(() => {
    renderCategoryBar();
    applyFiltersAndRender();
    renderDrawerProduct();
  });
  setupSearch();
  setupClearFilters();
  setupDrawer();
  setupForm();
  loadProducts();
});
