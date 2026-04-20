/* ============================================
   Be Ready - Theme & Language Controller
   ============================================ */

// Constants & Configuration
const THEME_CONFIG = {
  LIGHT: "light",
  DARK: "dark",
  STORAGE_KEY: "theme",
  ICON_LIGHT: "🌙",
  ICON_DARK: "☀️",
};

const LAYOUT_CONFIG = {
  TOP: "top",
  RIGHT: "right",
  LAYOUTS: ["top", "right"],
  STORAGE_KEY: "layout",
};

const ACCESS_CONFIG = {
  GUEST_ALLOWED_PAGES: new Set([
    "index.html",
    "features.html",
    "login.html",
    "pricing.html",
  ]),
  GUEST_ONLY_PAGES: new Set(["index.html"]),
  AUTH_REQUIRED_PAGES: new Set([
    "dashboard.html",
    "employees.html",
    "attendance.html",
    "register-user.html",
    "employee-profile.html",
    "gates.html",
    "vehicles.html",
    "complaints.html",
    "reports.html",
    "accounts.html",
  ]),
  PAGE_ROLE_REQUIREMENTS: {
    "dashboard.html": ["employee", "supervisor", "manager", "admin"],
    "attendance.html": ["employee", "supervisor", "manager", "admin"],
    "employees.html": ["supervisor", "manager", "admin"],
    "employee-profile.html": ["supervisor", "manager", "admin"],
    "gates.html": ["supervisor", "manager", "admin"],
    "vehicles.html": ["supervisor", "manager", "admin"],
    "complaints.html": ["manager", "admin"],
    "reports.html": ["manager", "admin"],
    "register-user.html": ["admin"],
    "accounts.html": ["admin"],
  },
};

const ROLE_ALIASES = {
  root: "admin",
  superadmin: "admin",
  systemadmin: "admin",
  administrator: "admin",
  employee: "employee",
  staff: "employee",
  worker: "employee",
  supervisor: "supervisor",
  manager: "manager",
  admin: "admin",
};

const ROLE_HIERARCHY = ["employee", "supervisor", "manager", "admin"];

const ROLE_LABELS = {
  employee: { ar: "موظف", en: "Employee" },
  supervisor: { ar: "مشرف", en: "Supervisor" },
  manager: { ar: "مدير", en: "Manager" },
  admin: { ar: "مسؤول نظام", en: "System Admin" },
};

const NAV_CONFIG = {
  AUTHENTICATED: [
    {
      href: "dashboard.html",
      i18n: "navDashboard",
      icon: "fa-solid fa-gauge-high",
      fallbackAr: "لوحة التحكم",
      fallbackEn: "Dashboard",
      roles: ["employee", "supervisor", "manager", "admin"],
    },
    {
      href: "employees.html",
      i18n: "navEmployees",
      icon: "fa-solid fa-users",
      fallbackAr: "الموظفون",
      fallbackEn: "Employees",
      roles: ["supervisor", "manager", "admin"],
    },
    {
      href: "gates.html",
      i18n: "navGates",
      icon: "fa-solid fa-door-open",
      fallbackAr: "البوابات",
      fallbackEn: "Gates",
      roles: ["supervisor", "manager", "admin"],
    },
    {
      href: "reports.html",
      i18n: "navReports",
      icon: "fa-solid fa-file-lines",
      fallbackAr: "التقارير",
      fallbackEn: "Reports",
      roles: ["manager", "admin"],
    },
    {
      href: "attendance.html",
      i18n: "navAttendance",
      icon: "fa-solid fa-clipboard-check",
      fallbackAr: "الحضور",
      fallbackEn: "Attendance",
      roles: ["employee", "supervisor", "manager", "admin"],
    },
  ],
  GUEST: [
    {
      href: "index.html",
      i18n: "navHome",
      icon: "fa-solid fa-house",
      fallbackAr: "الرئيسية",
      fallbackEn: "Home",
    },
    {
      href: "features.html",
      i18n: "navFeatures",
      icon: "fa-solid fa-star",
      fallbackAr: "المميزات",
      fallbackEn: "Features",
    },
    {
      href: "login.html",
      i18n: "navLogin",
      icon: "fa-solid fa-right-to-bracket",
      fallbackAr: "الدخول",
      fallbackEn: "Login",
    },
  ],
};

const ACCESS_EXPLANATION_FEATURES = [
  { href: "dashboard.html", ar: "لوحة التحكم", en: "Dashboard" },
  { href: "attendance.html", ar: "الحضور", en: "Attendance" },
  { href: "employees.html", ar: "إدارة الموظفين", en: "Employee Management" },
  { href: "employee-profile.html", ar: "ملف الموظف", en: "Employee Profile" },
  { href: "gates.html", ar: "البوابات", en: "Gates" },
  { href: "vehicles.html", ar: "المركبات", en: "Vehicles" },
  { href: "reports.html", ar: "التقارير", en: "Reports" },
  { href: "complaints.html", ar: "الشكاوى", en: "Complaints" },
  { href: "register-user.html", ar: "إضافة مستخدم", en: "Add User" },
  { href: "accounts.html", ar: "الحسابات", en: "Accounts" },
];

const BREADCRUMB_CONFIG = {
  "employees.html": { ar: "الموظفون", en: "Employees" },
  "employee-profile.html": { ar: "ملف الموظف", en: "Employee Profile" },
  "gates.html": { ar: "البوابات", en: "Gates" },
  "vehicles.html": { ar: "المركبات", en: "Vehicles" },
  "complaints.html": { ar: "الشكاوى", en: "Complaints" },
  "reports.html": { ar: "التقارير", en: "Reports" },
  "attendance.html": { ar: "الحضور", en: "Attendance" },
  "register-user.html": { ar: "إضافة مستخدم", en: "Add User" },
  "accounts.html": { ar: "الحسابات", en: "Accounts" },
};

const PAGE_LOADING_CONFIG = {
  INTERNAL_NAV_TARGETS: new Set([
    "dashboard.html",
    "employees.html",
    "employee-profile.html",
    "gates.html",
    "vehicles.html",
    "complaints.html",
    "reports.html",
    "attendance.html",
    "register-user.html",
    "accounts.html",
    "login.html",
    "index.html",
    "features.html",
  ]),
};

const ANIMATION_CONFIG = {
  PARTICLE: {
    SYMBOLS: ["✦", "✧", "⋆", "∗", "◦"],
    OPACITY_MIN: 0.03,
    OPACITY_MAX: 0.06,
    SIZE_MIN: 6,
    SIZE_MAX: 18,
    DURATION_MIN: 6,
    DURATION_MAX: 14,
    DELAY_MAX: 3,
  },
  ORB: {
    SHAPES: ["⬡", "◇", "△", "○", "□", "◈", "▽", "⬢"],
    SIZE_MIN: 12,
    SIZE_MAX: 47,
    DURATION_MIN: 12,
    DURATION_MAX: 32,
    DELAY_MAX: 8,
    MOBILE_BREAKPOINT: 768,
    COUNT_MOBILE: 0,
    COUNT_DESKTOP: 5,
  },
  TILT: {
    MAX_DISTANCE: 500,
    STRENGTH: 4,
    TRANSLATE_Z_MULTIPLIER: 8,
    GLOW_INTENSITY_MULTIPLIER: 0.12,
    PERSPECTIVE: 1000,
    SCALE_MULTIPLIER: 0.008,
    TRANSITION_DURATION: 600,
  },
  COLOR: {
    PRIMARY: "rgba(37, 99, 235",
    HIGHLIGHT: "rgba(15, 118, 110",
  },
};

const DIGIT_CONFIG = {
  ARABIC_INDIC_START: 0x0660,
  EASTERN_ARABIC_INDIC_START: 0x06f0,
  ARABIC_DIGIT_PATTERN: /[٠-٩]/g,
  EASTERN_ARABIC_DIGIT_PATTERN: /[۰-۹]/g,
  ANY_NON_LATIN_DIGIT_PATTERN: /[٠-٩۰-۹]/,
  ARABIC_DECIMAL_SEPARATOR: "\u066B",
  ARABIC_THOUSANDS_SEPARATOR: "\u066C",
  ARABIC_PERCENT_SIGN: "\u066A",
};

const PROOFREAD_CONFIG = {
  REPLACEMENTS: [
    ["النشاطات", "الأنشطة"],
    ["تحكم حقيقي الوقت", "التحكم في الوقت الفعلي"],
    ["هل تريد حقاً منع المستخدم", "هل تريد حقاً منع هذا المستخدم؟"],
    ["هل تريد حقاً حظر المستخدم", "هل تريد حقاً حظر هذا المستخدم؟"],
    ["Are you sure you want to ban user", "Are you sure you want to ban this user?"],
    ["Are you sure you want to block user", "Are you sure you want to block this user?"],
  ],
};

// DOM Element Cache (for performance)
let cachedElements = {
  themeBtn: null,
  layoutToggleIcon: null,
  langBtns: [],
  tiltCards: [],
};

let navLoadingBound = false;
let roleHintBound = false;
let englishDigitsObserver = null;
let englishDigitsLock = false;

const IS_TOUCH_DEVICE =
  "ontouchstart" in window || navigator.maxTouchPoints > 0;
const PREFERS_REDUCED_MOTION =
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function safeGetFromStorage(key, defaultValue) {
  try {
    return localStorage.getItem(key) ?? defaultValue;
  } catch {
    return defaultValue;
  }
}

function safeSetToStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage write errors to keep UI flow stable.
  }
}

function toEnglishDigits(value) {
  const source = String(value ?? "");
  if (
    !DIGIT_CONFIG.ANY_NON_LATIN_DIGIT_PATTERN.test(source) &&
    !source.includes(DIGIT_CONFIG.ARABIC_DECIMAL_SEPARATOR) &&
    !source.includes(DIGIT_CONFIG.ARABIC_THOUSANDS_SEPARATOR) &&
    !source.includes(DIGIT_CONFIG.ARABIC_PERCENT_SIGN)
  ) {
    return source;
  }

  return source
    .replace(DIGIT_CONFIG.ARABIC_DIGIT_PATTERN, (char) =>
      String(char.charCodeAt(0) - DIGIT_CONFIG.ARABIC_INDIC_START),
    )
    .replace(DIGIT_CONFIG.EASTERN_ARABIC_DIGIT_PATTERN, (char) =>
      String(char.charCodeAt(0) - DIGIT_CONFIG.EASTERN_ARABIC_INDIC_START),
    )
    .split(DIGIT_CONFIG.ARABIC_DECIMAL_SEPARATOR)
    .join(".")
    .split(DIGIT_CONFIG.ARABIC_THOUSANDS_SEPARATOR)
    .join(",")
    .split(DIGIT_CONFIG.ARABIC_PERCENT_SIGN)
    .join("%");
}

function proofreadUiCopy(value) {
  let normalized = String(value ?? "");

  PROOFREAD_CONFIG.REPLACEMENTS.forEach(([fromText, toText]) => {
    if (!normalized.includes(fromText)) return;
    normalized = normalized.split(fromText).join(toText);
  });

  return normalized;
}

function normalizeDisplayText(value) {
  return proofreadUiCopy(toEnglishDigits(value));
}

function normalizeDigitsInAttributes(element) {
  const attrsToNormalize = ["placeholder", "title", "aria-label"];
  attrsToNormalize.forEach((attr) => {
    if (!element.hasAttribute(attr)) return;
    const raw = element.getAttribute(attr);
    const normalized = normalizeDisplayText(raw);
    if (normalized !== raw) {
      element.setAttribute(attr, normalized);
    }
  });
}

function normalizeDigitsInFormField(element) {
  if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)) {
    return;
  }

  if (element instanceof HTMLInputElement && element.type === "password") {
    return;
  }

  const rawValue = String(element.value ?? "");
  const normalizedValue = toEnglishDigits(rawValue);
  if (normalizedValue === rawValue) return;

  const isFocused = document.activeElement === element;
  const start = isFocused ? element.selectionStart : null;
  const end = isFocused ? element.selectionEnd : null;

  element.value = normalizedValue;

  if (isFocused && start !== null && end !== null) {
    try {
      element.setSelectionRange(start, end);
    } catch {
      // Some input types do not support selection ranges.
    }
  }
}

function normalizeDigitsInNode(node) {
  if (!node) return;

  if (node.nodeType === Node.TEXT_NODE) {
    const parentTag = node.parentElement?.tagName;
    if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(parentTag)) return;
    const rawText = String(node.nodeValue ?? "");
    const normalizedText = normalizeDisplayText(rawText);
    if (normalizedText !== rawText) {
      node.nodeValue = normalizedText;
    }
    return;
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return;

  const element = node;
  if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(element.tagName)) return;

  normalizeDigitsInAttributes(element);
  normalizeDigitsInFormField(element);

  Array.from(element.childNodes).forEach((childNode) => {
    normalizeDigitsInNode(childNode);
  });
}

function applyEnglishDigitsToDocument(rootNode = document.body) {
  if (!rootNode || englishDigitsLock) return;

  englishDigitsLock = true;
  try {
    normalizeDigitsInNode(rootNode);
  } finally {
    englishDigitsLock = false;
  }
}

function patchLocaleStringMethods() {
  if (window.__beReadyLocaleMethodsPatched) return;
  window.__beReadyLocaleMethodsPatched = true;

  const wrapMethod = (prototypeObject, methodName) => {
    const original = prototypeObject?.[methodName];
    if (typeof original !== "function" || original.__beReadyDigitWrapped) return;

    const wrapped = function (...args) {
      return toEnglishDigits(original.apply(this, args));
    };

    Object.defineProperty(wrapped, "__beReadyDigitWrapped", {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false,
    });

    prototypeObject[methodName] = wrapped;
  };

  wrapMethod(Number.prototype, "toLocaleString");
  wrapMethod(Date.prototype, "toLocaleString");
  wrapMethod(Date.prototype, "toLocaleDateString");
  wrapMethod(Date.prototype, "toLocaleTimeString");
}

function bindEnglishDigitInputNormalization() {
  if (window.__beReadyDigitInputBound) return;
  window.__beReadyDigitInputBound = true;

  document.addEventListener(
    "input",
    (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) {
        return;
      }

      normalizeDigitsInFormField(target);
    },
    true,
  );
}

function startEnglishDigitsObserver() {
  if (englishDigitsObserver || !document.body) return;

  englishDigitsObserver = new MutationObserver((mutations) => {
    if (englishDigitsLock) return;

    englishDigitsLock = true;
    try {
      mutations.forEach((mutation) => {
        if (mutation.type === "characterData") {
          normalizeDigitsInNode(mutation.target);
          return;
        }

        if (mutation.type === "attributes") {
          normalizeDigitsInNode(mutation.target);
          return;
        }

        mutation.addedNodes.forEach((addedNode) => {
          normalizeDigitsInNode(addedNode);
        });
      });
    } finally {
      englishDigitsLock = false;
    }
  });

  englishDigitsObserver.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["placeholder", "title", "aria-label", "value"],
  });
}

function initializeEnglishDigitsPolicy() {
  patchLocaleStringMethods();
  bindEnglishDigitInputNormalization();

  if (document.body) {
    applyEnglishDigitsToDocument(document.body);
    startEnglishDigitsObserver();
  }
}

if (typeof window !== "undefined") {
  window.toEnglishDigits = toEnglishDigits;
}

function updateThemeButtonIcon(isLight) {
  const btn =
    cachedElements.themeBtn || document.querySelector(".theme-toggle");
  if (btn) {
    btn.textContent = isLight
      ? THEME_CONFIG.ICON_LIGHT
      : THEME_CONFIG.ICON_DARK;
    cachedElements.themeBtn = btn;
  }
}

/**
 * Toggle between dark and light themes.
 * Persists user preference to localStorage.
 */
function toggleTheme() {
  const body = document.body;
  body.classList.toggle("light-mode");

  const isLight = body.classList.contains("light-mode");
  updateThemeButtonIcon(isLight);
  safeSetToStorage(
    THEME_CONFIG.STORAGE_KEY,
    isLight ? THEME_CONFIG.LIGHT : THEME_CONFIG.DARK,
  );
}

/**
 * Load saved theme from localStorage on page load.
 */
function loadTheme() {
  const savedTheme = safeGetFromStorage(
    THEME_CONFIG.STORAGE_KEY,
    THEME_CONFIG.LIGHT,
  );

  if (savedTheme === THEME_CONFIG.LIGHT) {
    document.body.classList.add("light-mode");
  }

  updateThemeButtonIcon(savedTheme === THEME_CONFIG.LIGHT);
}

/**
 * Update active language button styling
 */
function updateActiveLangButton(lang) {
  cachedElements.langBtns = document.querySelectorAll(".lang-btn");
  cachedElements.langBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });
}

function getCurrentPageName() {
  const raw = window.location.pathname.split("/").pop();
  return raw || "login.html";
}

function resolveUiLanguage() {
  const lang =
    typeof getCurrentLanguage === "function"
      ? String(getCurrentLanguage())
      : String(document.documentElement.lang || "ar");

  return lang.toLowerCase().startsWith("en") ? "en" : "ar";
}

function isUserLoggedIn() {
  return (
    typeof API !== "undefined" &&
    API.auth &&
    typeof API.auth.isLoggedIn === "function" &&
    API.auth.isLoggedIn()
  );
}

function getCurrentUserInfo() {
  try {
    if (
      typeof API !== "undefined" &&
      API.auth &&
      typeof API.auth.getUser === "function"
    ) {
      const apiUser = API.auth.getUser();
      if (apiUser && typeof apiUser === "object") return apiUser;
    }
  } catch {
    // Ignore API user retrieval errors and fallback to localStorage.
  }

  try {
    const raw = localStorage.getItem("currentUser");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function normalizeUserRole(roleValue) {
  const normalized = String(roleValue || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

  return ROLE_ALIASES[normalized] || normalized;
}

function getCurrentUserRole() {
  const user = getCurrentUserInfo();
  const roleCandidate =
    user?.role || user?.userRole || user?.type || user?.accountType || "";
  const normalizedRole = normalizeUserRole(roleCandidate);
  if (normalizedRole) return normalizedRole;
  return isUserLoggedIn() ? "employee" : "";
}

function hasRequiredRole(requiredRoles = []) {
  const required = Array.isArray(requiredRoles)
    ? requiredRoles.map((item) => normalizeUserRole(item)).filter(Boolean)
    : [];

  if (!required.length) return true;
  return isUserLoggedIn();
}

function canAccessPage(pageName) {
  const page = String(pageName || "").trim();
  if (!page) return true;
  const requiredRoles = ACCESS_CONFIG.PAGE_ROLE_REQUIREMENTS[page];
  if (!Array.isArray(requiredRoles) || !requiredRoles.length) return true;
  return hasRequiredRole(requiredRoles);
}

function getRoleLabel(roleName = "", lang = resolveUiLanguage()) {
  const role = normalizeUserRole(roleName);
  const entry = ROLE_LABELS[role];
  if (!entry) return role || (lang === "en" ? "Unknown" : "غير معروف");
  return lang === "en" ? entry.en : entry.ar;
}

function resolveMinRequiredRole(requiredRoles = []) {
  const normalized = Array.isArray(requiredRoles)
    ? requiredRoles.map((role) => normalizeUserRole(role)).filter(Boolean)
    : [];

  for (const role of ROLE_HIERARCHY) {
    if (normalized.includes(role)) return role;
  }

  return normalized[0] || "";
}

function getAccessReasonText(requiredRoles = [], lang = resolveUiLanguage()) {
  const minRole = resolveMinRequiredRole(requiredRoles);
  if (!minRole) {
    return lang === "en" ? "Role-restricted access" : "الوصول مقيّد حسب الرتبة";
  }

  const roleLabel = getRoleLabel(minRole, lang);
  if (minRole === "admin") {
    return lang === "en"
      ? `Requires ${roleLabel} role`
      : `يتطلب رتبة ${roleLabel}`;
  }

  return lang === "en"
    ? `Requires ${roleLabel} role or higher`
    : `يتطلب رتبة ${roleLabel} أو أعلى`;
}

function getRoleAccessSnapshot() {
  const lang = resolveUiLanguage();
  const currentRole = getCurrentUserRole();

  const hidden = [];
  const visible = [];

  ACCESS_EXPLANATION_FEATURES.forEach((feature) => {
    const page = String(feature.href || "").trim();
    if (!page) return;

    const requiredRoles = ACCESS_CONFIG.PAGE_ROLE_REQUIREMENTS[page] || [];
    const featureLabel = lang === "en" ? feature.en : feature.ar;

    if (canAccessPage(page)) {
      visible.push(featureLabel);
      return;
    }

    hidden.push({
      label: featureLabel,
      reason: getAccessReasonText(requiredRoles, lang),
    });
  });

  return {
    lang,
    role: currentRole,
    roleLabel: getRoleLabel(currentRole, lang),
    visible,
    hidden,
  };
}

function closeRoleAccessInfo() {
  const modal = document.getElementById("role-access-info-modal");
  if (!modal) return;
  modal.classList.remove("show");
}

function ensureRoleAccessInfoModal() {
  let modal = document.getElementById("role-access-info-modal");
  if (modal) return modal;

  modal = document.createElement("div");
  modal.id = "role-access-info-modal";
  modal.className = "role-access-modal";
  modal.innerHTML = `
    <div class="role-access-modal-card" role="dialog" aria-modal="true" aria-labelledby="role-access-modal-title">
      <div class="role-access-modal-head">
        <h3 id="role-access-modal-title"></h3>
        <button type="button" class="role-access-close" aria-label="Close" onclick="closeRoleAccessInfo()">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <p class="role-access-modal-sub" id="role-access-modal-sub"></p>
      <div class="role-access-modal-body">
        <h4 id="role-access-hidden-title"></h4>
        <ul id="role-access-hidden-list"></ul>
      </div>
    </div>
  `;

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeRoleAccessInfo();
    }
  });

  document.body.appendChild(modal);
  return modal;
}

function openRoleAccessInfo() {
  if (!isUserLoggedIn()) return;

  const modal = ensureRoleAccessInfoModal();
  const snapshot = getRoleAccessSnapshot();
  const isEn = snapshot.lang === "en";

  const title = document.getElementById("role-access-modal-title");
  const sub = document.getElementById("role-access-modal-sub");
  const hiddenTitle = document.getElementById("role-access-hidden-title");
  const hiddenList = document.getElementById("role-access-hidden-list");

  if (title) {
    title.textContent = isEn
      ? "Why Some Options Are Hidden"
      : "لماذا بعض الخيارات مخفية";
  }

  if (sub) {
    sub.textContent = isEn
      ? `Your current role: ${snapshot.roleLabel}`
      : `رتبتك الحالية: ${snapshot.roleLabel}`;
  }

  if (hiddenTitle) {
    hiddenTitle.textContent = isEn
      ? "Unavailable options for your role"
      : "الخيارات غير المتاحة لرتبتك";
  }

  if (hiddenList) {
    if (!snapshot.hidden.length) {
      hiddenList.innerHTML = `<li>${isEn ? "You currently have access to all modules configured for this account." : "لديك حالياً صلاحية الوصول إلى كل الوحدات المفعلة لهذا الحساب."}</li>`;
    } else {
      hiddenList.innerHTML = snapshot.hidden
        .map(
          (item) =>
            `<li><strong>${item.label}</strong><span>${item.reason}</span></li>`,
        )
        .join("");
    }
  }

  modal.classList.add("show");
}

function renderRoleVisibilityHint() {
  const existing = document.getElementById("role-visibility-hint");
  if (existing) existing.remove();

  if (!isUserLoggedIn()) return;

  const snapshot = getRoleAccessSnapshot();
  if (!snapshot.hidden.length) return;

  const container =
    document.querySelector("main .container") || document.querySelector("main");
  if (!container) return;

  const isEn = snapshot.lang === "en";
  const hint = document.createElement("div");
  hint.id = "role-visibility-hint";
  hint.className = "role-visibility-hint";
  hint.innerHTML = `
    <div class="role-visibility-hint-text">
      ${
        isEn
          ? `Some menu options are hidden for your role (${snapshot.roleLabel}).`
          : `بعض الخيارات مخفية حسب رتبتك الحالية (${snapshot.roleLabel}).`
      }
    </div>
    <button type="button" class="role-visibility-hint-btn" onclick="openRoleAccessInfo()">
      ${isEn ? "View Details" : "عرض التفاصيل"}
    </button>
  `;

  container.prepend(hint);
}

function canManageAccounts() {
  return isUserLoggedIn();
}

if (typeof window !== "undefined") {
  window.Authz = {
    getCurrentUserInfo,
    getCurrentUserRole,
    hasRequiredRole,
    canManageAccounts,
    canAccessPage,
    getRoleAccessSnapshot,
    openRoleAccessInfo,
    closeRoleAccessInfo,
  };

  window.openRoleAccessInfo = openRoleAccessInfo;
  window.closeRoleAccessInfo = closeRoleAccessInfo;
}

function ensureLayoutToggleIcon() {
  const buttons = document.querySelectorAll(".layout-toggle");
  buttons.forEach((btn) => {
    if (btn.querySelector(".burger-icon")) return;
    btn.innerHTML =
      '<span class="burger-icon" aria-hidden="true"><span></span><span></span><span></span></span>';
  });
}

function setLayoutToggleState(layout) {
  const buttons = document.querySelectorAll(".layout-toggle");
  const isEnglish = resolveUiLanguage() === "en";
  const labelByLayout = {
    top: isEnglish
      ? "Switch to right sidebar menu"
      : "التحويل إلى القائمة الجانبية اليمنى",
    right: isEnglish ? "Return to top menu" : "العودة إلى القائمة العلوية",
  };

  buttons.forEach((btn) => {
    btn.classList.remove("layout-state-top", "layout-state-right");
    btn.classList.add(`layout-state-${layout}`);
    const label = labelByLayout[layout] || labelByLayout.top;
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
  });
}

function normalizeLayout(layout) {
  return layout === LAYOUT_CONFIG.RIGHT ? LAYOUT_CONFIG.RIGHT : LAYOUT_CONFIG.TOP;
}

function markLayoutToggleTransition() {
  const buttons = document.querySelectorAll(".layout-toggle");
  buttons.forEach((btn) => {
    btn.classList.add("layout-toggle-spin");
    setTimeout(() => {
      btn.classList.remove("layout-toggle-spin");
    }, 340);
  });
}

function renderUnifiedNavigation(isLoggedIn, page) {
  const navs = document.querySelectorAll("header nav");
  const useEnglish = resolveUiLanguage() === "en";
  const sourceTabs = isLoggedIn ? NAV_CONFIG.AUTHENTICATED : NAV_CONFIG.GUEST;
  const tabs = isLoggedIn
    ? sourceTabs.filter((tab) => {
        if (!tab.href) return false;
        return canAccessPage(tab.href) && hasRequiredRole(tab.roles || []);
      })
    : sourceTabs;

  navs.forEach((nav) => {
    nav.innerHTML = tabs
      .map((tab) => {
        const isActive = tab.href === page;
        const className = isActive ? ' class="active"' : "";
        const ariaCurrent = isActive ? ' aria-current="page"' : "";
        const label = useEnglish ? tab.fallbackEn : tab.fallbackAr;

        return `<a href="${tab.href}" data-i18n="${tab.i18n}"${className}${ariaCurrent}><i class="${tab.icon}"></i> ${label}</a>`;
      })
      .join("");
  });
}

function renderRationalBreadcrumbs(page) {
  document
    .querySelectorAll(".smart-breadcrumb-wrap")
    .forEach((node) => node.remove());

  if (!isUserLoggedIn() || page === "dashboard.html" || page === "login.html") {
    return;
  }

  const labels = BREADCRUMB_CONFIG[page];
  if (!labels) return;

  const container =
    document.querySelector("main .container") || document.querySelector("main");
  if (!container) return;

  const lang = resolveUiLanguage();
  const dashboardLabel = lang === "en" ? "Dashboard" : "لوحة التحكم";
  const backLabel =
    lang === "en" ? "Back to dashboard" : "العودة للوحة التحكم";
  const ariaLabel = lang === "en" ? "Breadcrumb" : "مسار التنقل";
  const arrowIcon = lang === "en" ? "fa-arrow-left" : "fa-arrow-right";

  const wrap = document.createElement("div");
  wrap.className = "smart-breadcrumb-wrap";
  wrap.innerHTML = `
    <nav class="smart-breadcrumb" aria-label="${ariaLabel}">
      <a href="dashboard.html">${dashboardLabel}</a>
      <span class="sep">/</span>
      <span aria-current="page">${labels[lang]}</span>
    </nav>
    <a class="smart-breadcrumb-back" href="dashboard.html">
      <i class="fa-solid ${arrowIcon}"></i>
      <span>${backLabel}</span>
    </a>
  `;

  container.prepend(wrap);
}

function ensurePageLoadingOverlay() {
  let overlay = document.getElementById("page-loading-overlay");
  if (overlay) return overlay;

  overlay = document.createElement("div");
  overlay.id = "page-loading-overlay";
  overlay.className = "page-loading-overlay";
  overlay.innerHTML = `
    <div class="page-loading-box" role="status" aria-live="polite" aria-atomic="true">
      <span class="page-loading-spinner" aria-hidden="true"></span>
      <span class="page-loading-text">Loading...</span>
    </div>
  `;

  document.body.appendChild(overlay);
  return overlay;
}

function showPageLoadingOverlay() {
  const overlay = ensurePageLoadingOverlay();
  const textEl = overlay.querySelector(".page-loading-text");
  const isEnglish = resolveUiLanguage() === "en";
  if (textEl) {
    textEl.textContent = isEnglish ? "Loading page..." : "جاري تحميل الصفحة...";
  }
  overlay.classList.add("show");
}

function hidePageLoadingOverlay() {
  const overlay = document.getElementById("page-loading-overlay");
  if (!overlay) return;
  overlay.classList.remove("show");
}

function bindNavigationLoadingFeedback() {
  if (navLoadingBound) return;
  navLoadingBound = true;

  document.addEventListener(
    "click",
    (event) => {
      if (event.defaultPrevented) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const link = event.target.closest("a[href]");
      if (!link) return;

      if (!link.closest("header nav") && !link.closest(".smart-breadcrumb-wrap")) {
        return;
      }

      const href = String(link.getAttribute("href") || "").trim();
      if (!href || href.startsWith("#")) return;
      if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(href) || href.startsWith("//")) {
        return;
      }

      const page = href.split("?")[0].split("#")[0];
      if (!PAGE_LOADING_CONFIG.INTERNAL_NAV_TARGETS.has(page)) {
        return;
      }

      if (page === getCurrentPageName()) return;

      showPageLoadingOverlay();
    },
    true,
  );

  window.addEventListener("pageshow", hidePageLoadingOverlay);
  window.addEventListener("load", hidePageLoadingOverlay);
}

function optimizeMediaAssets() {
  const images = document.querySelectorAll("img");
  images.forEach((img) => {
    if (!img.hasAttribute("decoding")) {
      img.setAttribute("decoding", "async");
    }

    const isHeaderLogo = Boolean(img.closest(".logo-icon"));

    if (!img.hasAttribute("loading")) {
      img.setAttribute("loading", isHeaderLogo ? "eager" : "lazy");
    }

    if (isHeaderLogo && !img.hasAttribute("fetchpriority")) {
      img.setAttribute("fetchpriority", "high");
    }
  });
}

function applyInteractionOptimizations() {
  if (IS_TOUCH_DEVICE) {
    document.body.classList.add("touch-ui");
  }

  if (PREFERS_REDUCED_MOTION) {
    document.body.classList.add("reduced-motion");
  }
}

function enforceAccessRules() {
  const isLoggedIn = isUserLoggedIn();
  const page = getCurrentPageName();

  if (isLoggedIn && ACCESS_CONFIG.GUEST_ONLY_PAGES.has(page)) {
    window.location.href = "dashboard.html";
    return false;
  }

  if (!isLoggedIn && ACCESS_CONFIG.AUTH_REQUIRED_PAGES.has(page)) {
    window.location.href = "login.html";
    return false;
  }

  if (!isLoggedIn && !ACCESS_CONFIG.GUEST_ALLOWED_PAGES.has(page)) {
    window.location.href = "login.html";
    return false;
  }

  if (isLoggedIn && page === "login.html") {
    window.location.href = "dashboard.html";
    return false;
  }

  if (isLoggedIn && !canAccessPage(page)) {
    window.location.href = "dashboard.html";
    return false;
  }

  renderUnifiedNavigation(isLoggedIn, page);
  renderRationalBreadcrumbs(page);
  renderRoleVisibilityHint();

  return true;
}

/**
 * Initialize header controls: theme loading + active language button.
 * Call this in DOMContentLoaded.
 */
function initHeaderControls() {
  initializeEnglishDigitsPolicy();
  ensureLayoutToggleIcon();
  optimizeMediaAssets();
  applyInteractionOptimizations();
  bindNavigationLoadingFeedback();
  hidePageLoadingOverlay();
  loadTheme();
  loadLayout();

  if (!enforceAccessRules()) return;

  if (!IS_TOUCH_DEVICE) {
    create3DOrbs();
    init3DTiltCards();
  }

  const currentLang =
    typeof getCurrentLanguage === "function" ? getCurrentLanguage() : "ar";
  updateActiveLangButton(currentLang);

  if (typeof applyLanguage === "function") {
    applyLanguage(currentLang);
  }

  renderRationalBreadcrumbs(getCurrentPageName());

  if (!roleHintBound) {
    roleHintBound = true;
    window.addEventListener("languageChanged", () => {
      renderRoleVisibilityHint();
    });
  }
}

/**
 * Factory function to create animated elements with depth effect
 */
function createAnimatedElement(config) {
  const {
    containerSelector = "body",
    className,
    symbols,
    count = 20,
    getSize,
    getDuration,
    getDelay,
    getOpacity,
    getBlur,
  } = config;

  const container = document.querySelector(containerSelector);
  if (!container) return;

  for (let i = 0; i < count; i++) {
    const element = document.createElement("div");
    element.className = className;

    const depth = Math.random();
    const symbol = symbols[Math.floor(Math.random() * symbols.length)];
    const size = getSize(depth);
    const duration = getDuration();
    const delay = getDelay();
    const opacity = getOpacity(depth);
    const blur = getBlur(depth);

    element.textContent = symbol;
    element.style.cssText = `
            position: fixed;
            color: ${ANIMATION_CONFIG.COLOR.PRIMARY}, ${opacity});
            font-size: ${size}px;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: ${className === "particle" ? "float" : "orbFloat"} ${duration}s ease-in-out infinite;
            animation-delay: ${delay}s;
            pointer-events: none;
            z-index: 0;
            filter: blur(${blur}px);
            will-change: transform${className === "orb-3d" ? ", opacity" : ""};
            ${className === "orb-3d" ? "transform-style: preserve-3d;" : ""}
            ${className === "particle" ? `text-shadow: 0 0 ${10 + (1 - depth) * 15}px ${ANIMATION_CONFIG.COLOR.PRIMARY}, ${0.2 + (1 - depth) * 0.3});` : ""}
        `;
    container.appendChild(element);
  }
}

/**
 * Create floating particle effect with 3D depth.
 * @param {string} containerSelector - CSS selector for particle container.
 * @param {number} count - Number of particles.
 */
function createParticles(containerSelector = "body", count = 20) {
  if (PREFERS_REDUCED_MOTION) return;

  const safeCount = IS_TOUCH_DEVICE ? Math.min(count, 8) : count;

  createAnimatedElement({
    containerSelector,
    className: "particle",
    symbols: ANIMATION_CONFIG.PARTICLE.SYMBOLS,
    count: safeCount,
    getSize: () =>
      Math.random() *
      (ANIMATION_CONFIG.PARTICLE.SIZE_MAX -
        ANIMATION_CONFIG.PARTICLE.SIZE_MIN) +
      ANIMATION_CONFIG.PARTICLE.SIZE_MIN,
    getDuration: () =>
      Math.random() *
      (ANIMATION_CONFIG.PARTICLE.DURATION_MAX -
        ANIMATION_CONFIG.PARTICLE.DURATION_MIN) +
      ANIMATION_CONFIG.PARTICLE.DURATION_MIN,
    getDelay: () => Math.random() * ANIMATION_CONFIG.PARTICLE.DELAY_MAX,
    getOpacity: (depth) =>
      ANIMATION_CONFIG.PARTICLE.OPACITY_MIN +
      (1 - depth) *
      (ANIMATION_CONFIG.PARTICLE.OPACITY_MAX -
        ANIMATION_CONFIG.PARTICLE.OPACITY_MIN),
    getBlur: (depth) => depth * 1.5,
  });
}

/**
 * Create 3D floating orbs as background decoration.
 * Enhanced with depth layers, varying shapes, and glow effects.
 */
function create3DOrbs() {
  if (IS_TOUCH_DEVICE || PREFERS_REDUCED_MOTION) return;

  const count =
    window.innerWidth < ANIMATION_CONFIG.ORB.MOBILE_BREAKPOINT
      ? ANIMATION_CONFIG.ORB.COUNT_MOBILE
      : ANIMATION_CONFIG.ORB.COUNT_DESKTOP;

  createAnimatedElement({
    containerSelector: "body",
    className: "orb-3d",
    symbols: ANIMATION_CONFIG.ORB.SHAPES,
    count,
    getSize: () =>
      Math.random() *
      (ANIMATION_CONFIG.ORB.SIZE_MAX - ANIMATION_CONFIG.ORB.SIZE_MIN) +
      ANIMATION_CONFIG.ORB.SIZE_MIN,
    getDuration: () =>
      Math.random() *
      (ANIMATION_CONFIG.ORB.DURATION_MAX -
        ANIMATION_CONFIG.ORB.DURATION_MIN) +
      ANIMATION_CONFIG.ORB.DURATION_MIN,
    getDelay: () => Math.random() * ANIMATION_CONFIG.ORB.DELAY_MAX,
    getOpacity: (depth) => 0.03 + (1 - depth) * 0.08,
    getBlur: (depth) => depth * 2.5,
  });
}

/**
 * Reset card transforms with optional animation
 */
function resetCardTransforms(cards, animate = false) {
  cards.forEach((card) => {
    card.style.transform = "";
    card.style.boxShadow = "";

    if (animate) {
      card.style.transition = `transform 0.6s cubic-bezier(0.23, 1, 0.32, 1), box-shadow 0.6s ease`;
      setTimeout(() => {
        card.style.transition = "";
      }, ANIMATION_CONFIG.TILT.TRANSITION_DURATION);
    }
  });
}

/**
 * Initialize enhanced 3D tilt effect on cards using mouse movement.
 * Features: dynamic radial glow, depth-based tilt, smooth spring animation.
 * Throttled for performance. Disabled on touch devices.
 * ⚠️ Memory leak fixed: Properly cleanup event listeners
 */
let mouseMoveHandler = null;
let mouseLeaveHandler = null;
let mutationObserver = null;

function init3DTiltCards() {
  if (IS_TOUCH_DEVICE || PREFERS_REDUCED_MOTION) return;

  // Cleanup existing listeners first
  if (mouseMoveHandler) {
    document.removeEventListener("mousemove", mouseMoveHandler);
  }
  if (mouseLeaveHandler) {
    document.removeEventListener("mouseleave", mouseLeaveHandler);
  }
  if (mutationObserver) {
    mutationObserver.disconnect();
  }

  const TILT_SELECTORS =
    ".card, .stat-card, .feature-card, .quick-action-card, .sys-control-card, .security-card, .device-card";
  let ticking = false;
  let cardCache = null;
  let lastCacheTime = 0;
  const CACHE_DURATION = 2000; // Cache for 2 seconds

  function getCards() {
    const now = Date.now();
    if (!cardCache || now - lastCacheTime > CACHE_DURATION) {
      cardCache = document.querySelectorAll(TILT_SELECTORS);
      lastCacheTime = now;
    }
    return cardCache;
  }

  mouseMoveHandler = function (e) {
    if (ticking) return;
    ticking = true;

    requestAnimationFrame(function () {
      const cards = getCards();

      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const cardCenterX = rect.left + rect.width / 2;
        const cardCenterY = rect.top + rect.height / 2;
        const distX = e.clientX - cardCenterX;
        const distY = e.clientY - cardCenterY;
        const maxDist = ANIMATION_CONFIG.TILT.MAX_DISTANCE;

        if (Math.abs(distX) < maxDist && Math.abs(distY) < maxDist) {
          const proximity =
            1 - Math.sqrt(distX * distX + distY * distY) / maxDist;
          const tiltStrength = ANIMATION_CONFIG.TILT.STRENGTH;
          const rotateY = (distX / maxDist) * tiltStrength;
          const rotateX = -(distY / maxDist) * tiltStrength;
          const translateZ =
            proximity * ANIMATION_CONFIG.TILT.TRANSLATE_Z_MULTIPLIER;
          const glowIntensity =
            proximity * ANIMATION_CONFIG.TILT.GLOW_INTENSITY_MULTIPLIER;
          const scale = 1 + proximity * ANIMATION_CONFIG.TILT.SCALE_MULTIPLIER;

          card.style.transform = `perspective(${ANIMATION_CONFIG.TILT.PERSPECTIVE}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(${translateZ}px) scale(${scale})`;
          card.style.boxShadow = `0 ${10 + translateZ}px ${30 + translateZ}px ${ANIMATION_CONFIG.COLOR.PRIMARY}, ${glowIntensity}), 0 0 ${glowIntensity * 60}px ${ANIMATION_CONFIG.COLOR.PRIMARY}, ${glowIntensity * 0.3})`;

          const mouseXPercent = ((e.clientX - rect.left) / rect.width) * 100;
          const mouseYPercent = ((e.clientY - rect.top) / rect.height) * 100;
          card.style.setProperty("--mouse-x", mouseXPercent + "%");
          card.style.setProperty("--mouse-y", mouseYPercent + "%");
        } else {
          resetCardTransforms([card], false);
        }
      });
      ticking = false;
    });
  };

  mouseLeaveHandler = function () {
    const cards = getCards();
    resetCardTransforms(cards, true);
  };

  document.addEventListener("mousemove", mouseMoveHandler);
  document.addEventListener("mouseleave", mouseLeaveHandler);

  // Update cache when DOM changes
  mutationObserver = new MutationObserver(() => {
    cardCache = null;
  });
  mutationObserver.observe(document.body, { childList: true, subtree: true });
}

/**
 * Cleanup 3D tilt effects and event listeners
 * Call this before page unload or when re-initializing
 */
function cleanup3DTiltCards() {
  if (mouseMoveHandler) {
    document.removeEventListener("mousemove", mouseMoveHandler);
    mouseMoveHandler = null;
  }
  if (mouseLeaveHandler) {
    document.removeEventListener("mouseleave", mouseLeaveHandler);
    mouseLeaveHandler = null;
  }
  if (mutationObserver) {
    mutationObserver.disconnect();
    mutationObserver = null;
  }
}

// Cleanup on page unload to prevent memory leaks
window.addEventListener("beforeunload", () => {
  cleanup3DTiltCards();
});

// Listen for language changes from language.js
window.addEventListener("languageChanged", (e) => {
  const lang = e.detail.language;
  updateActiveLangButton(lang);
  renderUnifiedNavigation(isUserLoggedIn(), getCurrentPageName());
  renderRationalBreadcrumbs(getCurrentPageName());
  renderRoleVisibilityHint();
  const activeLayout = normalizeLayout(
    safeGetFromStorage(LAYOUT_CONFIG.STORAGE_KEY, LAYOUT_CONFIG.TOP),
  );
  setLayoutToggleState(activeLayout);
  setTimeout(() => {
    applyEnglishDigitsToDocument(document.body);
  }, 0);
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initializeEnglishDigitsPolicy();
  });
} else {
  initializeEnglishDigitsPolicy();
}

/**
 * Show footer modal for Privacy, Terms, or Contact.
 * @param {string} type - 'privacy' | 'terms' | 'contact'
 */
function showFooterModal(type) {
  const lang = getCurrentLanguage();
  const content = {
    privacy: {
      ar: `🔒 سياسة الخصوصية\n\n• نحن نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية.\n• لا نشارك معلوماتك مع أطراف ثالثة دون موافقتك.\n• يتم تشفير جميع البيانات باستخدام بروتوكولات أمان متقدمة.\n• يمكنك طلب حذف بياناتك في أي وقت.\n• نستخدم ملفات تعريف الارتباط لتحسين تجربتك.\n\n© ${new Date().getFullYear()} Be Ready - جميع الحقوق محفوظة.`,
      en: `🔒 Privacy Policy\n\n• We respect your privacy and are committed to protecting your personal data.\n• We do not share your information with third parties without your consent.\n• All data is encrypted using advanced security protocols.\n• You can request deletion of your data at any time.\n• We use cookies to improve your experience.\n\n© ${new Date().getFullYear()} Be Ready - All rights reserved.`,
    },
    terms: {
      ar: `📋 الشروط والأحكام\n\n• باستخدامك لهذا النظام، فإنك توافق على هذه الشروط.\n• يجب عدم محاولة الوصول غير المصرح به إلى النظام.\n• تتحمل المسؤولية الكاملة عن أمان حسابك.\n• نحتفظ بالحق في تعديل هذه الشروط في أي وقت.\n• يُحظر استخدام النظام لأغراض غير قانونية.\n• في حالة مخالفة الشروط، يحق لنا تعليق حسابك.\n\n© ${new Date().getFullYear()} Be Ready - جميع الحقوق محفوظة.`,
      en: `📋 Terms & Conditions\n\n• By using this system, you agree to these terms.\n• Unauthorized access attempts are strictly prohibited.\n• You are fully responsible for your account security.\n• We reserve the right to modify these terms at any time.\n• Using the system for illegal purposes is prohibited.\n• Violation of terms may result in account suspension.\n\n© ${new Date().getFullYear()} Be Ready - All rights reserved.`,
    },
    contact: {
      ar: `📞 اتصل بنا\n\n📧 البريد الإلكتروني: support@beready.com.eg\n📱 الهاتف: +20 2 1234 5678\n🏢 العنوان: القاهرة، جمهورية مصر العربية\n⏰ ساعات العمل: الأحد - الخميس، 8 صباحاً - 5 مساءً\n\n💬 للدعم الفني: tech@beready.com.eg\n🌐 الموقع: www.beready.com.eg\n\nنسعد بتواصلكم! 😊`,
      en: `📞 Contact Us\n\n📧 Email: support@beready.com.eg\n📱 Phone: +20 2 1234 5678\n🏢 Address: Cairo, Egypt\n⏰ Working Hours: Sun - Thu, 8 AM - 5 PM\n\n💬 Tech Support: tech@beready.com.eg\n🌐 Website: www.beready.com.eg\n\nWe'd love to hear from you! 😊`,
    },
  };
  alert(content[type][lang]);
}

/* ============================================
   Layout Management
   ============================================ */

function loadLayout() {
  ensureLayoutToggleIcon();
  const savedLayout = safeGetFromStorage(
    LAYOUT_CONFIG.STORAGE_KEY,
    LAYOUT_CONFIG.TOP,
  );
  const normalizedLayout = normalizeLayout(savedLayout);
  safeSetToStorage(LAYOUT_CONFIG.STORAGE_KEY, normalizedLayout);
  applyLayout(normalizedLayout);
}

function toggleLayout() {
  ensureLayoutToggleIcon();
  const currentLayout = normalizeLayout(
    safeGetFromStorage(
      LAYOUT_CONFIG.STORAGE_KEY,
      LAYOUT_CONFIG.TOP,
    ),
  );
  const nextIndex =
    (LAYOUT_CONFIG.LAYOUTS.indexOf(currentLayout) + 1) %
    LAYOUT_CONFIG.LAYOUTS.length;
  const nextLayout = LAYOUT_CONFIG.LAYOUTS[nextIndex];
  markLayoutToggleTransition();
  safeSetToStorage(LAYOUT_CONFIG.STORAGE_KEY, nextLayout);
  applyLayout(nextLayout);
}

function applyLayout(layout) {
  const normalizedLayout = normalizeLayout(layout);

  // Remove all layout classes
  LAYOUT_CONFIG.LAYOUTS.forEach((l) => {
    document.body.classList.remove(`layout-${l}`);
  });
  document.body.classList.remove("layout-left");
  document.body.classList.remove("layout-side");
  document.body.classList.remove("layout-top");

  // Add appropriate classes
  if (normalizedLayout === LAYOUT_CONFIG.RIGHT) {
    document.body.classList.add("layout-side", `layout-${normalizedLayout}`);
  } else {
    document.body.classList.add("layout-top");
  }

  setLayoutToggleState(normalizedLayout);
}
