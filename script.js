/* ==========================================================================
   Resume & Bio-data Website — Interactive Features (jQuery)
   ========================================================================== */

(function ($) {
  "use strict";

  var THEME_KEY = "portfolio-theme";

  /* ------------------------------------------------------------------------
     Theme (Dark / Light Mode) with localStorage persistence
     ------------------------------------------------------------------------ */
  function getPreferredTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") {
        return saved;
      }
    } catch (e) {
      // localStorage may be blocked in restricted contexts
    }
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    var $toggle = $("#theme-toggle");
    if ($toggle.length) {
      var nextLabel = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
      $toggle.attr("aria-label", nextLabel).attr("title", nextLabel);
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      // Ignore storage errors silently
    }
  }

  /* ------------------------------------------------------------------------
     Highlight Active Navigation Link
     ------------------------------------------------------------------------ */
  function highlightActiveNav() {
    var path = window.location.pathname.split("/").pop();
    if (!path || path === "") {
      path = "index.html";
    }
    $("#nav-links a").each(function () {
      var href = ($(this).attr("href") || "").replace(/^\.\//, "");
      if (href === path) {
        $(this).addClass("active").attr("aria-current", "page");
      } else {
        $(this).removeClass("active").removeAttr("aria-current");
      }
    });
  }

  /* ------------------------------------------------------------------------
     Reveal Fade-in Elements & Animate Skill Bars on Load / Scroll
     ------------------------------------------------------------------------ */
  function revealVisibleElements() {
    var windowBottom = $(window).scrollTop() + $(window).height();

    $(".fade-in").each(function () {
      var $el = $(this);
      if ($el.hasClass("is-visible")) {
        return;
      }
      var elTop = $el.offset().top;
      if (elTop < windowBottom - 24) {
        $el.addClass("is-visible");
      }
    });

    $(".skill-fill").each(function () {
      var $bar = $(this);
      if ($bar.data("animated")) {
        return;
      }
      var barTop = $bar.offset().top;
      if (barTop < windowBottom - 16) {
        var level = $bar.attr("data-level") || "0";
        $bar.css("width", level + "%").data("animated", true);
      }
    });
  }

  function fillAllSkillBarsImmediately() {
    $(".skill-fill").each(function () {
      var $bar = $(this);
      var level = $bar.attr("data-level") || "0";
      $bar.css("width", level + "%").data("animated", true);
    });
  }

  /* ------------------------------------------------------------------------
     Contact Form Validation & Success Feedback
     ------------------------------------------------------------------------ */
  function initContactForm() {
    var $form = $("#contact-form");
    if (!$form.length) {
      return;
    }

    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function setFieldError($field, message) {
      var fieldId = $field.attr("id");
      var $error = $("#" + fieldId + "-error");
      if (message) {
        $field.addClass("is-invalid").attr("aria-invalid", "true");
        $error.text(message).addClass("visible");
        return false;
      }
      $field.removeClass("is-invalid").attr("aria-invalid", "false");
      $error.text("").removeClass("visible");
      return true;
    }

    function validateField($field) {
      var id = $field.attr("id");
      var value = $.trim($field.val());

      if (!value) {
        var labelMap = {
          name: "Please enter your full name.",
          email: "Please enter your email address.",
          subject: "Please enter a subject.",
          message: "Please write your message."
        };
        return setFieldError($field, labelMap[id] || "This field is required.");
      }

      if (id === "email" && !emailPattern.test(value)) {
        return setFieldError($field, "Please enter a valid email address (e.g., you@example.com).");
      }

      if (id === "name" && value.length < 2) {
        return setFieldError($field, "Name must be at least 2 characters long.");
      }

      if (id === "message" && value.length < 10) {
        return setFieldError($field, "Message should be at least 10 characters long.");
      }

      return setFieldError($field, "");
    }

    $form.find("input, textarea").on("input blur", function () {
      validateField($(this));
    });

    function openSuccessModal(senderName) {
      var $modal = $("#success-modal");
      if (!$modal.length) {
        return;
      }
      $("#modal-sender-name").text(senderName);
      $modal.css("display", "flex").hide().fadeIn(220);
      $("#modal-close-btn").trigger("focus");
    }

    function closeSuccessModal() {
      $("#success-modal").fadeOut(180);
    }

    $("#modal-close-btn").on("click", closeSuccessModal);
    $("#success-modal").on("click", function (e) {
      if (e.target === this) {
        closeSuccessModal();
      }
    });

    $("#alert-close-btn").on("click", function () {
      $("#form-success-alert").slideUp(180);
    });

    $(document).on("keydown", function (e) {
      if (e.key === "Escape") {
        closeSuccessModal();
      }
    });

    $form.on("submit", function (e) {
      e.preventDefault();

      var $name = $("#name");
      var $email = $("#email");
      var $subject = $("#subject");
      var $message = $("#message");

      var validName = validateField($name);
      var validEmail = validateField($email);
      var validSubject = validateField($subject);
      var validMessage = validateField($message);

      if (!validName || !validEmail || !validSubject || !validMessage) {
        $form.find(".is-invalid").first().trigger("focus");
        return;
      }

      var senderName = $.trim($name.val());

      // Show inline success banner
      $("#alert-sender-name").text(senderName);
      $("#form-success-alert").css("display", "flex").hide().slideDown(220);

      // Show confirmation popup modal
      openSuccessModal(senderName);

      // Reset form fields cleanly
      $form[0].reset();
      $form.find("input, textarea").removeClass("is-invalid").removeAttr("aria-invalid");
      $form.find(".error-text").text("").removeClass("visible");
    });
  }

  /* ------------------------------------------------------------------------
     Initialize on Document Ready
     ------------------------------------------------------------------------ */
  $(function () {
    // Sync theme toggle ARIA label
    applyTheme(getPreferredTheme());

    // Mark active nav item
    highlightActiveNav();

    // Update footer year dynamically
    $("#current-year").text(new Date().getFullYear());

    // Dark / Light Mode toggle
    $("#theme-toggle").on("click", function () {
      var current = document.documentElement.getAttribute("data-theme") || "light";
      var next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      saveTheme(next);
    });

    // Mobile hamburger menu toggle
    var $menuToggle = $("#menu-toggle");
    var $navLinks = $("#nav-links");

    $menuToggle.on("click", function () {
      var isOpen = $navLinks.toggleClass("open").hasClass("open");
      $menuToggle.attr("aria-expanded", String(isOpen));
    });

    $navLinks.find("a").on("click", function () {
      $navLinks.removeClass("open");
      $menuToggle.attr("aria-expanded", "false");
    });

    $(document).on("click", function (e) {
      if (!$(e.target).closest(".site-header").length && $navLinks.hasClass("open")) {
        $navLinks.removeClass("open");
        $menuToggle.attr("aria-expanded", "false");
      }
    });

    $(document).on("keydown", function (e) {
      if (e.key === "Escape" && $navLinks.hasClass("open")) {
        $navLinks.removeClass("open");
        $menuToggle.attr("aria-expanded", "false");
        $menuToggle.trigger("focus");
      }
    });

    // Print Resume / Bio-data button
    $(".js-print-btn").on("click", function () {
      // Ensure every section and skill bar is visible before opening print dialog
      $(".fade-in").addClass("is-visible");
      fillAllSkillBarsImmediately();
      window.print();
    });

    // Ensure full print rendering if user presses Ctrl+P / Cmd+P directly
    window.addEventListener("beforeprint", function () {
      $(".fade-in").addClass("is-visible");
      fillAllSkillBarsImmediately();
    });

    // Header elevation + scroll-triggered animations
    var $header = $(".site-header");
    function handleScroll() {
      $header.toggleClass("scrolled", $(window).scrollTop() > 10);
      revealVisibleElements();
    }

    $(window).on("scroll resize", handleScroll);
    handleScroll();

    // Small fallback tick for tall viewports or font shifts
    setTimeout(revealVisibleElements, 180);

    // Contact form logic
    initContactForm();
  });
})(jQuery);
