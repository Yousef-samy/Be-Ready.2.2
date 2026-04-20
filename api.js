/* ============================================
   Be Ready - API Client Utility
   Base URL: Railway Production Server
   ============================================ */

"use strict";

const API = (() => {
  const API_CONFIG = {
    DEFAULT_BASE_URL:
      "https://smart-system-attendance-production-d4bd.up.railway.app",
    STORAGE_BASE_URL_KEY: "apiBaseUrl",
    REQUEST_TIMEOUT_MS: 12000,
    GET_RETRIES: 1,
    RETRY_DELAY_MS: 350,
    GET_CACHE_TTL_MS: 10000,
  };

  const STORAGE_KEYS = {
    TOKEN: "authToken",
    USER: "currentUser",
    COMPANY_CONTEXT: "companyContext",
  };

  const normalizeBaseUrl = (url) => String(url || "").trim().replace(/\/+$/, "");

  const safeStorageGet = (key, fallback = null) => {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  };

  const safeStorageSet = (key, value) => {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  };

  const safeStorageRemove = (key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage errors.
    }
  };

  const resolveBaseUrl = () => {
    const runtimeBaseUrl =
      typeof window !== "undefined" && window.__API_BASE_URL
        ? String(window.__API_BASE_URL)
        : "";
    const storedBaseUrl = safeStorageGet(API_CONFIG.STORAGE_BASE_URL_KEY, "");
    return normalizeBaseUrl(
      runtimeBaseUrl || storedBaseUrl || API_CONFIG.DEFAULT_BASE_URL,
    );
  };

  let baseUrl = resolveBaseUrl();
  const getResponseCache = new Map();

  const cloneData = (data) => {
    if (typeof structuredClone === "function") {
      try {
        return structuredClone(data);
      } catch {
        // Fallback to JSON cloning below.
      }
    }

    try {
      return JSON.parse(JSON.stringify(data));
    } catch {
      return data;
    }
  };

  const cacheKeyForGet = (requestUrl) => {
    const authMarker = safeStorageGet(STORAGE_KEYS.TOKEN, "") ? "auth" : "guest";
    return `${requestUrl}|${authMarker}`;
  };

  const readGetCache = (cacheKey) => {
    const cached = getResponseCache.get(cacheKey);
    if (!cached) return null;

    if (Date.now() - cached.savedAt > API_CONFIG.GET_CACHE_TTL_MS) {
      getResponseCache.delete(cacheKey);
      return null;
    }

    return cloneData(cached.data);
  };

  const writeGetCache = (cacheKey, data) => {
    getResponseCache.set(cacheKey, {
      savedAt: Date.now(),
      data: cloneData(data),
    });
  };

  const clearGetCache = () => {
    getResponseCache.clear();
  };

  const safeReadJson = (key, fallback) => {
    try {
      const raw = safeStorageGet(key, null);
      if (raw === null || raw === undefined || raw === "") {
        return cloneData(fallback);
      }
      const parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined
        ? cloneData(fallback)
        : parsed;
    } catch {
      return cloneData(fallback);
    }
  };

  const safeWriteJson = (key, value) => {
    try {
      return safeStorageSet(key, JSON.stringify(value));
    } catch {
      return false;
    }
  };

  const createId = (prefix) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const todayIsoDate = () => new Date().toISOString().slice(0, 10);

  /* ---- Token Helpers ---- */
  const getToken = () => safeStorageGet(STORAGE_KEYS.TOKEN, "");
  const setToken = (t) => safeStorageSet(STORAGE_KEYS.TOKEN, t);
  const removeToken = () => safeStorageRemove(STORAGE_KEYS.TOKEN);

  const setUser = (u) => {
    try {
      return safeStorageSet(STORAGE_KEYS.USER, JSON.stringify(u));
    } catch {
      return false;
    }
  };

  const getUser = () => {
    try {
      return JSON.parse(safeStorageGet(STORAGE_KEYS.USER, "null") || "null");
    } catch {
      return null;
    }
  };
  const removeUser = () => safeStorageRemove(STORAGE_KEYS.USER);

  const setCompanyContext = (company) => {
    if (!company || typeof company !== "object") return false;
    try {
      return safeStorageSet(STORAGE_KEYS.COMPANY_CONTEXT, JSON.stringify(company));
    } catch {
      return false;
    }
  };

  const getCompanyContext = () => {
    const direct = safeReadJson(STORAGE_KEYS.COMPANY_CONTEXT, null);
    if (direct && typeof direct === "object") return direct;

    const profile = safeReadJson("subscriptionProfile", null);
    if (profile && typeof profile === "object") {
      return {
        companyId: profile.companyId || "",
        companyName: profile.companyName || "",
        companyEmail: profile.companyEmail || "",
        country: profile.country || "",
        selectedPlan: profile.selectedPlan || "",
        selectedPlanName: profile.selectedPlanName || "",
      };
    }
    return null;
  };

  const getUILanguage = () => {
    try {
      if (typeof getCurrentLanguage === "function") {
        const lang = String(getCurrentLanguage() || "").toLowerCase();
        return lang.startsWith("en") ? "en" : "ar";
      }
    } catch {
      // Ignore language helper errors.
    }
    const docLang = String(document?.documentElement?.lang || "ar").toLowerCase();
    return docLang.startsWith("en") ? "en" : "ar";
  };

  const i18nError = (arText, enText) =>
    getUILanguage() === "en" ? enText : arText;

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const decodeJwtPayload = (token) => {
    try {
      const parts = String(token || "").split(".");
      if (parts.length !== 3) return null;
      const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
      const decoded = atob(padded);
      return JSON.parse(decoded);
    } catch {
      return null;
    }
  };

  const isTokenExpired = (token) => {
    if (!token) return true;
    const payload = decodeJwtPayload(token);
    if (!payload || typeof payload.exp !== "number") return false;
    return payload.exp * 1000 <= Date.now();
  };

  /* ---- Auth Headers ---- */
  const authHeaders = () => {
    const h = {
      Accept: "application/json",
      "Content-Type": "application/json",
    };
    const t = getToken();
    if (t) h["Authorization"] = `Bearer ${t}`;
    return h;
  };

  const parseResponseData = async (res) => {
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) {
      try {
        return await res.json();
      } catch {
        return {};
      }
    }

    const text = await res.text();
    if (!text) return {};
    try {
      return JSON.parse(text);
    } catch {
      return { message: text };
    }
  };

  const normalizeBackendValidationMessage = (message) => {
    if (typeof message !== "string") return message;

    if (/@gmail\\\.com\$/.test(message) || /@gmail\.com\$/.test(message)) {
      return i18nError(
        "الخادم الحالي يتطلب بريد Gmail لعمليات المصادقة.",
        "The current backend requires a Gmail address for authentication flows.",
      );
    }

    return message;
  };

  const extractErrorMessage = (data, status) => {
    if (!data) return i18nError(`خطأ ${status}`, `Error ${status}`);
    if (typeof data === "string") return normalizeBackendValidationMessage(data);

    const candidates = [data.message, data.error, data.title, data.detail];

    if (Array.isArray(data.errors) && data.errors.length) {
      const first = data.errors[0];
      if (typeof first === "string") candidates.unshift(first);
      if (first && typeof first.msg === "string") candidates.unshift(first.msg);
      if (first && typeof first.message === "string") candidates.unshift(first.message);
    }

    const found = candidates.find(
      (item) => typeof item === "string" && item.trim().length,
    );
    if (found) {
      return normalizeBackendValidationMessage(found);
    }
    return i18nError(`فشل الطلب (${status})`, `Request failed (${status})`);
  };

  const handleUnauthorized = (suppressAuthRedirect = false) => {
    removeToken();
    removeUser();

    if (suppressAuthRedirect) return;

    const path = String(window.location.pathname || "").toLowerCase();
    if (!path.endsWith("login.html")) {
      window.location.href = "login.html";
    }
  };

  /* ---- Core Request ---- */
  const request = async (endpoint, method = "GET", body = null, options = {}) => {
    const methodUpper = String(method || "GET").toUpperCase();
    const normalizedEndpoint = String(endpoint || "").startsWith("/")
      ? String(endpoint)
      : `/${String(endpoint || "")}`;
    const requestUrl = `${baseUrl}${normalizedEndpoint}`;
    const useCache = methodUpper === "GET" && options.useCache !== false;
    const cacheKey = useCache ? cacheKeyForGet(requestUrl) : "";

    if (useCache) {
      const cachedData = readGetCache(cacheKey);
      if (cachedData !== null) {
        return cachedData;
      }
    } else if (methodUpper !== "GET") {
      clearGetCache();
    }

    const retries = Number.isInteger(options.retries)
      ? Math.max(0, options.retries)
      : methodUpper === "GET"
        ? API_CONFIG.GET_RETRIES
        : 0;

    const timeoutMs =
      Number.isFinite(options.timeoutMs) && options.timeoutMs > 0
        ? options.timeoutMs
        : API_CONFIG.REQUEST_TIMEOUT_MS;

    const suppressAuthRedirect = options.suppressAuthRedirect === true;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const controller =
          typeof AbortController !== "undefined" ? new AbortController() : null;
        const fetchOptions = {
          method: methodUpper,
          headers: authHeaders(),
        };

        if (body !== null && body !== undefined) {
          fetchOptions.body = JSON.stringify(body);
        }

        let timerId = null;
        if (controller) {
          fetchOptions.signal = controller.signal;
          timerId = setTimeout(() => controller.abort(), timeoutMs);
        }

        let res;
        try {
          res = await fetch(requestUrl, fetchOptions);
        } finally {
          if (timerId) clearTimeout(timerId);
        }

        if (res.status === 401) {
          handleUnauthorized(suppressAuthRedirect);
          const unauthorizedError = new Error(
            i18nError("انتهت الجلسة. يرجى تسجيل الدخول مرة أخرى.", "Session expired. Please sign in again."),
          );
          unauthorizedError.code = "UNAUTHORIZED";
          unauthorizedError.status = 401;
          throw unauthorizedError;
        }

        const data = await parseResponseData(res);

        if (!res.ok) {
          const apiError = new Error(extractErrorMessage(data, res.status));
          apiError.status = res.status;
          apiError.data = data;
          throw apiError;
        }

        if (useCache) {
          writeGetCache(cacheKey, data);
        }

        return cloneData(data);
      } catch (err) {
        const isLastAttempt = attempt >= retries;
        const isAbortError = err?.name === "AbortError";
        const isNetworkError = err?.name === "TypeError";
        const isUnauthorized = err?.code === "UNAUTHORIZED";
        const isServerError = Number.isInteger(err?.status) && err.status >= 500;

        if (isUnauthorized) {
          throw err;
        }

        if (!isLastAttempt && (isAbortError || isNetworkError || isServerError)) {
          await sleep(API_CONFIG.RETRY_DELAY_MS * (attempt + 1));
          continue;
        }

        if (isAbortError) {
          throw new Error(
            i18nError(
              "انتهت مهلة الاتصال بالسيرفر. حاول مرة أخرى.",
              "The request timed out. Please try again.",
            ),
          );
        }

        if (isNetworkError) {
          throw new Error(
            i18nError(
              "تعذّر الاتصال بالسيرفر. تحقق من اتصالك بالإنترنت.",
              "Unable to connect to the server. Check your internet connection.",
            ),
          );
        }

        throw err;
      }
    }

    throw new Error(i18nError("تعذّر إتمام الطلب.", "Could not complete the request."));
  };

  const resolveAuthSession = (payload) => {
    const candidates = [
      payload,
      payload?.data,
      payload?.result,
      payload?.payload,
    ];

    let token = "";
    let user = null;

    candidates.forEach((item) => {
      if (!item || typeof item !== "object") return;

      if (!token) {
        const rawToken =
          item.token ||
          item.accessToken ||
          item.access_token ||
          item.jwt ||
          item.idToken ||
          item.id_token;

        if (typeof rawToken === "string" && rawToken.trim()) {
          token = rawToken.trim();
        }
      }

      if (!user) {
        const rawUser =
          item.user || item.currentUser || item.account || item.profile;
        if (rawUser && typeof rawUser === "object") {
          user = rawUser;
        }
      }
    });

    if (!token && typeof payload?.authorization === "string") {
      const authHeader = payload.authorization.trim();
      if (/^Bearer\s+/i.test(authHeader)) {
        token = authHeader.replace(/^Bearer\s+/i, "").trim();
      }
    }

    return { token, user };
  };

  /* ============================================
     AUTH
  ============================================ */
  const auth = {
    /** POST /api/auth/login */
    login: async (email, password) => {
      const data = await request("/api/auth/login", "POST", {
        email,
        password,
      });
      const session = resolveAuthSession(data);
      if (session.token) setToken(session.token);
      if (session.user) setUser(session.user);
      return data;
    },

    /** POST /api/auth/signup */
    signup: async (nameOrPayload, email, password, role = "employee") => {
      const payload =
        nameOrPayload && typeof nameOrPayload === "object"
          ? { ...nameOrPayload }
          : { name: nameOrPayload, email, password, role };

      const data = await request("/api/auth/signup", "POST", payload);
      const session = resolveAuthSession(data);
      if (session.token) setToken(session.token);
      if (session.user) setUser(session.user);
      if (payload.company && typeof payload.company === "object") {
        const userSession = session.user && typeof session.user === "object"
          ? session.user
          : data?.user && typeof data.user === "object"
            ? data.user
            : {};
        const userCompanyId =
          userSession.companyId || userSession.company || "";
        setCompanyContext({
          companyId: userCompanyId || payload.company.companyId || "",
          companyName: payload.company.name || payload.company.companyName || "",
          companyEmail: payload.company.email || payload.company.companyEmail || "",
          country: payload.company.country || "",
          selectedPlan: payload.company.selectedPlan || "",
          selectedPlanName: payload.company.selectedPlanName || "",
        });
      }
      return data;
    },

    /** POST /api/auth/logout */
    logout: async () => {
      try {
        await request("/api/auth/logout", "POST");
      } catch {
        // Even if server error, clear local session
      } finally {
        removeToken();
        removeUser();
        window.location.href = "login.html";
      }
    },

    /** POST /api/auth/forgot-password */
    forgotPassword: async (email) => {
      return request("/api/auth/forgot-password", "POST", { email });
    },

    /** POST /api/auth/reset-password */
    resetPassword: async (email, otp, newPassword) => {
      return request("/api/auth/reset-password", "POST", {
        email,
        otp,
        newPassword,
      });
    },

    /** POST /api/auth/change-password */
    changePassword: async (newPassword, currentPassword = "") => {
      return request("/api/auth/change-password", "POST", {
        currentPassword,
        newPassword,
      });
    },

    isLoggedIn: () => {
      const token = getToken();
      if (!token) return false;
      if (isTokenExpired(token)) {
        removeToken();
        removeUser();
        return false;
      }
      return true;
    },
    getUser,
    getToken,
  };

  const client = {
    getBaseUrl: () => baseUrl,
    setBaseUrl: (url) => {
      const normalized = normalizeBaseUrl(url);
      if (!normalized) {
        throw new Error(
          i18nError("رابط API غير صالح.", "Invalid API base URL."),
        );
      }
      baseUrl = normalized;
      safeStorageSet(API_CONFIG.STORAGE_BASE_URL_KEY, normalized);
      return baseUrl;
    },
    clearBaseUrlOverride: () => {
      safeStorageRemove(API_CONFIG.STORAGE_BASE_URL_KEY);
      baseUrl = resolveBaseUrl();
      return baseUrl;
    },
  };

  /* ============================================
     ADMIN — EMPLOYEES
  ============================================ */
  const employees = {
    /** GET /api/admin/employees */
    getAll: () => request("/api/admin/employees"),

    /** GET /api/admin/employees/:id */
    getById: (id) => request(`/api/admin/employees/${encodeURIComponent(String(id || "").trim())}`),

    /** POST /api/admin/employees */
    add: (nameOrPayload, email, password, role) => {
      const payload =
        nameOrPayload && typeof nameOrPayload === "object"
          ? { ...nameOrPayload }
          : { name: nameOrPayload, email, password, role };

      const company = getCompanyContext();
      if (company && typeof company === "object") {
        if (company.companyId && !payload.companyId) payload.companyId = company.companyId;
        if (company.companyName && !payload.companyName) payload.companyName = company.companyName;
        if (company.companyEmail && !payload.companyEmail) payload.companyEmail = company.companyEmail;
      }

      return request("/api/admin/employees", "POST", payload);
    },

    /** PUT /api/admin/employees/:id */
    update: (id, data) => request(`/api/admin/employees/${id}`, "PUT", data),

    /** PUT /api/admin/employees/:id/ban */
    ban: (id) => request(`/api/admin/employees/${id}/ban`, "PUT"),

    /** PUT /api/admin/employees/:id/unban */
    unban: (id) => request(`/api/admin/employees/${id}/unban`, "PUT"),

    /** DELETE /api/admin/employees/:id */
    delete: (id) => request(`/api/admin/employees/${id}`, "DELETE"),

    /** DELETE /api/admin/employees/:id/card */
    removeCard: (id) => request(`/api/admin/employees/${id}/card`, "DELETE"),

    /** DELETE /api/admin/employees/:id/face */
    removeFace: (id) => request(`/api/admin/employees/${id}/face`, "DELETE"),

    /** GET /api/admin/employees/:id/attendance?from=&to= */
    getAttendance: (id, filters = {}) => {
      const query = new URLSearchParams();
      if (filters.from) query.set("from", String(filters.from));
      if (filters.to) query.set("to", String(filters.to));
      if (filters.fromDate) query.set("from", String(filters.fromDate));
      if (filters.toDate) query.set("to", String(filters.toDate));
      const qs = query.toString();
      const endpoint = qs
        ? `/api/admin/employees/${encodeURIComponent(String(id || "").trim())}/attendance?${qs}`
        : `/api/admin/employees/${encodeURIComponent(String(id || "").trim())}/attendance`;
      return request(endpoint, "GET");
    },
  };

  /* ============================================
     ADMIN — NOTIFICATIONS
  ============================================ */
  const notifications = {
    /** POST /api/admin/notify/employee */
    sendToEmployee: (employeeId, subject, message) =>
      request("/api/admin/notify/employee", "POST", {
        employeeId,
        subject,
        message,
      }),

    /** POST /api/admin/notify/all */
    sendToAll: (subject, message) =>
      request("/api/admin/notify/all", "POST", { subject, message }),

    /** POST /api/admin/notify/bulk (with fallback) */
    sendBulk: async (employeeIds, subject, message) => {
      const ids = Array.isArray(employeeIds)
        ? employeeIds.map((id) => String(id || "").trim()).filter(Boolean)
        : [];

      if (!ids.length) {
        throw new Error(
          i18nError("لا يوجد مستلمون للإرسال.", "No recipients were provided."),
        );
      }

      try {
        return await request("/api/admin/notify/bulk", "POST", {
          employeeIds: ids,
          subject,
          message,
        });
      } catch (err) {
        const endpointUnsupported = [404, 405, 501].includes(err?.status);
        if (!endpointUnsupported) {
          throw err;
        }

        const results = [];
        for (const employeeId of ids) {
          const result = await notifications.sendToEmployee(
            employeeId,
            subject,
            message,
          );
          results.push(result);
        }

        return {
          sent: results.length,
          fallback: true,
          results,
        };
      }
    },
  };

  /* ============================================
     ADMIN — DASHBOARD
  ============================================ */
  const dashboard = {
    /** 
     * GET /api/admin/dashboard 
     * Note: Since GET requests typically cannot have a body in fetch,
     * we append the cardNumber as a query string parameter.
     */
    getData: (cardNumber) => {
      const query = cardNumber ? `?cardNumber=${encodeURIComponent(cardNumber)}` : "";
      return request(`/api/admin/dashboard${query}`, "GET");
    }
  };

  /* ============================================
     LOCAL STORE KEYS
  ============================================ */
  const LOCAL_KEYS = {
    ATTENDANCE_HISTORY: "attendanceHistory",
    VEHICLES: "vehiclesStore",
    COMPLAINTS: "complaintsStore",
    HARDWARE_STATUS: "hardwareConnectivityStatus",
    AUDIT_LOGS: "auditLogsStore",
  };

  const readAuditLogs = () => {
    const list = safeReadJson(LOCAL_KEYS.AUDIT_LOGS, []);
    return Array.isArray(list) ? list : [];
  };

  const writeAuditLogs = (logs) => {
    const rows = Array.isArray(logs) ? logs : [];
    safeWriteJson(LOCAL_KEYS.AUDIT_LOGS, rows.slice(0, 5000));
  };

  const appendAuditLog = (entry) => {
    const payload = entry && typeof entry === "object" ? entry : {};
    const currentUser = getUser() || {};
    const row = {
      id: createId("audit"),
      action: String(payload.action || "unknown"),
      level: String(payload.level || "info").toLowerCase(),
      message: String(payload.message || ""),
      targetId: String(payload.targetId || ""),
      targetType: String(payload.targetType || "employee"),
      details: payload.details && typeof payload.details === "object" ? payload.details : {},
      actor: {
        id: String(currentUser.id || currentUser._id || payload.actorId || ""),
        name: String(currentUser.name || currentUser.username || payload.actorName || ""),
        role: String(currentUser.role || payload.actorRole || ""),
        email: String(currentUser.email || payload.actorEmail || ""),
      },
      createdAt: new Date().toISOString(),
    };

    const logs = readAuditLogs();
    writeAuditLogs([row, ...logs]);
    return row;
  };

  const filterAuditLogs = (filters = {}) => {
    const list = readAuditLogs();
    const levelFilter = String(filters.level || "").toLowerCase().trim();
    const actionFilter = String(filters.action || "").toLowerCase().trim();
    const actorFilter = String(filters.actorId || "").trim();
    const targetFilter = String(filters.targetId || "").trim();
    const query = String(filters.query || "").toLowerCase().trim();
    const fromDate = String(filters.fromDate || "").trim();
    const toDate = String(filters.toDate || "").trim();

    return list.filter((row) => {
      if (levelFilter && String(row.level || "").toLowerCase() !== levelFilter) {
        return false;
      }

      if (actionFilter && String(row.action || "").toLowerCase() !== actionFilter) {
        return false;
      }

      if (actorFilter && String(row?.actor?.id || "") !== actorFilter) {
        return false;
      }

      if (targetFilter && String(row.targetId || "") !== targetFilter) {
        return false;
      }

      if (fromDate && String(row.createdAt || "") < fromDate) {
        return false;
      }

      if (toDate && String(row.createdAt || "") > `${toDate}T23:59:59.999Z`) {
        return false;
      }

      if (query) {
        const haystack = `${row.action || ""} ${row.message || ""} ${row.targetId || ""} ${row?.actor?.name || ""} ${row?.actor?.email || ""}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  };

  const normalizeAttendanceStatus = (status) => {
    const normalized = String(status || "").toLowerCase();
    if (["present", "active", "open"].includes(normalized)) return "present";
    if (["absent", "blocked", "closed"].includes(normalized)) return "absent";
    if (normalized === "leave") return "leave";
    if (normalized === "late") return "late";
    return "unknown";
  };

  const normalizeBoolean = (value) => {
    if (typeof value === "boolean") return value;
    const normalized = String(value || "").trim().toLowerCase();
    return ["1", "true", "yes", "y", "car", "withcar", "with-car"].includes(normalized);
  };

  const readAttendanceHistory = () => {
    const history = safeReadJson(LOCAL_KEYS.ATTENDANCE_HISTORY, []);
    return Array.isArray(history) ? history : [];
  };

  const writeAttendanceHistory = (historyRows) => {
    const normalized = Array.isArray(historyRows) ? historyRows : [];
    safeWriteJson(LOCAL_KEYS.ATTENDANCE_HISTORY, normalized.slice(0, 20000));
  };

  const attendanceHistoryKey = (row) => {
    const dateKey = String(row?.date || "").trim();
    const employeeKey = String(row?.employeeId || "")
      .trim()
      .toLowerCase();

    if (!dateKey || !employeeKey) return "";
    return `${dateKey}::${employeeKey}`;
  };

  const appendAttendanceHistory = (records, reportDate = todayIsoDate()) => {
    if (!Array.isArray(records) || !records.length) return;

    const mappedRows = records.map((record, index) => {
      const employeeName = String(record?.name || record?.employeeName || "Unknown").trim();
      const rawEmployeeId = String(record?.employeeId || record?.id || "").trim();
      const normalizedNameKey = employeeName.toLowerCase().replace(/\s+/g, " ");
      const employeeId = rawEmployeeId || (normalizedNameKey ? `name:${normalizedNameKey}` : `unknown-${index}`);
      const arrivalVehiclePlate = String(record?.arrivalVehiclePlate || record?.vehiclePlate || "")
        .trim()
        .toUpperCase();
      return {
        id: createId("att"),
        date: reportDate,
        employeeId,
        employeeName,
        status: normalizeAttendanceStatus(record?.status),
        checkIn: String(record?.checkIn || ""),
        checkOut: String(record?.checkOut || ""),
        notes: String(record?.notes || ""),
        arrivedByCar: normalizeBoolean(record?.arrivedByCar),
        arrivalVehiclePlate,
        createdAt: new Date().toISOString(),
      };
    });

    const existing = readAttendanceHistory();
    const existingIndexByKey = new Map();
    existing.forEach((row, idx) => {
      const key = attendanceHistoryKey(row);
      if (!key || existingIndexByKey.has(key)) return;
      existingIndexByKey.set(key, idx);
    });

    let hasChanges = false;
    const newRows = [];
    const newRowIndexByKey = new Map();

    mappedRows.forEach((row) => {
      const key = attendanceHistoryKey(row);
      const existingIndex = key ? existingIndexByKey.get(key) : undefined;

      if (typeof existingIndex !== "number") {
        const pendingNewRowIndex = key ? newRowIndexByKey.get(key) : undefined;
        if (
          typeof pendingNewRowIndex === "number" &&
          newRows[pendingNewRowIndex]
        ) {
          const pending = newRows[pendingNewRowIndex];

          if (
            (!String(pending.status || "").trim() || pending.status === "unknown") &&
            row.status &&
            row.status !== "unknown"
          ) {
            pending.status = row.status;
          }

          if (!String(pending.checkIn || "").trim() && String(row.checkIn || "").trim()) {
            pending.checkIn = row.checkIn;
          }

          if (!String(pending.checkOut || "").trim() && String(row.checkOut || "").trim()) {
            pending.checkOut = row.checkOut;
          }

          if (!normalizeBoolean(pending.arrivedByCar) && normalizeBoolean(row.arrivedByCar)) {
            pending.arrivedByCar = true;
          }

          if (
            !String(pending.arrivalVehiclePlate || "").trim() &&
            String(row.arrivalVehiclePlate || "").trim()
          ) {
            pending.arrivalVehiclePlate = row.arrivalVehiclePlate;
          }

          if (!String(pending.notes || "").trim() && String(row.notes || "").trim()) {
            pending.notes = row.notes;
          }

          return;
        }

        newRows.push(row);
        if (key) {
          newRowIndexByKey.set(key, newRows.length - 1);
        }
        hasChanges = true;
        return;
      }

      const current = existing[existingIndex];
      if (!current || typeof current !== "object") return;

      let rowChanged = false;
      const merged = { ...current };

      if (!String(merged.employeeName || "").trim() && row.employeeName) {
        merged.employeeName = row.employeeName;
        rowChanged = true;
      }

      if (
        (!String(merged.status || "").trim() || merged.status === "unknown") &&
        row.status &&
        row.status !== "unknown"
      ) {
        merged.status = row.status;
        rowChanged = true;
      }

      // Attendance and departure can only be registered once per day.
      if (!String(merged.checkIn || "").trim() && String(row.checkIn || "").trim()) {
        merged.checkIn = row.checkIn;
        rowChanged = true;
      }

      if (!String(merged.checkOut || "").trim() && String(row.checkOut || "").trim()) {
        merged.checkOut = row.checkOut;
        rowChanged = true;
      }

      if (!normalizeBoolean(merged.arrivedByCar) && normalizeBoolean(row.arrivedByCar)) {
        merged.arrivedByCar = true;
        rowChanged = true;
      }

      if (
        !String(merged.arrivalVehiclePlate || "").trim() &&
        String(row.arrivalVehiclePlate || "").trim()
      ) {
        merged.arrivalVehiclePlate = row.arrivalVehiclePlate;
        rowChanged = true;
      }

      if (!String(merged.notes || "").trim() && String(row.notes || "").trim()) {
        merged.notes = row.notes;
        rowChanged = true;
      }

      if (rowChanged) {
        merged.updatedAt = new Date().toISOString();
        existing[existingIndex] = merged;
        hasChanges = true;
      }
    });

    if (!hasChanges) return;
    writeAttendanceHistory([...newRows, ...existing]);
  };

  const filterAttendanceHistory = (filters = {}) => {
    const history = readAttendanceHistory();
    const employeeId = String(filters.employeeId || "").trim();
    const status = String(filters.status || "").toLowerCase().trim();
    const arrivedByCar = String(filters.arrivedByCar || "").toLowerCase().trim();
    const query = String(filters.query || "").toLowerCase().trim();
    const specificDate = String(filters.date || "").trim();
    const fromDate = String(filters.fromDate || "").trim();
    const toDate = String(filters.toDate || "").trim();
    const allDays = filters.allDays === true || String(filters.allDays).toLowerCase() === "true";

    return history.filter((row) => {
      if (employeeId && String(row.employeeId) !== employeeId) return false;
      if (status && String(row.status || "").toLowerCase() !== status) return false;

      if ((arrivedByCar === "yes" || arrivedByCar === "true") && !row.arrivedByCar) {
        return false;
      }

      if ((arrivedByCar === "no" || arrivedByCar === "false") && row.arrivedByCar) {
        return false;
      }

      if (query) {
        const haystack = `${row.employeeName || ""} ${row.employeeId || ""} ${row.notes || ""} ${row.arrivalVehiclePlate || ""} ${row.arrivedByCar ? "car" : "no-car"}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (!allDays && specificDate && row.date !== specificDate) return false;
      if (fromDate && row.date < fromDate) return false;
      if (toDate && row.date > toDate) return false;

      return true;
    });
  };

  const readVehicles = () => {
    const defaults = [
      {
        id: "veh-1001",
        plateNumber: "CRO-1024",
        model: "Toyota Corolla",
        ownerId: "",
        ownerName: "Main Gate Team",
        status: "active",
        notes: "Routine patrol",
        updatedAt: new Date().toISOString(),
      },
      {
        id: "veh-1002",
        plateNumber: "HR-7821",
        model: "Hyundai Elantra",
        ownerId: "",
        ownerName: "Logistics",
        status: "inactive",
        notes: "Under maintenance",
        updatedAt: new Date().toISOString(),
      },
    ];

    const list = safeReadJson(LOCAL_KEYS.VEHICLES, defaults);
    return Array.isArray(list) ? list : [...defaults];
  };

  const writeVehicles = (vehiclesRows) => {
    const rows = Array.isArray(vehiclesRows) ? vehiclesRows : [];
    safeWriteJson(LOCAL_KEYS.VEHICLES, rows);
  };

  const readComplaints = () => {
    const list = safeReadJson(LOCAL_KEYS.COMPLAINTS, []);
    return Array.isArray(list) ? list : [];
  };

  const writeComplaints = (complaintsRows) => {
    const rows = Array.isArray(complaintsRows) ? complaintsRows : [];
    safeWriteJson(LOCAL_KEYS.COMPLAINTS, rows.slice(0, 5000));
  };

  const readHardwareStatus = () => {
    const defaults = {
      gate: {
        state: "online",
        updatedAt: new Date().toISOString(),
      },
      camera: {
        state: "online",
        updatedAt: new Date().toISOString(),
      },
    };

    const stored = safeReadJson(LOCAL_KEYS.HARDWARE_STATUS, defaults);
    return {
      gate: {
        state: String(stored?.gate?.state || defaults.gate.state),
        updatedAt: String(stored?.gate?.updatedAt || defaults.gate.updatedAt),
      },
      camera: {
        state: String(stored?.camera?.state || defaults.camera.state),
        updatedAt: String(stored?.camera?.updatedAt || defaults.camera.updatedAt),
      },
    };
  };

  const writeHardwareStatus = (statusObject) => {
    safeWriteJson(LOCAL_KEYS.HARDWARE_STATUS, statusObject);
  };

  /* ============================================
     ADMIN — ATTENDANCE
  ============================================ */
  const attendance = {
    /** POST /api/admin/attendance */
    saveDaily: async (records) => {
      const normalizedRecords = Array.isArray(records) ? records : [];
      try {
        const response = await request("/api/admin/attendance", "POST", {
          records: normalizedRecords,
        });
        appendAttendanceHistory(normalizedRecords);
        return response;
      } catch {
        appendAttendanceHistory(normalizedRecords);
        return {
          savedLocally: true,
          fallback: true,
          records: normalizedRecords.length,
        };
      }
    },

    /** GET /api/admin/attendance?date=YYYY-MM-DD */
    getByDate: async (date) => {
      const normalizedDate = String(date || "").trim() || todayIsoDate();
      try {
        return await request(`/api/admin/attendance?date=${encodeURIComponent(normalizedDate)}`, "GET");
      } catch {
        return filterAttendanceHistory({ date: normalizedDate });
      }
    },

    /** GET full attendance history with deep filtering */
    getHistory: async (filters = {}) => {
      const query = new URLSearchParams();

      if (filters.date) query.set("date", String(filters.date));
      if (filters.fromDate) query.set("fromDate", String(filters.fromDate));
      if (filters.toDate) query.set("toDate", String(filters.toDate));
      if (filters.employeeId) query.set("employeeId", String(filters.employeeId));
      if (filters.status) query.set("status", String(filters.status));
      if (filters.query) query.set("query", String(filters.query));
      if (filters.allDays !== undefined) query.set("allDays", String(filters.allDays));

      const queryString = query.toString();
      const endpoint = queryString
        ? `/api/admin/attendance/history?${queryString}`
        : "/api/admin/attendance/history";

      try {
        const response = await request(endpoint, "GET");
        if (Array.isArray(response)) return response;
        if (Array.isArray(response?.records)) return response.records;
        if (Array.isArray(response?.data)) return response.data;
      } catch {
        // Fall through to local history.
      }

      return filterAttendanceHistory(filters);
    },

    /** GET /api/admin/attendance?from=&to=&employeeId= */
    list: (filters = {}) => {
      const query = new URLSearchParams();
      if (filters.from) query.set("from", String(filters.from));
      if (filters.to) query.set("to", String(filters.to));
      if (filters.fromDate) query.set("from", String(filters.fromDate));
      if (filters.toDate) query.set("to", String(filters.toDate));
      if (filters.employeeId) query.set("employeeId", String(filters.employeeId));
      const qs = query.toString();
      const endpoint = qs ? `/api/admin/attendance?${qs}` : "/api/admin/attendance";
      return request(endpoint, "GET");
    },

    /** GET /api/admin/attendance/today */
    today: () => request("/api/admin/attendance/today", "GET"),

    /** GET /api/admin/attendance/summary?month=YYYY-MM */
    summary: (month) => {
      const query = month ? `?month=${encodeURIComponent(String(month))}` : "";
      return request(`/api/admin/attendance/summary${query}`, "GET");
    },

    /** GET /api/admin/attendance/export?from=&to= (PDF Blob) */
    exportPdf: async (filters = {}) => {
      const query = new URLSearchParams();
      if (filters.from) query.set("from", String(filters.from));
      if (filters.to) query.set("to", String(filters.to));
      if (filters.fromDate) query.set("from", String(filters.fromDate));
      if (filters.toDate) query.set("to", String(filters.toDate));
      const qs = query.toString();
      const endpoint = qs
        ? `/api/admin/attendance/export?${qs}`
        : "/api/admin/attendance/export";

      const response = await fetch(`${baseUrl}${endpoint}`, {
        method: "GET",
        headers: authHeaders(),
      });

      if (!response.ok) {
        const data = await parseResponseData(response);
        const apiError = new Error(extractErrorMessage(data, response.status));
        apiError.status = response.status;
        apiError.data = data;
        throw apiError;
      }

      const blob = await response.blob();
      return {
        blob,
        filename: "attendance_report.pdf",
        contentType: response.headers.get("content-type") || "application/pdf",
      };
    },
  };

  /* ============================================
     ADMIN — PARKING
  ============================================ */
  const parking = {
    /** GET /api/admin/parking?from=&to=&employeeId= */
    getAll: (filters = {}) => {
      const query = new URLSearchParams();
      if (filters.from) query.set("from", String(filters.from));
      if (filters.to) query.set("to", String(filters.to));
      if (filters.fromDate) query.set("from", String(filters.fromDate));
      if (filters.toDate) query.set("to", String(filters.toDate));
      if (filters.employeeId) query.set("employeeId", String(filters.employeeId));
      const qs = query.toString();
      const endpoint = qs ? `/api/admin/parking?${qs}` : "/api/admin/parking";
      return request(endpoint, "GET");
    },
  };

  /* ============================================
     ADMIN — VEHICLES (fast local CRUD)
  ============================================ */
  const vehicles = {
    getAll: async (filters = {}) => {
      const statusFilter = String(filters.status || "").toLowerCase().trim();
      const query = String(filters.query || "").toLowerCase().trim();
      const list = readVehicles();

      return list.filter((vehicle) => {
        const statusMatch =
          !statusFilter || String(vehicle.status || "").toLowerCase() === statusFilter;
        if (!statusMatch) return false;

        if (!query) return true;
        const haystack = `${vehicle.plateNumber || ""} ${vehicle.model || ""} ${vehicle.ownerName || ""} ${vehicle.ownerId || ""} ${vehicle.notes || ""}`.toLowerCase();
        return haystack.includes(query);
      });
    },

    add: async (vehiclePayload) => {
      const payload = vehiclePayload || {};
      const plateNumber = String(payload.plateNumber || "").trim().toUpperCase();
      const model = String(payload.model || "").trim();
      const ownerId = String(payload.ownerId || "").trim();
      const ownerName = String(payload.ownerName || "").trim();
      const status = String(payload.status || "active").toLowerCase();

      if (!plateNumber || !model || !ownerName) {
        throw new Error(i18nError("يرجى إكمال بيانات المركبة.", "Please complete vehicle details."));
      }

      const list = readVehicles();
      if (list.some((item) => String(item.plateNumber || "").toUpperCase() === plateNumber)) {
        throw new Error(i18nError("رقم اللوحة مسجل مسبقاً.", "Plate number already exists."));
      }

      const created = {
        id: createId("veh"),
        plateNumber,
        model,
        ownerId,
        ownerName,
        status: ["active", "inactive", "maintenance"].includes(status) ? status : "active",
        notes: String(payload.notes || "").trim(),
        updatedAt: new Date().toISOString(),
      };

      writeVehicles([created, ...list]);
      return created;
    },

    update: async (vehicleId, vehiclePayload) => {
      const id = String(vehicleId || "").trim();
      if (!id) {
        throw new Error(i18nError("معرّف المركبة غير صالح.", "Invalid vehicle id."));
      }

      const list = readVehicles();
      const idx = list.findIndex((item) => String(item.id) === id);
      if (idx === -1) {
        throw new Error(i18nError("المركبة غير موجودة.", "Vehicle not found."));
      }

      const payload = vehiclePayload || {};
      const next = {
        ...list[idx],
        ...payload,
        plateNumber: String(payload.plateNumber || list[idx].plateNumber || "").trim().toUpperCase(),
        model: String(payload.model || list[idx].model || "").trim(),
        ownerId: String(payload.ownerId || list[idx].ownerId || "").trim(),
        ownerName: String(payload.ownerName || list[idx].ownerName || "").trim(),
        notes: String(payload.notes || list[idx].notes || "").trim(),
        status: String(payload.status || list[idx].status || "active").toLowerCase(),
        updatedAt: new Date().toISOString(),
      };

      list[idx] = next;
      writeVehicles(list);
      return next;
    },

    delete: async (vehicleId) => {
      const id = String(vehicleId || "").trim();
      const list = readVehicles();
      const next = list.filter((item) => String(item.id) !== id);
      if (next.length === list.length) {
        throw new Error(i18nError("المركبة غير موجودة.", "Vehicle not found."));
      }
      writeVehicles(next);
      return { deleted: true, id };
    },
  };

  /* ============================================
     ADMIN — COMPLAINTS (fast local CRUD)
  ============================================ */
  const complaints = {
    getAll: async (filters = {}) => {
      const statusFilter = String(filters.status || "").toLowerCase().trim();
      const query = String(filters.query || "").toLowerCase().trim();
      const list = readComplaints();

      return list.filter((complaint) => {
        const statusMatch =
          !statusFilter || String(complaint.status || "").toLowerCase() === statusFilter;
        if (!statusMatch) return false;

        if (!query) return true;
        const haystack = `${complaint.subject || ""} ${complaint.message || ""} ${complaint.createdBy || ""} ${complaint.category || ""} ${complaint.department || ""} ${complaint.location || ""} ${complaint.assignedTo || ""} ${complaint.contactNumber || ""}`.toLowerCase();
        return haystack.includes(query);
      });
    },

    add: async (complaintPayload) => {
      const payload = complaintPayload || {};
      const subject = String(payload.subject || "").trim();
      const message = String(payload.message || "").trim();
      const createdBy = String(payload.createdBy || "Anonymous").trim();
      const department = String(payload.department || "").trim();
      const category = String(payload.category || "general").toLowerCase().trim();
      const location = String(payload.location || "").trim();
      const contactNumber = String(payload.contactNumber || "").trim();
      const assignedTo = String(payload.assignedTo || "").trim();
      const channel = String(payload.channel || "").toLowerCase().trim();
      const dueDate = String(payload.dueDate || "").trim();
      const severity = String(payload.severity || "medium").toLowerCase();

      if (!subject || !message) {
        throw new Error(i18nError("يرجى إدخال عنوان الشكوى والتفاصيل.", "Please provide complaint subject and details."));
      }

      const list = readComplaints();
      const created = {
        id: createId("cmp"),
        subject,
        message,
        createdBy,
        department,
        category,
        location,
        contactNumber,
        assignedTo,
        channel,
        dueDate,
        severity: ["low", "medium", "high", "critical"].includes(severity)
          ? severity
          : "medium",
        status: "open",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      writeComplaints([created, ...list]);
      return created;
    },

    updateStatus: async (complaintId, status) => {
      const id = String(complaintId || "").trim();
      const nextStatus = String(status || "open").toLowerCase();
      const allowed = new Set(["open", "in-progress", "resolved", "rejected"]);
      if (!allowed.has(nextStatus)) {
        throw new Error(i18nError("حالة الشكوى غير صالحة.", "Invalid complaint status."));
      }

      const list = readComplaints();
      const idx = list.findIndex((item) => String(item.id) === id);
      if (idx === -1) {
        throw new Error(i18nError("الشكوى غير موجودة.", "Complaint not found."));
      }

      list[idx] = {
        ...list[idx],
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      };

      writeComplaints(list);
      return list[idx];
    },

    delete: async (complaintId) => {
      const id = String(complaintId || "").trim();
      const list = readComplaints();
      const next = list.filter((item) => String(item.id) !== id);
      if (next.length === list.length) {
        throw new Error(i18nError("الشكوى غير موجودة.", "Complaint not found."));
      }
      writeComplaints(next);
      return { deleted: true, id };
    },
  };

  /* ============================================
     ADMIN — AUDIT LOGS (API + local fallback)
  ============================================ */
  const audit = {
    log: async (payload = {}) => {
      const entry = payload && typeof payload === "object" ? payload : {};
      try {
        return await request("/api/admin/audit", "POST", entry, {
          suppressAuthRedirect: true,
        });
      } catch {
        return appendAuditLog(entry);
      }
    },

    getAll: async (filters = {}) => {
      const query = new URLSearchParams();
      if (filters.level) query.set("level", String(filters.level));
      if (filters.action) query.set("action", String(filters.action));
      if (filters.actorId) query.set("actorId", String(filters.actorId));
      if (filters.targetId) query.set("targetId", String(filters.targetId));
      if (filters.query) query.set("query", String(filters.query));
      if (filters.fromDate) query.set("fromDate", String(filters.fromDate));
      if (filters.toDate) query.set("toDate", String(filters.toDate));

      const qs = query.toString();
      const endpoint = qs ? `/api/admin/audit?${qs}` : "/api/admin/audit";

      try {
        const response = await request(endpoint, "GET", null, {
          suppressAuthRedirect: true,
          useCache: false,
        });

        if (Array.isArray(response)) return response;
        if (Array.isArray(response?.records)) return response.records;
        if (Array.isArray(response?.data)) return response.data;
      } catch {
        // Fallback to local store.
      }

      return filterAuditLogs(filters);
    },

    clear: async () => {
      try {
        await request("/api/admin/audit", "DELETE", null, {
          suppressAuthRedirect: true,
        });
      } catch {
        // Keep working with local fallback.
      }

      writeAuditLogs([]);
      return { cleared: true };
    },
  };

  const utils = {
    getFriendlyErrorMessage: (error, fallbackAr = "حدث خطأ غير متوقع.", fallbackEn = "An unexpected error occurred.") => {
      if (error && typeof error.message === "string" && error.message.trim()) {
        return error.message;
      }
      return i18nError(fallbackAr, fallbackEn);
    },
  };

  /* ============================================
     ADMIN — HARDWARE CONNECTIVITY STATUS
  ============================================ */
  const monitor = {
    getStatus: async () => {
      return readHardwareStatus();
    },

    setStatus: async (component, state) => {
      const target = String(component || "").toLowerCase();
      const nextState = String(state || "").toLowerCase();
      const allowedComponents = new Set(["gate", "camera"]);
      const allowedStates = new Set(["online", "offline", "active"]);

      if (!allowedComponents.has(target)) {
        throw new Error(i18nError("مكوّن العتاد غير صالح.", "Invalid hardware component."));
      }

      if (!allowedStates.has(nextState)) {
        throw new Error(i18nError("حالة الاتصال غير صالحة.", "Invalid connectivity state."));
      }

      const status = readHardwareStatus();
      status[target] = {
        state: nextState,
        updatedAt: new Date().toISOString(),
      };
      writeHardwareStatus(status);
      return status;
    },

    ping: async (component) => {
      return monitor.setStatus(component, "active");
    },
  };

  /* ============================================
     ADMIN — GATE CONTROL (centralized local state)
  ============================================ */
  const GATE_STORAGE_KEY = "gateControlState";
  const DEFAULT_GATES = [
    {
      id: "main_gate",
      nameAr: "البوابة الرئيسية",
      nameEn: "Main Gate",
      status: "closed",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "parking_gate",
      nameAr: "بوابة المواقف",
      nameEn: "Parking Gate",
      status: "closed",
      updatedAt: new Date().toISOString(),
    },
  ];

  const sanitizeGatesState = (rows) => {
    const list = Array.isArray(rows) ? rows : [];
    const filtered = list.filter(
      (gate) => String(gate?.id || "").trim().toLowerCase() !== "warehouse_gate",
    );
    return filtered.length ? filtered : [...DEFAULT_GATES];
  };

  const readGatesState = () => {
    try {
      const raw = localStorage.getItem(GATE_STORAGE_KEY);
      if (!raw) return [...DEFAULT_GATES];
      const parsed = JSON.parse(raw);
      return sanitizeGatesState(parsed);
    } catch {
      return [...DEFAULT_GATES];
    }
  };

  const writeGatesState = (gatesState) => {
    try {
      localStorage.setItem(
        GATE_STORAGE_KEY,
        JSON.stringify(sanitizeGatesState(gatesState)),
      );
    } catch {
      // Ignore storage errors and keep UI responsive.
    }
  };

  const gates = {
    getAll: async () => {
      return readGatesState();
    },

    setStatus: async (gateId, status, updatedBy = "web-app") => {
      const allowed = new Set(["open", "closed", "lockdown"]);
      if (!allowed.has(status)) {
        throw new Error("Invalid gate status");
      }

      const current = readGatesState();
      const next = current.map((gate) =>
        gate.id === gateId
          ? {
              ...gate,
              status,
              updatedBy,
              updatedAt: new Date().toISOString(),
            }
          : gate,
      );

      writeGatesState(next);
      return next.find((gate) => gate.id === gateId) || null;
    },

    setAll: async (status, updatedBy = "web-app") => {
      const allowed = new Set(["open", "closed", "lockdown"]);
      if (!allowed.has(status)) {
        throw new Error("Invalid gate status");
      }

      const now = new Date().toISOString();
      const current = readGatesState();
      const next = current.map((gate) => ({
        ...gate,
        status,
        updatedBy,
        updatedAt: now,
      }));

      writeGatesState(next);
      return next;
    },
  };

  /* ============================================
     AUTH GUARD — call on protected pages
  ============================================ */
  const requireAuth = () => {
    if (!auth.isLoggedIn()) {
      removeToken();
      removeUser();
      window.location.href = "login.html";
      return false;
    }
    return true;
  };

  return {
    auth,
    employees,
    vehicles,
    complaints,
    audit,
    notifications,
    dashboard,
    attendance,
    parking,
    gates,
    monitor,
    requireAuth,
    client,
    utils,
  };
})();
