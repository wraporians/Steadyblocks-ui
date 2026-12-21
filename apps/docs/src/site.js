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


  // Navigation demos: context menu (right-click/long-press/Shift+F10),
  // menubar + navigation-menu disclosures, toggle-group pressed state.
  function menuKeydown(root, content, trigger, event) {
    const items = [...content.querySelectorAll('[role="menuitem"]:not([disabled])')];
    const current = items.indexOf(document.activeElement);
    if (event.key === "Escape") {
      content.hidden = true;
      if (trigger) { trigger.setAttribute("aria-expanded", "false"); trigger.focus(); }
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const next = event.key === "Home" ? 0
        : event.key === "End" ? items.length - 1
        : (current + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      if (items[next]) items[next].focus();
    }
  }
  document.querySelectorAll("[data-wc-context-menu]").forEach(function (root) {
    const trigger = root.querySelector(".wc-context-menu__trigger");
    const content = root.querySelector(".wc-context-menu__content");
    if (!trigger || !content) return;
    function setOpen(open) {
      content.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
      if (open) {
        const first = content.querySelector('[role="menuitem"]:not([disabled])');
        if (first) first.focus();
      }
    }
    trigger.addEventListener("contextmenu", function (event) {
      event.preventDefault(); setOpen(true);
    });
    trigger.addEventListener("keydown", function (event) {
      if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
        event.preventDefault(); setOpen(true);
      }
    });
    content.addEventListener("keydown", function (event) {
      menuKeydown(root, content, trigger, event);
    });
    content.querySelectorAll('[role="menuitem"]').forEach(function (item) {
      item.addEventListener("click", function () { setOpen(false); trigger.focus(); });
    });
    document.addEventListener("pointerdown", function (event) {
      if (!content.hidden && !root.contains(event.target)) setOpen(false);
    });
  });
  document.querySelectorAll("[data-wc-menubar]").forEach(function (root) {
    const triggers = [...root.querySelectorAll(".wc-menubar__trigger")];
    function closeAll(except) {
      triggers.forEach(function (trigger) {
        const content = document.getElementById(trigger.getAttribute("aria-controls"));
        const open = trigger === except;
        if (content) content.hidden = !open;
        trigger.setAttribute("aria-expanded", String(open));
      });
    }
    triggers.forEach(function (trigger, index) {
      const content = document.getElementById(trigger.getAttribute("aria-controls"));
      trigger.addEventListener("click", function () {
        closeAll(content && content.hidden ? trigger : null);
      });
      trigger.addEventListener("keydown", function (event) {
        if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) {
          event.preventDefault();
          const next = event.key === "Home" ? 0
            : event.key === "End" ? triggers.length - 1
            : (index + (event.key === "ArrowRight" ? 1 : -1) + triggers.length) % triggers.length;
          triggers.forEach(function (t, i) { t.tabIndex = i === next ? 0 : -1; });
          const wasOpen = triggers.some(function (t) {
            return t.getAttribute("aria-expanded") === "true";
          });
          if (wasOpen) closeAll(triggers[next]);
          triggers[next].focus();
        } else if (event.key === "ArrowDown" && content) {
          event.preventDefault(); closeAll(trigger);
          const first = content.querySelector('[role="menuitem"]:not([disabled])');
          if (first) first.focus();
        } else if (event.key === "Escape") {
          closeAll(null);
        }
      });
      if (content) {
        content.addEventListener("keydown", function (event) {
          menuKeydown(root, content, trigger, event);
        });
        content.querySelectorAll('[role="menuitem"]').forEach(function (item) {
          item.addEventListener("click", function () { closeAll(null); trigger.focus(); });
        });
      }
    });
    document.addEventListener("pointerdown", function (event) {
      if (!root.contains(event.target)) closeAll(null);
    });
  });
  document.querySelectorAll("[data-wc-navigation-menu]").forEach(function (root) {
    const triggers = [...root.querySelectorAll(".wc-navigation-menu__trigger")];
    triggers.forEach(function (trigger) {
      const content = document.getElementById(trigger.getAttribute("aria-controls"));
      if (!content) return;
      function setOpen(open) {
        content.hidden = !open;
        trigger.setAttribute("aria-expanded", String(open));
      }
      trigger.addEventListener("click", function () { setOpen(content.hidden); });
      root.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !content.hidden) { setOpen(false); trigger.focus(); }
      });
      document.addEventListener("pointerdown", function (event) {
        if (!content.hidden && !root.contains(event.target)) setOpen(false);
      });
    });
  });
  document.querySelectorAll("[data-wc-toggle-group]").forEach(function (root) {
    const items = [...root.querySelectorAll(".wc-toggle-group__item:not([disabled])")];
    const single = root.getAttribute("data-wc-toggle-group") === "single";
    items.forEach(function (item, index) {
      item.addEventListener("click", function () {
        const pressed = item.getAttribute("aria-pressed") === "true";
        if (single) {
          items.forEach(function (other) {
            other.setAttribute("aria-pressed", String(other === item && !pressed));
          });
        } else {
          item.setAttribute("aria-pressed", String(!pressed));
        }
      });
      item.addEventListener("keydown", function (event) {
        if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === "Home" ? 0
          : event.key === "End" ? items.length - 1
          : (index + (event.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
        items.forEach(function (other, i) { other.tabIndex = i === next ? 0 : -1; });
        items[next].focus();
      });
    });
  });

  // Agent/chat demos: attachment remove, trace detail toggle, scroller latest.
  document.querySelectorAll("[data-wc-remove-attachment]").forEach(function (button) {
    button.addEventListener("click", function () {
      const chip = button.closest(".wc-attachment");
      if (chip) chip.remove();
    });
  });
  document.querySelectorAll("[data-wc-trace-toggle]").forEach(function (button) {
    button.addEventListener("click", function () {
      const detail = document.getElementById(button.getAttribute("aria-controls"));
      if (!detail) return;
      const expanded = button.getAttribute("aria-expanded") === "true";
      detail.hidden = expanded;
      button.setAttribute("aria-expanded", String(!expanded));
      button.textContent = expanded ? "Show details" : "Hide details";
      button.setAttribute("aria-label",
        (expanded ? "Show" : "Hide") + " details for Write fix");
    });
  });
  document.querySelectorAll("[data-wc-message-scroller]").forEach(function (root) {
    const viewport = root.querySelector(".wc-message-scroller__viewport");
    const latest = root.querySelector("[data-wc-scroll-latest]");
    if (!viewport || !latest) return;
    function syncLatest() {
      const atBottom = viewport.scrollHeight - viewport.scrollTop
        - viewport.clientHeight <= 48;
      latest.hidden = atBottom;
      root.setAttribute("data-at-bottom", String(atBottom));
    }
    viewport.addEventListener("scroll", syncLatest);
    latest.addEventListener("click", function () {
      viewport.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
    });
    syncLatest();
  });

  // Feedback demos: empty action result, item button press, toast dismiss/add.
  document.querySelectorAll("[data-wc-empty-action]").forEach(function (button) {
    let created = 0;
    button.addEventListener("click", function () {
      created += 1;
      const result = button.closest(".wc-empty")
        ?.querySelector("[data-wc-empty-result]");
      if (result) result.textContent = "Created: " + created;
    });
  });
  document.querySelectorAll("[data-wc-item-button]").forEach(function (button) {
    button.addEventListener("click", function () {
      const pressed = button.getAttribute("aria-pressed") === "true";
      button.setAttribute("aria-pressed", String(!pressed));
    });
  });
  document.querySelectorAll("[data-wc-toast-viewport]").forEach(function (viewport) {
    let added = 0;
    function wireDismiss(button) {
      button.addEventListener("click", function () {
        button.closest(".wc-toast")?.remove();
      });
    }
    viewport.querySelectorAll("[data-wc-toast-dismiss]").forEach(wireDismiss);
    const demo = viewport.closest(".demo");
    demo?.querySelector("[data-wc-toast-add]")?.addEventListener("click", function () {
      added += 1;
      const title = "Queued demo toast " + added;
      const toast = document.createElement("div");
      toast.className = "wc-toast wc-toast--info";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      toast.setAttribute("aria-atomic", "true");
      const icon = document.createElement("span");
      icon.className = "wc-toast__icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "i";
      const body = document.createElement("span");
      body.className = "wc-toast__body";
      const titleEl = document.createElement("span");
      titleEl.className = "wc-toast__title";
      titleEl.textContent = title;
      body.append(titleEl);
      const dismiss = document.createElement("button");
      dismiss.type = "button";
      dismiss.className = "wc-toast__dismiss";
      dismiss.setAttribute("aria-label", "Dismiss notification: " + title);
      dismiss.textContent = "×";
      wireDismiss(dismiss);
      toast.append(icon, body, dismiss);
      // Queue limit demo: keep at most 3 visible, extras wait (removed oldest demo toast).
      while (viewport.querySelectorAll(".wc-toast").length >= 3) {
        viewport.querySelector(".wc-toast")?.remove();
      }
      viewport.append(toast);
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
