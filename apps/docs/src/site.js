// Wrapcraft docs: progressive enhancement only. All content works without JS;
// this wires the palette/mode switcher and the live Dialog/overlay/form demos.
(function () {
  "use strict";
  const root = document.documentElement;
  const palette = document.getElementById("wc-palette");
  const mode = document.getElementById("wc-mode");
  function sync() {
    if (palette) palette.value = root.getAttribute("data-wc-palette") || "comfort-sage";
    if (mode) mode.value = root.getAttribute("data-wc-mode") || "light";
  }
  function apply() {
    if (palette) root.setAttribute("data-wc-palette", palette.value);
    if (mode) root.setAttribute("data-wc-mode", mode.value);
    try {
      localStorage.setItem("wc-palette", root.getAttribute("data-wc-palette"));
      localStorage.setItem("wc-mode", root.getAttribute("data-wc-mode"));
    } catch { /* private mode: theme still applies for this page */ }
  }
  if (palette) palette.addEventListener("change", apply);
  if (mode) mode.addEventListener("change", apply);
  sync();

  document.querySelectorAll("[data-open-dialog]").forEach(function (button) {
    button.addEventListener("click", function () {
      const dialog = document.getElementById(button.getAttribute("data-open-dialog"));
      if (dialog && typeof dialog.showModal === "function") dialog.showModal();
    });
  });
  // Overlay demos: popover toggles on click; tooltip/hover-card on hover/focus.
  document.querySelectorAll("[data-wc-overlay]").forEach(function (root) {
    const trigger = root.querySelector("[aria-controls], [aria-describedby]");
    const content = root.querySelector("[data-wc-overlay-content]");
    if (!trigger || !content) return;
    function setOpen(open) {
      content.hidden = !open;
      content.setAttribute("data-state", open ? "open" : "closed");
      if (trigger.hasAttribute("aria-expanded")) trigger.setAttribute("aria-expanded", String(open));
    }
    if (root.getAttribute("data-wc-overlay") === "hover") {
      let timer;
      function schedule(open, delay) {
        clearTimeout(timer);
        timer = setTimeout(function () { setOpen(open); }, delay);
      }
      root.addEventListener("mouseenter", function () { schedule(true, 150); });
      root.addEventListener("mouseleave", function () { schedule(false, 150); });
      root.addEventListener("focusin", function () { schedule(true, 0); });
      root.addEventListener("focusout", function (event) {
        if (!root.contains(event.relatedTarget)) schedule(false, 0);
      });
    } else {
      trigger.addEventListener("click", function () { setOpen(content.hidden); });
      document.addEventListener("pointerdown", function (event) {
        if (!content.hidden && !root.contains(event.target)) setOpen(false);
      });
      root.querySelectorAll("[data-wc-overlay-close]").forEach(function (button) {
        button.addEventListener("click", function () { setOpen(false); trigger.focus(); });
      });
    }
    root.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !content.hidden) { setOpen(false); trigger.focus(); }
    });
  });

  // Advanced form demos: OTP segments and slider readout mirror the real input.
  document.querySelectorAll(".wc-input-otp").forEach(function (root) {
    const input = root.querySelector(".wc-input-otp__input");
    const segments = root.querySelectorAll(".wc-input-otp__segment");
    if (!input || !segments.length) return;
    function syncOtp() {
      const clean = input.value.replace(/\D/g, "").slice(0, segments.length);
      if (input.value !== clean) input.value = clean;
      segments.forEach(function (segment, index) {
        segment.textContent = clean[index] || "";
        segment.classList.toggle("wc-input-otp__segment--filled", Boolean(clean[index]));
        segment.classList.toggle(
          "wc-input-otp__segment--active",
          document.activeElement === input && index === clean.length,
        );
      });
    }
    input.addEventListener("input", syncOtp);
    input.addEventListener("focus", syncOtp);
    input.addEventListener("blur", syncOtp);
    syncOtp();
  });
  document.querySelectorAll(".wc-slider").forEach(function (root) {
    const input = root.querySelector(".wc-slider__input");
    const output = root.querySelector(".wc-slider__value");
    if (!input) return;
    function syncSlider() {
      const min = Number(input.min || 0);
      const max = Number(input.max || 100);
      const percent = max > min ? ((Number(input.value) - min) / (max - min)) * 100 : 0;
      input.style.setProperty("--wc-slider-fill", percent + "%");
      input.setAttribute("aria-valuetext", input.value + "%");
      if (output) output.textContent = input.value + "%";
    }
    input.addEventListener("input", syncSlider);
    syncSlider();
  });

  // Select demo: combobox toggles the listbox; choosing an option updates
  // the trigger text and aria-selected, Escape closes.
  document.querySelectorAll("[data-wc-select-demo]").forEach(function (root) {
    const trigger = root.querySelector('[role="combobox"]');
    const listbox = root.querySelector('[role="listbox"]');
    const value = root.querySelector(".wc-select__value");
    if (!trigger || !listbox || !value) return;
    function setOpen(open) {
      listbox.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
    }
    trigger.addEventListener("click", function () { setOpen(listbox.hidden); });
    root.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !listbox.hidden) { setOpen(false); trigger.focus(); }
    });
    listbox.querySelectorAll('[role="option"]').forEach(function (option) {
      option.addEventListener("click", function () {
        if (option.getAttribute("aria-disabled") === "true") return;
        listbox.querySelectorAll('[role="option"]').forEach(function (other) {
          other.setAttribute("aria-selected", String(other === option));
          const check = other.querySelector(".wc-select__check");
          if (check) check.textContent = other === option ? "✓" : "";
        });
        value.textContent = option.getAttribute("data-value");
        value.removeAttribute("data-placeholder");
        setOpen(false);
        trigger.focus();
      });
    });
  });

  document.querySelectorAll("dialog.wc-dialog, dialog[data-wc-modal]").forEach(function (dialog) {
    dialog.querySelectorAll("[data-close-dialog]").forEach(function (button) {
      button.addEventListener("click", function () { dialog.close(); });
    });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  });
})();
