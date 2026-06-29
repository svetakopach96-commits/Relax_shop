// ===== СЛОВАРЬ ПЕРЕВОДОВ =====
const I18N = {
  ua: {
    pageTitle: "Relax — товари для дому та краси",
    searchPlaceholder: "Знайти товар…",
    orderBtn: "Заявка",
    allProducts: "Усі товари",
    clearFilters: "Скинути фільтр ×",
    emptyState: "Нічого не знайдено. Спробуйте змінити запит або вибрати іншу категорію.",
    buyBtn: "Замовити",
    drawerTitle: "Оформлення заявки",
    drawerEmptyProduct: "Товар не вибрано — заповніть контакти, у заявці вкажемо «без прив'язки до товару». Краще обрати товар із каталогу.",
    fieldName: "Ім'я",
    fieldNamePh: "Як до вас звертатися",
    fieldPhone: "Телефон",
    fieldCity: "Місто / відділення Нової Пошти",
    fieldCityPh: "Наприклад, Київ, відділення №12",
    submitBtn: "Відправити заявку",
    submitBtnSending: "Надсилаємо...",
    formNote: "Натискаючи «Відправити», ви погоджуєтесь на обробку контактів для зв'язку щодо заявки.",
    formSuccess: "Заявку відправлено! Ми зв'яжемося з вами протягом години.",
    formDemo: "Заявку прийнято (демо-режим — Telegram бот ще не підключено).",
    formError: "Не вдалося відправити. Спробуйте ще раз.",
    footerText: "© 2026 Relax. Товари для дому та краси. Україна.",
    grn: "грн",
    pluralProduct: (n) => {
      const mod10 = n % 10, mod100 = n % 100;
      if (mod100 >= 11 && mod100 <= 14) return "товарів";
      if (mod10 === 1) return "товар";
      if (mod10 >= 2 && mod10 <= 4) return "товари";
      return "товарів";
    },
  },
  ru: {
    pageTitle: "Relax — товары для дома и красоты",
    searchPlaceholder: "Найти товар…",
    orderBtn: "Заявка",
    allProducts: "Все товары",
    clearFilters: "Сбросить фильтр ×",
    emptyState: "Ничего не найдено. Попробуйте изменить запрос или выбрать другую категорию.",
    buyBtn: "Заказать",
    drawerTitle: "Оформление заявки",
    drawerEmptyProduct: "Товар не выбран — заполните контакты, в заявке укажем «без привязки к товару». Лучше выбрать товар из каталога.",
    fieldName: "Имя",
    fieldNamePh: "Как к вам обращаться",
    fieldPhone: "Телефон",
    fieldCity: "Город / отделение Новой Почты",
    fieldCityPh: "Например, Киев, отделение №12",
    submitBtn: "Отправить заявку",
    submitBtnSending: "Отправляем...",
    formNote: "Нажимая «Отправить», вы соглашаетесь на обработку контактов для связи по заявке.",
    formSuccess: "Заявка отправлена! Мы свяжемся с вами в течение часа.",
    formDemo: "Заявка принята (демо-режим — Telegram бот пока не подключен).",
    formError: "Не получилось отправить. Попробуйте ещё раз.",
    footerText: "© 2026 Relax. Товары для дома и красоты. Украина.",
    grn: "грн",
    pluralProduct: (n) => {
      const mod10 = n % 10, mod100 = n % 100;
      if (mod100 >= 11 && mod100 <= 14) return "товаров";
      if (mod10 === 1) return "товар";
      if (mod10 >= 2 && mod10 <= 4) return "товара";
      return "товаров";
    },
  },
};

// Текущий язык — берём из localStorage, по умолчанию украинский
let CURRENT_LANG = (() => {
  try {
    return localStorage.getItem("shopLang") || "ua";
  } catch {
    return "ua";
  }
})();

function t(key) {
  return I18N[CURRENT_LANG][key] ?? key;
}

function applyStaticTranslations() {
  document.documentElement.lang = CURRENT_LANG === "ua" ? "uk" : "ru";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    el.textContent = t(key);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    el.placeholder = t(key);
  });

  document.title = t("pageTitle");
}

function setupLangSwitch(onChangeCallback) {
  const switcher = document.getElementById("langSwitch");
  if (!switcher) return;

  // Set initial active state
  switcher.querySelectorAll("button").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.lang === CURRENT_LANG);
  });

  switcher.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const newLang = btn.dataset.lang;
      if (newLang === CURRENT_LANG) return;
      CURRENT_LANG = newLang;
      try {
        localStorage.setItem("shopLang", CURRENT_LANG);
      } catch {}
      switcher.querySelectorAll("button").forEach((b) => b.classList.toggle("is-active", b.dataset.lang === CURRENT_LANG));
      applyStaticTranslations();
      if (onChangeCallback) onChangeCallback();
    });
  });
}
