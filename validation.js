/* ============================================
   Be Ready - Validation Utilities
   ============================================ */

/**
 * @fileoverview Unified validation functions for forms
 * @version 1.0.0
 * @author Be Ready Team
 * @description Email, password, and input validation utilities
 */

const Validation = {
  EGYPT_GOVERNORATE_CODES: Object.freeze({
    "01": { ar: "القاهرة", en: "Cairo" },
    "02": { ar: "الإسكندرية", en: "Alexandria" },
    "03": { ar: "بورسعيد", en: "Port Said" },
    "04": { ar: "السويس", en: "Suez" },
    "11": { ar: "دمياط", en: "Damietta" },
    "12": { ar: "الدقهلية", en: "Dakahlia" },
    "13": { ar: "الشرقية", en: "Sharqia" },
    "14": { ar: "القليوبية", en: "Qalyubia" },
    "15": { ar: "كفر الشيخ", en: "Kafr El Sheikh" },
    "16": { ar: "الغربية", en: "Gharbia" },
    "17": { ar: "المنوفية", en: "Monufia" },
    "18": { ar: "البحيرة", en: "Beheira" },
    "19": { ar: "الإسماعيلية", en: "Ismailia" },
    "21": { ar: "الجيزة", en: "Giza" },
    "22": { ar: "بني سويف", en: "Beni Suef" },
    "23": { ar: "الفيوم", en: "Fayoum" },
    "24": { ar: "المنيا", en: "Minya" },
    "25": { ar: "أسيوط", en: "Assiut" },
    "26": { ar: "سوهاج", en: "Sohag" },
    "27": { ar: "قنا", en: "Qena" },
    "28": { ar: "أسوان", en: "Aswan" },
    "29": { ar: "الأقصر", en: "Luxor" },
    "31": { ar: "البحر الأحمر", en: "Red Sea" },
    "32": { ar: "الوادي الجديد", en: "New Valley" },
    "33": { ar: "مطروح", en: "Matrouh" },
    "34": { ar: "شمال سيناء", en: "North Sinai" },
    "35": { ar: "جنوب سيناء", en: "South Sinai" },
    "88": { ar: "خارج الجمهورية", en: "Born Abroad" },
  }),

  /**
   * Normalize Arabic-Indic digits into Western digits.
   * @param {string} value
   * @returns {string}
   */
  normalizeDigits(value) {
    const source = String(value || "");
    const arabicIndic = "٠١٢٣٤٥٦٧٨٩";
    const easternArabicIndic = "۰۱۲۳۴۵۶۷۸۹";

    return source.replace(/[٠-٩۰-۹]/g, (char) => {
      const indexArabic = arabicIndic.indexOf(char);
      if (indexArabic !== -1) return String(indexArabic);

      const indexEastern = easternArabicIndic.indexOf(char);
      if (indexEastern !== -1) return String(indexEastern);

      return char;
    });
  },

  /**
   * Validate email address format
   * @param {string} email - Email address to validate
   * @returns {boolean} True if valid, false otherwise
   */
  email(email) {
    if (!email || typeof email !== "string") return false;

    // Improved regex for email validation
    // Ensures: valid characters, @ symbol, domain, TLD (2+ chars)
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    // Additional checks
    const hasConsecutiveDots = /\.\./.test(email);
    const startsOrEndsWithDot = /^\.|\.$/.test(email.split("@")[0]);
    const domainPart = email.split("@")[1];
    const hasValidDomain = domainPart && domainPart.length >= 4; // at least "a.co"

    return (
      emailRegex.test(email) &&
      !hasConsecutiveDots &&
      !startsOrEndsWithDot &&
      hasValidDomain
    );
  },

  /**
   * Validate email for auth endpoints based on current backend policy.
   * Backend currently accepts Gmail addresses only.
   * @param {string} email - Email address to validate
   * @returns {boolean} True if valid for auth, false otherwise
   */
  emailAuth(email) {
    if (!this.email(email)) return false;
    return /@gmail\.com$/i.test(String(email).trim());
  },

  /**
   * Validate password strength
   * @param {string} password - Password to validate
   * @returns {Object} Validation result with checks, score, and strength level
   */
  password(password) {
    if (!password || typeof password !== "string") {
      return {
        checks: {
          length: false,
          uppercase: false,
          lowercase: false,
          number: false,
          special: false,
        },
        score: 0,
        strength: "invalid",
        isValid: false,
      };
    }

    const checks = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    };

    const score = Object.values(checks).filter(Boolean).length;
    const strengthLevels = [
      "invalid",
      "weak",
      "fair",
      "good",
      "strong",
      "excellent",
    ];
    const strength = strengthLevels[score] || "invalid";

    // Check for common patterns
    const isCommon = this.isCommonPassword(password);
    const hasRepeatingChars = /(.)\1{3,}/.test(password); // 4+ same chars in a row
    const isSequential = /(?:abc|bcd|cde|def|123|234|345|456)/i.test(password);

    const isValid =
      score >= 3 && !isCommon && !hasRepeatingChars && !isSequential;

    return {
      checks,
      score,
      strength,
      isValid,
      warnings: {
        common: isCommon,
        repeating: hasRepeatingChars,
        sequential: isSequential,
      },
    };
  },

  /**
   * Check if password is in common password list
   * @param {string} password - Password to check
   * @returns {boolean} True if common, false otherwise
   */
  isCommonPassword(password) {
    if (!password) return true;

    const commonPasswords = [
      "password",
      "password123",
      "12345678",
      "qwerty",
      "abc123",
      "monkey",
      "letmein",
      "welcome",
      "admin",
      "login",
      "123456",
      "123456789",
      "qwerty123",
      "password1",
      "12345",
      "iloveyou",
      "princess",
      "admin123",
      "welcome123",
    ];

    const lowerPassword = password.toLowerCase();
    return commonPasswords.some((common) => lowerPassword.includes(common));
  },

  /**
   * Validate name input
   * @param {string} name - Name to validate
   * @param {number} minLength - Minimum length (default: 3)
   * @returns {Object} Validation result
   */
  name(name, minLength = 3) {
    if (!name || typeof name !== "string") {
      return { isValid: false, error: "Name is required" };
    }

    const trimmed = name.trim();

    if (trimmed.length < minLength) {
      return {
        isValid: false,
        error: `Name must be at least ${minLength} characters`,
      };
    }

    // Only allow letters, spaces, hyphens, and apostrophes
    const validNameRegex = /^[a-zA-Z\u0600-\u06FF\s'-]+$/;
    if (!validNameRegex.test(trimmed)) {
      return {
        isValid: false,
        error:
          "Name can only contain letters, spaces, hyphens, and apostrophes",
      };
    }

    return { isValid: true, value: trimmed };
  },

  /**
   * Ensure full name has at least two parts.
   * @param {string} name
   * @returns {{isValid:boolean,error:string|null,parts:string[]}}
   */
  twoPartName(name) {
    const normalized = String(name || "")
      .replace(/\s+/g, " ")
      .trim();

    const parts = normalized.split(" ").filter(Boolean);
    if (parts.length < 2) {
      return {
        isValid: false,
        error: "Name must contain at least first and last name",
        parts,
      };
    }

    return { isValid: true, error: null, parts };
  },

  /**
   * Validate phone number (supports Egyptian numbers)
   * @param {string} phone - Phone number to validate
   * @returns {Object} Validation result
   */
  phone(phone) {
    if (!phone || typeof phone !== "string") {
      return { isValid: false, error: "Phone number is required" };
    }

    // Remove spaces, dashes, and parentheses
    const cleaned = phone.replace(/[\s\-()]/g, "");

    // Egyptian phone: 11 digits starting with 01
    // Or international: +20 followed by 10 digits
    const egyptianRegex = /^01[0-2,5]{1}[0-9]{8}$/;
    const internationalRegex = /^\+2001[0-2,5]{1}[0-9]{8}$/;

    const isValid =
      egyptianRegex.test(cleaned) || internationalRegex.test(cleaned);

    return {
      isValid,
      value: cleaned,
      error: isValid ? null : "Invalid Egyptian phone number",
    };
  },

  /**
   * Validate Egyptian national ID format and encoded metadata.
   * @param {string} nationalId
   * @returns {{isValid:boolean,reason?:string,value?:string,birthDate?:Date,governorateCode?:string,governorate?:{ar:string,en:string}}}
   */
  egyptianNationalId(nationalId) {
    const normalized = this.normalizeDigits(nationalId).replace(/\D/g, "");

    if (!/^\d{14}$/.test(normalized)) {
      return { isValid: false, reason: "length" };
    }

    const centuryDigit = normalized[0];
    const yearPart = Number(normalized.slice(1, 3));
    const monthPart = Number(normalized.slice(3, 5));
    const dayPart = Number(normalized.slice(5, 7));
    const governorateCode = normalized.slice(7, 9);

    let fullYear = 0;
    if (centuryDigit === "2") {
      fullYear = 1900 + yearPart;
    } else if (centuryDigit === "3") {
      fullYear = 2000 + yearPart;
    } else {
      return { isValid: false, reason: "century" };
    }

    const birthDate = new Date(fullYear, monthPart - 1, dayPart);
    const isDateValid =
      birthDate.getFullYear() === fullYear &&
      birthDate.getMonth() === monthPart - 1 &&
      birthDate.getDate() === dayPart;

    if (!isDateValid) {
      return { isValid: false, reason: "birthDate" };
    }

    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (birthDate.getTime() > today.getTime()) {
      return { isValid: false, reason: "futureBirthDate" };
    }

    const governorate = this.EGYPT_GOVERNORATE_CODES[governorateCode];
    if (!governorate) {
      return { isValid: false, reason: "governorate" };
    }

    return {
      isValid: true,
      value: normalized,
      birthDate,
      governorateCode,
      governorate,
    };
  },

  /**
   * Generic required field validation
   * @param {*} value - Value to check
   * @param {string} fieldName - Name of the field for error message
   * @returns {Object} Validation result
   */
  required(value, fieldName = "This field") {
    const isEmpty =
      value === null ||
      value === undefined ||
      (typeof value === "string" && value.trim() === "") ||
      (Array.isArray(value) && value.length === 0);

    return {
      isValid: !isEmpty,
      error: isEmpty ? `${fieldName} is required` : null,
    };
  },

  /**
   * Sanitize input to prevent XSS
   * @param {string} input - Input to sanitize
   * @returns {string} Sanitized input
   */
  sanitize(input) {
    if (typeof input !== "string") return "";

    return input
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;")
      .replace(/\//g, "&#x2F;");
  },
};

// Export for use in other files
if (typeof module !== "undefined" && module.exports) {
  module.exports = Validation;
}
