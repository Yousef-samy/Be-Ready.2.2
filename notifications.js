/* ============================================
   Be Ready - Toast Notification System
   ============================================ */

/**
 * @fileoverview Modern toast notification system
 * @version 1.0.0
 * @author Be Ready Team
 * @description Replaces alert() with beautiful toast notifications
 */

const Toast = {
  /**
   * Container for all toasts
   */
  container: null,

  /**
   * Initialize toast container
   */
  init() {
    if (!this.container) {
      this.container = document.createElement("div");
      this.container.id = "toast-container";
      this.container.className = "toast-container";
      document.body.appendChild(this.container);
    }
  },

  /**
   * Show a toast notification
   * @param {string} message - Message to display
   * @param {string} type - Type: success, error, warning, info (default: info)
   * @param {number} duration - Duration in milliseconds (default: 3000)
   */
  show(message, type = "info", duration = 3000) {
    this.init();

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.setAttribute("role", "alert");
    toast.setAttribute("aria-live", "assertive");

    toast.innerHTML = `
      <div class="toast-icon">${this.getIcon(type)}</div>
      <div class="toast-content">
        <div class="toast-message">${this.escapeHtml(message)}</div>
      </div>
      <button class="toast-close" aria-label="إغلاق" title="إغلاق">
        <i class="fa-solid fa-xmark"></i>
      </button>
    `;

    // Close button handler
    const closeBtn = toast.querySelector(".toast-close");
    closeBtn.addEventListener("click", () => this.remove(toast));

    // Add to container
    this.container.appendChild(toast);

    // Trigger animation
    requestAnimationFrame(() => {
      toast.classList.add("toast-show");
    });

    // Auto remove after duration
    if (duration > 0) {
      setTimeout(() => this.remove(toast), duration);
    }

    // Return toast element for manual control if needed
    return toast;
  },

  /**
   * Remove a toast
   * @param {HTMLElement} toast - Toast element to remove
   */
  remove(toast) {
    if (!toast || !toast.parentElement) return;

    toast.classList.remove("toast-show");
    toast.classList.add("toast-hide");

    setTimeout(() => {
      if (toast.parentElement) {
        toast.parentElement.removeChild(toast);
      }
    }, 300);
  },

  /**
   * Get icon for toast type
   * @param {string} type - Toast type
   * @returns {string} Icon HTML
   */
  getIcon(type) {
    const icons = {
      success: '<i class="fa-solid fa-circle-check"></i>',
      error: '<i class="fa-solid fa-circle-exclamation"></i>',
      warning: '<i class="fa-solid fa-triangle-exclamation"></i>',
      info: '<i class="fa-solid fa-circle-info"></i>',
    };
    return icons[type] || icons.info;
  },

  /**
   * Escape HTML to prevent XSS
   * @param {string} text - Text to escape
   * @returns {string} Escaped text
   */
  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  },

  /**
   * Convenience methods for different types
   */
  success(message, duration) {
    return this.show(message, "success", duration);
  },

  error(message, duration) {
    return this.show(message, "error", duration);
  },

  warning(message, duration) {
    return this.show(message, "warning", duration);
  },

  info(message, duration) {
    return this.show(message, "info", duration);
  },

  /**
   * Show confirmation toast with Yes/No buttons
   * @param {string} message - Message to display
   * @param {Function} onConfirm - Callback on confirmation
   * @param {Function} onCancel - Callback on cancellation
   */
  confirm(message, onConfirm, onCancel) {
    this.init();

    const toast = document.createElement("div");
    toast.className = "toast toast-confirm";
    toast.setAttribute("role", "alertdialog");
    toast.setAttribute("aria-live", "assertive");

    const lang = getCurrentLanguage ? getCurrentLanguage() : "ar";
    const yesText = lang === "en" ? "Yes" : "نعم";
    const noText = lang === "en" ? "No" : "لا";

    toast.innerHTML = `
      <div class="toast-icon">
        <i class="fa-solid fa-circle-question"></i>
      </div>
      <div class="toast-content">
        <div class="toast-message">${this.escapeHtml(message)}</div>
        <div class="toast-actions">
          <button class="toast-btn toast-btn-confirm">${yesText}</button>
          <button class="toast-btn toast-btn-cancel">${noText}</button>
        </div>
      </div>
    `;

    const confirmBtn = toast.querySelector(".toast-btn-confirm");
    const cancelBtn = toast.querySelector(".toast-btn-cancel");

    confirmBtn.addEventListener("click", () => {
      this.remove(toast);
      if (onConfirm) onConfirm();
    });

    cancelBtn.addEventListener("click", () => {
      this.remove(toast);
      if (onCancel) onCancel();
    });

    this.container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add("toast-show");
    });

    return toast;
  },

  /**
   * Clear all toasts
   */
  clearAll() {
    if (!this.container) return;

    const toasts = this.container.querySelectorAll(".toast");
    toasts.forEach((toast) => this.remove(toast));
  },
};

// Initialize on DOM ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => Toast.init());
} else {
  Toast.init();
}

// Export for use in other files
if (typeof module !== "undefined" && module.exports) {
  module.exports = Toast;
}

window.Toast = Toast;
