// Protect page immediately
if (typeof API !== "undefined") API.requireAuth();

const REGISTER_DRAFT_KEY = "registerUserDraftV2";
const REGISTER_DRAFT_FIELDS = [
  "user-name",
  "user-email",
  "user-category",
  "user-phone",
  "user-national-id",
  "user-role",
  "user-dept",
  "user-job-rank",
  "user-hire-date",
  "user-address",
  "user-extra-details",
];

function canManageAccountsHere() {
  if (window.Authz && typeof window.Authz.canManageAccounts === "function") {
    return window.Authz.canManageAccounts();
  }

  const currentUser = API?.auth?.getUser ? API.auth.getUser() : null;
  const normalizedRole = String(currentUser?.role || "")
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
  return ["admin", "systemadmin", "superadmin", "root"].includes(normalizedRole);
}

function setGlobalError(message) {
  const globalError = document.getElementById("err-global");
  if (globalError) {
    globalError.textContent = message || "";
  }
}

function friendlyError(error, fallbackAr, fallbackEn) {
  if (API?.utils?.getFriendlyErrorMessage) {
    return API.utils.getFriendlyErrorMessage(error, fallbackAr, fallbackEn);
  }

  if (error && typeof error.message === "string" && error.message.trim()) {
    return error.message;
  }

  return getCurrentLanguage() === "en"
    ? fallbackEn || "An unexpected error occurred."
    : fallbackAr || "حدث خطأ غير متوقع.";
}

function enforceAdminAccessOnPage() {
  if (canManageAccountsHere()) return true;

  const isEn = getCurrentLanguage() === "en";
  const message = isEn
    ? "Only system admin accounts can register new users."
    : "فقط حسابات مسؤول النظام يمكنها إضافة مستخدمين جدد.";

  setGlobalError(message);
  document
    .querySelectorAll(
      "#form-content input, #form-content select, #form-content textarea, #form-content button",
    )
    .forEach((el) => {
      el.disabled = true;
    });

  if (window.Toast && typeof window.Toast.warning === "function") {
    window.Toast.warning(message, 3500);
  }

  return false;
}

function saveRegisterDraft() {
  try {
    const payload = {};
    REGISTER_DRAFT_FIELDS.forEach((id) => {
      const input = document.getElementById(id);
      if (input) payload[id] = input.value;
    });
    localStorage.setItem(REGISTER_DRAFT_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors.
  }
}

function restoreRegisterDraft() {
  try {
    const raw = localStorage.getItem(REGISTER_DRAFT_KEY);
    if (!raw) return;
    const payload = JSON.parse(raw);
    if (!payload || typeof payload !== "object") return;

    REGISTER_DRAFT_FIELDS.forEach((id) => {
      const input = document.getElementById(id);
      if (input && typeof payload[id] === "string") {
        input.value = payload[id];
      }
    });
  } catch {
    // Ignore malformed saved payload.
  }
}

function clearRegisterDraft() {
  try {
    localStorage.removeItem(REGISTER_DRAFT_KEY);
  } catch {
    // Ignore storage errors.
  }
}

function setupFormDraftPersistence() {
  REGISTER_DRAFT_FIELDS.forEach((id) => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener("input", saveRegisterDraft);
    input.addEventListener("change", saveRegisterDraft);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initHeaderControls();
  updatePageLang();
  restoreRegisterDraft();
  setupFormDraftPersistence();
  sanitizeNationalIdInput();
  updateNationalIdPreview();

  if (!enforceAdminAccessOnPage()) {
    return;
  }

  const nationalIdInput = document.getElementById("user-national-id");
  if (nationalIdInput) {
    nationalIdInput.addEventListener("input", () => {
      sanitizeNationalIdInput();
      updateNationalIdPreview();
      saveRegisterDraft();
    });
    nationalIdInput.addEventListener("blur", () => {
      sanitizeNationalIdInput();
      updateNationalIdPreview();
      saveRegisterDraft();
    });
  }

  document.addEventListener("languageChanged", updatePageLang);
});

      function updatePageLang() {
        const lang = getCurrentLanguage();
        const isEn = lang === "en";

        document.getElementById("page-title").innerHTML = isEn
          ? '<i class="fa-solid fa-user-plus"></i> Register New User'
          : '<i class="fa-solid fa-user-plus"></i> تسجيل مستخدم جديد';
        document.getElementById("page-subtitle").textContent = isEn
          ? "Add a new user to the Be Ready system"
          : "أضف مستخدماً جديداً إلى نظام Be Ready";
        document.getElementById("form-title").textContent = isEn
          ? "User Information"
          : "بيانات المستخدم";
        document.getElementById("form-subtitle").textContent = isEn
          ? "Please fill in all required fields"
          : "يرجى تعبئة جميع الحقول المطلوبة";

        document.getElementById("label-name").innerHTML = isEn
          ? '<span class="required-star">*</span> Full Name'
          : '<span class="required-star">*</span> الاسم الكامل';
        document.getElementById("user-name").placeholder = isEn
          ? "Enter full name"
          : "أدخل الاسم الكامل";
        document.getElementById("label-email").innerHTML = isEn
          ? '<span class="required-star">*</span> Email Address'
          : '<span class="required-star">*</span> البريد الإلكتروني';
        document.getElementById("label-category").innerHTML = isEn
          ? '<span class="required-star">*</span> Employment Type'
          : '<span class="required-star">*</span> نوع التعيين';
        document.getElementById("category-placeholder").textContent = isEn
          ? "Select type..."
          : "اختر النوع...";
        document.getElementById("category-staff").textContent = isEn
          ? "Staff Employee"
          : "موظف";
        document.getElementById("category-worker").textContent = isEn
          ? "Worker"
          : "عامل";
        document.getElementById("label-phone").innerHTML = isEn
          ? '<span class="required-star">*</span> Phone Number'
          : '<span class="required-star">*</span> رقم الهاتف';
        document.getElementById("user-phone").placeholder = isEn
          ? "01XXXXXXXXX"
          : "01XXXXXXXXX";
        document.getElementById("label-national-id").innerHTML = isEn
          ? '<span class="required-star">*</span> National ID'
          : '<span class="required-star">*</span> الرقم القومي';
        document.getElementById("user-national-id").placeholder = isEn
          ? "14 digits"
          : "14 رقم";
        document.getElementById("label-role").innerHTML = isEn
          ? '<span class="required-star">*</span> Job Role'
          : '<span class="required-star">*</span> الدور الوظيفي';
        document.getElementById("role-placeholder").textContent = isEn
          ? "Select role..."
          : "اختر الدور...";
        document.getElementById("role-employee").textContent = isEn
          ? "Employee"
          : "موظف";
        document.getElementById("role-supervisor").textContent = isEn
          ? "Supervisor"
          : "مشرف";
        document.getElementById("role-manager").textContent = isEn
          ? "Manager"
          : "مدير";
        document.getElementById("role-admin").textContent = isEn
          ? "System Admin"
          : "مسؤول نظام";
        document.getElementById("label-dept").textContent = isEn
          ? "Department"
          : "القسم";
        document.getElementById("dept-placeholder").textContent = isEn
          ? "Select department..."
          : "اختر القسم...";
        document.getElementById("dept-it").textContent = isEn
          ? "Information Technology"
          : "تقنية المعلومات";
        document.getElementById("dept-hr").textContent = isEn
          ? "Human Resources"
          : "الموارد البشرية";
        document.getElementById("dept-security").textContent = isEn
          ? "Security"
          : "الأمن";
        document.getElementById("dept-finance").textContent = isEn
          ? "Finance"
          : "المالية";
        document.getElementById("dept-operations").textContent = isEn
          ? "Operations"
          : "العمليات";
        document.getElementById("label-job-rank").innerHTML = isEn
          ? '<span class="required-star">*</span> Job Rank'
          : '<span class="required-star">*</span> الرتبة الوظيفية';
        document.getElementById("user-job-rank").placeholder = isEn
          ? "Example: Senior Operator"
          : "مثال: Senior Operator";
        document.getElementById("label-hire-date").innerHTML = isEn
          ? '<span class="required-star">*</span> Hire Date'
          : '<span class="required-star">*</span> تاريخ التعيين';
        document.getElementById("label-address").innerHTML = isEn
          ? '<span class="required-star">*</span> Address'
          : '<span class="required-star">*</span> العنوان';
        document.getElementById("user-address").placeholder = isEn
          ? "Enter employee address"
          : "أدخل عنوان الموظف";
        document.getElementById("label-extra-details").innerHTML = isEn
          ? "Additional Details"
          : "تفاصيل إضافية";
        document.getElementById("user-extra-details").placeholder = isEn
          ? "e.g. qualification, experience, shift..."
          : "مثل: المؤهل، الخبرة، وردية العمل...";
        document.getElementById("label-password").innerHTML = isEn
          ? '<span class="required-star">*</span> Password'
          : '<span class="required-star">*</span> كلمة المرور';
        document.getElementById("user-password").placeholder = isEn
          ? "Min 8 characters"
          : "8 أحرف على الأقل";
        document.getElementById("label-confirm").innerHTML = isEn
          ? '<span class="required-star">*</span> Confirm Password'
          : '<span class="required-star">*</span> تأكيد كلمة المرور';
        document.getElementById("btn-cancel").innerHTML = isEn
          ? '<i class="fa-solid fa-arrow-left"></i> Cancel'
          : '<i class="fa-solid fa-arrow-right"></i> إلغاء';
        document.getElementById("btn-submit").innerHTML = isEn
          ? '<i class="fa-solid fa-user-plus"></i> Register User'
          : '<i class="fa-solid fa-user-plus"></i> تسجيل المستخدم';
        document.getElementById("success-title").textContent = isEn
          ? "Registration Successful!"
          : "تم التسجيل بنجاح!";
        document.getElementById("btn-back-dash").textContent = isEn
          ? "Back to Employee Management"
          : "العودة لإدارة الموظفين";

        updateNationalIdPreview();
      }

      function normalizeDigits(value) {
        if (typeof Validation !== "undefined" && Validation.normalizeDigits) {
          return Validation.normalizeDigits(value);
        }
        return String(value || "");
      }

      function sanitizeNationalIdInput() {
        const input = document.getElementById("user-national-id");
        if (!input) return "";

        const normalizedDigits = normalizeDigits(input.value).replace(/\D/g, "");
        const limited = normalizedDigits.slice(0, 14);

        if (input.value !== limited) {
          input.value = limited;
        }

        return limited;
      }

      function validateEgyptianNationalId(rawValue) {
        if (typeof Validation !== "undefined" && Validation.egyptianNationalId) {
          return Validation.egyptianNationalId(rawValue);
        }

        const normalized = normalizeDigits(rawValue).replace(/\D/g, "");
        return /^\d{14}$/.test(normalized)
          ? { isValid: true, value: normalized }
          : { isValid: false, reason: "length" };
      }

      function formatNationalIdPreviewDate(dateValue, isEn) {
        if (!(dateValue instanceof Date) || Number.isNaN(dateValue.getTime())) {
          return "";
        }

        return new Intl.DateTimeFormat(isEn ? "en-GB" : "ar-EG", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }).format(dateValue);
      }

      function updateNationalIdPreview() {
        const preview = document.getElementById("national-id-preview");
        const input = document.getElementById("user-national-id");
        if (!preview || !input) return;

        const lang = getCurrentLanguage();
        const isEn = lang === "en";
        const rawValue = sanitizeNationalIdInput();
        const normalizedDigits = normalizeDigits(rawValue).replace(/\D/g, "");

        preview.classList.remove("is-valid", "is-invalid");

        if (!rawValue) {
          preview.hidden = true;
          preview.textContent = "";
          return;
        }

        const validation = validateEgyptianNationalId(rawValue);
        if (validation.isValid) {
          const dateText = formatNationalIdPreviewDate(validation.birthDate, isEn);
          const governorateName = validation.governorate?.[isEn ? "en" : "ar"] || "";

          preview.textContent = isEn
            ? `Inferred data: Birth Date ${dateText} | Governorate ${governorateName}`
            : `البيانات المستنتجة: تاريخ الميلاد ${dateText} | المحافظة ${governorateName}`;
          preview.classList.add("is-valid");
          preview.hidden = false;
          return;
        }

        if (normalizedDigits.length >= 14) {
          preview.textContent = isEn
            ? "Could not infer valid birth date or governorate from this National ID."
            : "تعذر استخراج تاريخ ميلاد أو محافظة صحيحة من هذا الرقم القومي.";
          preview.classList.add("is-invalid");
          preview.hidden = false;
          return;
        }

        preview.textContent = isEn
          ? "Enter 14 digits to preview inferred birth date and governorate."
          : "أدخل 14 رقمًا لعرض تاريخ الميلاد والمحافظة المستنتجين تلقائيًا.";
        preview.hidden = false;
      }

      function togglePasswordVisibility(inputId, btn) {
        const input = document.getElementById(inputId);
        const icon = btn.querySelector("i");
        if (input.type === "password") {
          input.type = "text";
          icon.className = "fa-solid fa-eye-slash";
        } else {
          input.type = "password";
          icon.className = "fa-solid fa-eye";
        }
      }

      function checkPasswordStrength(password) {
        const fill = document.getElementById("strength-fill");
        const label = document.getElementById("strength-label");
        const lang = getCurrentLanguage();
        let score = 0;
        if (password.length >= 8) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        const levels = {
          0: { w: "0%", bg: "", ar: "", en: "" },
          1: { w: "25%", bg: "#ef4444", ar: "ضعيفة", en: "Weak" },
          2: { w: "50%", bg: "#f59e0b", ar: "متوسطة", en: "Fair" },
          3: { w: "75%", bg: "#0ea5e9", ar: "جيدة", en: "Good" },
          4: { w: "100%", bg: "#22c55e", ar: "قوية", en: "Strong" },
        };

        const level = levels[score] || levels[0];
        fill.style.width = level.w;
        fill.style.background = level.bg;
        label.textContent = lang === "en" ? level.en : level.ar;
        label.style.color = level.bg;
      }

      function validateForm() {
        const lang = getCurrentLanguage();
        const isEn = lang === "en";
        let valid = true;

        const clearErrors = () => {
          [
            "err-name",
            "err-email",
            "err-category",
            "err-phone",
            "err-national-id",
            "err-role",
            "err-job-rank",
            "err-hire-date",
            "err-address",
            "err-extra-details",
            "err-password",
            "err-confirm",
            "err-global",
          ].forEach((id) => {
            document.getElementById(id).textContent = "";
          });
          document
            .querySelectorAll("input.error-field, select.error-field, textarea.error-field")
            .forEach((el) => el.classList.remove("error-field"));
        };
        clearErrors();

        const name = document
          .getElementById("user-name")
          .value.replace(/\s+/g, " ")
          .trim();
        const email = document.getElementById("user-email").value.trim();
        const category = document.getElementById("user-category").value;
        const phoneRaw = document.getElementById("user-phone").value.trim();
        const nationalIdRaw = document
          .getElementById("user-national-id")
          .value.trim();
        const role = document.getElementById("user-role").value;
        const jobRank = document.getElementById("user-job-rank").value.trim();
        const hireDate = document.getElementById("user-hire-date").value;
        const address = document.getElementById("user-address").value.trim();
        const password = document.getElementById("user-password").value;
        const confirm = document.getElementById("user-confirm-password").value;

        if (!name) {
          document.getElementById("err-name").textContent = isEn
            ? "Full name is required"
            : "الاسم الكامل مطلوب";
          document.getElementById("user-name").classList.add("error-field");
          valid = false;
        } else {
          const parts = name.split(" ").filter(Boolean);
          const twoPartValidation =
            typeof Validation !== "undefined" && Validation.twoPartName
              ? Validation.twoPartName(name)
              : { isValid: parts.length >= 2 };
          const nameValidation =
            typeof Validation !== "undefined" && Validation.name
              ? Validation.name(name, 5)
              : { isValid: parts.length >= 2 };

          if (!nameValidation.isValid || !twoPartValidation.isValid || parts.length < 2) {
            document.getElementById("err-name").textContent = isEn
              ? "Please enter a valid two-part name (first and last name)"
              : "يرجى إدخال اسم ثنائي صحيح (الاسم الأول واسم العائلة)";
            document
              .getElementById("user-name")
              .classList.add("error-field");
            valid = false;
          }
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) {
          document.getElementById("err-email").textContent = isEn
            ? "Email is required"
            : "البريد الإلكتروني مطلوب";
          document.getElementById("user-email").classList.add("error-field");
          valid = false;
        } else if (!emailPattern.test(email)) {
          document.getElementById("err-email").textContent = isEn
            ? "Invalid email format"
            : "صيغة البريد غير صحيحة";
          document.getElementById("user-email").classList.add("error-field");
          valid = false;
        }

        if (!category) {
          document.getElementById("err-category").textContent = isEn
            ? "Please select employment type"
            : "يرجى اختيار نوع التعيين";
          document.getElementById("user-category").classList.add("error-field");
          valid = false;
        }

        const normalizedPhoneInput = normalizeDigits(phoneRaw).replace(/[^\d+]/g, "");
        const phoneValidation =
          typeof Validation !== "undefined" && Validation.phone
            ? Validation.phone(normalizedPhoneInput)
            : { isValid: /^\+?\d{10,15}$/.test(normalizedPhoneInput) };

        if (!phoneRaw) {
          document.getElementById("err-phone").textContent = isEn
            ? "Phone number is required"
            : "رقم الهاتف مطلوب";
          document.getElementById("user-phone").classList.add("error-field");
          valid = false;
        } else if (!phoneValidation.isValid) {
          document.getElementById("err-phone").textContent = isEn
            ? "Enter a valid phone number"
            : "أدخل رقم هاتف صحيح";
          document.getElementById("user-phone").classList.add("error-field");
          valid = false;
        }

        const nationalIdValidation = validateEgyptianNationalId(nationalIdRaw);
        if (!nationalIdRaw) {
          document.getElementById("err-national-id").textContent = isEn
            ? "National ID is required"
            : "الرقم القومي مطلوب";
          document
            .getElementById("user-national-id")
            .classList.add("error-field");
          valid = false;
        } else if (!nationalIdValidation.isValid) {
          let nationalIdError = isEn
            ? "Invalid national ID"
            : "الرقم القومي غير صحيح";

          switch (nationalIdValidation.reason) {
            case "length":
              nationalIdError = isEn
                ? "National ID must be exactly 14 digits"
                : "الرقم القومي يجب أن يتكون من 14 رقمًا";
              break;
            case "century":
              nationalIdError = isEn
                ? "Invalid century digit in National ID (must be 2 or 3)"
                : "الرقم القومي غير صحيح: رقم القرن يجب أن يكون 2 أو 3";
              break;
            case "birthDate":
              nationalIdError = isEn
                ? "Birth date inside National ID is invalid"
                : "تاريخ الميلاد داخل الرقم القومي غير صحيح";
              break;
            case "futureBirthDate":
              nationalIdError = isEn
                ? "Birth date inside National ID cannot be in the future"
                : "تاريخ الميلاد داخل الرقم القومي لا يمكن أن يكون مستقبليًا";
              break;
            case "governorate":
              nationalIdError = isEn
                ? "Invalid governorate code inside National ID"
                : "كود المحافظة داخل الرقم القومي غير صحيح";
              break;
            default:
              break;
          }

          document.getElementById("err-national-id").textContent = nationalIdError;
          document
            .getElementById("user-national-id")
            .classList.add("error-field");
          valid = false;
        }

        if (!role) {
          document.getElementById("err-role").textContent = isEn
            ? "Please select a role"
            : "يرجى اختيار الدور الوظيفي";
          document.getElementById("user-role").classList.add("error-field");
          valid = false;
        }

        if (!jobRank) {
          document.getElementById("err-job-rank").textContent = isEn
            ? "Job rank is required"
            : "الرتبة الوظيفية مطلوبة";
          document
            .getElementById("user-job-rank")
            .classList.add("error-field");
          valid = false;
        } else if (jobRank.length < 2) {
          document.getElementById("err-job-rank").textContent = isEn
            ? "Job rank must be at least 2 characters"
            : "الرتبة الوظيفية يجب أن تكون حرفين على الأقل";
          document
            .getElementById("user-job-rank")
            .classList.add("error-field");
          valid = false;
        }

        if (!hireDate) {
          document.getElementById("err-hire-date").textContent = isEn
            ? "Hire date is required"
            : "تاريخ التعيين مطلوب";
          document
            .getElementById("user-hire-date")
            .classList.add("error-field");
          valid = false;
        } else {
          const hireDateObj = new Date(hireDate);
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          if (hireDateObj.getTime() > today.getTime()) {
            document.getElementById("err-hire-date").textContent = isEn
              ? "Hire date cannot be in the future"
              : "تاريخ التعيين لا يمكن أن يكون مستقبليًا";
            document
              .getElementById("user-hire-date")
              .classList.add("error-field");
            valid = false;
          }
        }

        if (!address) {
          document.getElementById("err-address").textContent = isEn
            ? "Address is required"
            : "العنوان مطلوب";
          document.getElementById("user-address").classList.add("error-field");
          valid = false;
        } else if (address.length < 6) {
          document.getElementById("err-address").textContent = isEn
            ? "Address must be at least 6 characters"
            : "العنوان يجب أن يكون 6 أحرف على الأقل";
          document.getElementById("user-address").classList.add("error-field");
          valid = false;
        }

        if (!password) {
          document.getElementById("err-password").textContent = isEn
            ? "Password is required"
            : "كلمة المرور مطلوبة";
          document.getElementById("user-password").classList.add("error-field");
          valid = false;
        } else if (password.length < 8) {
          document.getElementById("err-password").textContent = isEn
            ? "Password must be at least 8 characters"
            : "كلمة المرور يجب أن تكون 8 أحرف على الأقل";
          document.getElementById("user-password").classList.add("error-field");
          valid = false;
        }

        if (!confirm) {
          document.getElementById("err-confirm").textContent = isEn
            ? "Please confirm password"
            : "يرجى تأكيد كلمة المرور";
          document
            .getElementById("user-confirm-password")
            .classList.add("error-field");
          valid = false;
        } else if (password && confirm !== password) {
          document.getElementById("err-confirm").textContent = isEn
            ? "Passwords do not match"
            : "كلمات المرور غير متطابقة";
          document
            .getElementById("user-confirm-password")
            .classList.add("error-field");
          valid = false;
        }

        return valid;
      }

      async function submitRegister() {
        if (!enforceAdminAccessOnPage()) return;
        if (!validateForm()) return;

        const lang = getCurrentLanguage();
        const isEn = lang === "en";
        const name = document
          .getElementById("user-name")
          .value.replace(/\s+/g, " ")
          .trim();
        const email = document.getElementById("user-email").value.trim();
        const categoryVal = document.getElementById("user-category").value;
        const phoneVal = normalizeDigits(
          document.getElementById("user-phone").value.trim(),
        ).replace(/[^\d+]/g, "");
        const nationalIdResult = validateEgyptianNationalId(
          document.getElementById("user-national-id").value.trim(),
        );
        const nationalIdVal = nationalIdResult?.value
          ? String(nationalIdResult.value)
          : normalizeDigits(
              document.getElementById("user-national-id").value.trim(),
            ).replace(/\D/g, "");
        const jobRankVal = document
          .getElementById("user-job-rank")
          .value.trim();
        const hireDateVal = document.getElementById("user-hire-date").value;
        const addressVal = document.getElementById("user-address").value.trim();
        const extraDetailsVal = document
          .getElementById("user-extra-details")
          .value.trim();
        const psw = document.getElementById("user-password").value;
        const roleVal =
          document.getElementById("user-role").value || "employee";
        const deptVal = document.getElementById("user-dept").value || "";
        const roleText =
          document.getElementById("user-role").options[
            document.getElementById("user-role").selectedIndex
          ].text;
        const btn = document.getElementById("btn-submit");

        btn.disabled = true;
        const oldHtml = btn.innerHTML;
        btn.innerHTML = isEn
          ? '<i class="fa-solid fa-spinner fa-spin"></i> Registering...'
          : '<i class="fa-solid fa-spinner fa-spin"></i> جاري التسجيل...';

        try {
          let companyContext = null;
          try {
            companyContext = JSON.parse(
              localStorage.getItem("companyContext") || "null",
            );
          } catch {
            companyContext = null;
          }
          if (!companyContext) {
            try {
              companyContext = JSON.parse(
                localStorage.getItem("subscriptionProfile") || "null",
              );
            } catch {
              companyContext = null;
            }
          }

          const employeePayload = {
            name,
            email,
            password: psw,
            role: roleVal,
            dept: deptVal,
            category: categoryVal,
            phone: phoneVal,
            nationalId: nationalIdVal,
            jobRank: jobRankVal,
            hireDate: hireDateVal,
            address: addressVal,
            details: extraDetailsVal,
          };

          if (companyContext && typeof companyContext === "object") {
            employeePayload.companyId = companyContext.companyId || "";
            employeePayload.companyName = companyContext.companyName || "";
            employeePayload.companyEmail = companyContext.companyEmail || "";
          }

          if (typeof API !== "undefined" && API.employees) {
            await API.employees.add(employeePayload);

            if (API.audit && typeof API.audit.log === "function") {
              await API.audit.log({
                action: "employee.create",
                targetId: email,
                targetType: "employee",
                level: "info",
                message: isEn
                  ? `Created new employee account: ${email}`
                  : `تم إنشاء حساب موظف جديد: ${email}`,
                details: {
                  name,
                  role: roleVal,
                  dept: deptVal,
                  category: categoryVal,
                },
              });
            }
          }

          clearRegisterDraft();
          document.getElementById("form-content").style.display = "none";
          const successMsg = document.getElementById("success-msg");
          successMsg.textContent = isEn
            ? `User "${name}" (${email}) — ${roleText} has been added successfully with full employee details.`
            : `تم إضافة المستخدم "${name}" (${email}) — ${roleText} بنجاح مع جميع البيانات المطلوبة.`;
          document.getElementById("success-overlay").classList.add("show");
        } catch (err) {
          const msg = isEn
            ? "Registration failed: " + friendlyError(err)
            : "فشل التسجيل: " + friendlyError(err);
          document.getElementById("err-global").textContent = msg;
          if (typeof window.Toast !== "undefined" && window.Toast.error) {
            window.Toast.error(msg);
          }
          btn.disabled = false;
          btn.innerHTML = oldHtml;
        }
      }

      function goBack() {
        const from = (document.referrer || "").toLowerCase();
        if (from.includes("employees")) {
          window.location.href = "employees.html";
          return;
        }
        if (from.includes("dashboard")) {
          window.location.href = "dashboard.html";
          return;
        }
        window.location.href = "employees.html";
      }