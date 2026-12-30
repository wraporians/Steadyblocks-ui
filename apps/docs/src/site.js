// Steadyblocks docs: progressive enhancement only. All content works without JS;
// this wires the palette/mode switcher and the live Dialog/overlay/form demos.
(function () {
  "use strict";
  const root = document.documentElement;
  const palette = document.getElementById("sb-palette");
  const mode = document.getElementById("sb-mode");
  function sync() {
    if (palette) palette.value = root.getAttribute("data-sb-palette") || "level";
    if (mode) mode.value = root.getAttribute("data-sb-mode") || "light";
  }
  function apply() {
    if (palette) root.setAttribute("data-sb-palette", palette.value);
    if (mode) root.setAttribute("data-sb-mode", mode.value);
    try {
      localStorage.setItem("sb-palette", root.getAttribute("data-sb-palette"));
      localStorage.setItem("sb-mode", root.getAttribute("data-sb-mode"));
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
  document.querySelectorAll("[data-sb-overlay]").forEach(function (root) {
    const trigger = root.querySelector("[aria-controls], [aria-describedby]");
    const content = root.querySelector("[data-sb-overlay-content]");
    if (!trigger || !content) return;
    function setOpen(open) {
      content.hidden = !open;
      content.setAttribute("data-state", open ? "open" : "closed");
      if (trigger.hasAttribute("aria-expanded")) trigger.setAttribute("aria-expanded", String(open));
    }
    if (root.getAttribute("data-sb-overlay") === "hover") {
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
      root.querySelectorAll("[data-sb-overlay-close]").forEach(function (button) {
        button.addEventListener("click", function () { setOpen(false); trigger.focus(); });
      });
    }
    root.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !content.hidden) { setOpen(false); trigger.focus(); }
    });
  });

  // Advanced form demos: OTP segments and slider readout mirror the real input.
  document.querySelectorAll(".sb-input-otp").forEach(function (root) {
    const input = root.querySelector(".sb-input-otp__input");
    const segments = root.querySelectorAll(".sb-input-otp__segment");
    if (!input || !segments.length) return;
    function syncOtp() {
      const clean = input.value.replace(/\D/g, "").slice(0, segments.length);
      if (input.value !== clean) input.value = clean;
      segments.forEach(function (segment, index) {
        segment.textContent = clean[index] || "";
        segment.classList.toggle("sb-input-otp__segment--filled", Boolean(clean[index]));
        segment.classList.toggle(
          "sb-input-otp__segment--active",
          document.activeElement === input && index === clean.length,
        );
      });
    }
    input.addEventListener("input", syncOtp);
    input.addEventListener("focus", syncOtp);
    input.addEventListener("blur", syncOtp);
    syncOtp();
  });
  document.querySelectorAll(".sb-slider").forEach(function (root) {
    const input = root.querySelector(".sb-slider__input");
    const output = root.querySelector(".sb-slider__value");
    if (!input) return;
    function syncSlider() {
      const min = Number(input.min || 0);
      const max = Number(input.max || 100);
      const percent = max > min ? ((Number(input.value) - min) / (max - min)) * 100 : 0;
      input.style.setProperty("--sb-slider-fill", percent + "%");
      input.setAttribute("aria-valuetext", input.value + "%");
      if (output) output.textContent = input.value + "%";
    }
    input.addEventListener("input", syncSlider);
    syncSlider();
  });

  // Select demo: combobox toggles the listbox; choosing an option updates
  // the trigger text and aria-selected, Escape closes.
  document.querySelectorAll("[data-sb-select-demo]").forEach(function (root) {
    const trigger = root.querySelector('[role="combobox"]');
    const listbox = root.querySelector('[role="listbox"]');
    const value = root.querySelector(".sb-select__value");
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
          const check = other.querySelector(".sb-select__check");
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
  document.querySelectorAll("[data-sb-context-menu]").forEach(function (root) {
    const trigger = root.querySelector(".sb-context-menu__trigger");
    const content = root.querySelector(".sb-context-menu__content");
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
  document.querySelectorAll("[data-sb-menubar]").forEach(function (root) {
    const triggers = [...root.querySelectorAll(".sb-menubar__trigger")];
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
  document.querySelectorAll("[data-sb-navigation-menu]").forEach(function (root) {
    const triggers = [...root.querySelectorAll(".sb-navigation-menu__trigger")];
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
  document.querySelectorAll("[data-sb-toggle-group]").forEach(function (root) {
    const items = [...root.querySelectorAll(".sb-toggle-group__item:not([disabled])")];
    const single = root.getAttribute("data-sb-toggle-group") === "single";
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
  document.querySelectorAll("[data-sb-remove-attachment]").forEach(function (button) {
    button.addEventListener("click", function () {
      const chip = button.closest(".sb-attachment");
      if (chip) chip.remove();
    });
  });
  document.querySelectorAll("[data-sb-trace-toggle]").forEach(function (button) {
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
  document.querySelectorAll("[data-sb-message-scroller]").forEach(function (root) {
    const viewport = root.querySelector(".sb-message-scroller__viewport");
    const latest = root.querySelector("[data-sb-scroll-latest]");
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
  document.querySelectorAll("[data-sb-empty-action]").forEach(function (button) {
    let created = 0;
    button.addEventListener("click", function () {
      created += 1;
      const result = button.closest(".sb-empty")
        ?.querySelector("[data-sb-empty-result]");
      if (result) result.textContent = "Created: " + created;
    });
  });
  document.querySelectorAll("[data-sb-item-button]").forEach(function (button) {
    button.addEventListener("click", function () {
      const pressed = button.getAttribute("aria-pressed") === "true";
      button.setAttribute("aria-pressed", String(!pressed));
    });
  });
  document.querySelectorAll("[data-sb-toast-viewport]").forEach(function (viewport) {
    let added = 0;
    function wireDismiss(button) {
      button.addEventListener("click", function () {
        button.closest(".sb-toast")?.remove();
      });
    }
    viewport.querySelectorAll("[data-sb-toast-dismiss]").forEach(wireDismiss);
    const demo = viewport.closest(".demo");
    demo?.querySelector("[data-sb-toast-add]")?.addEventListener("click", function () {
      added += 1;
      const title = "Queued demo toast " + added;
      const toast = document.createElement("div");
      toast.className = "sb-toast sb-toast--info";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      toast.setAttribute("aria-atomic", "true");
      const icon = document.createElement("span");
      icon.className = "sb-toast__icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "i";
      const body = document.createElement("span");
      body.className = "sb-toast__body";
      const titleEl = document.createElement("span");
      titleEl.className = "sb-toast__title";
      titleEl.textContent = title;
      body.append(titleEl);
      const dismiss = document.createElement("button");
      dismiss.type = "button";
      dismiss.className = "sb-toast__dismiss";
      dismiss.setAttribute("aria-label", "Dismiss notification: " + title);
      dismiss.textContent = "×";
      wireDismiss(dismiss);
      toast.append(icon, body, dismiss);
      // Queue limit demo: keep at most 3 visible, extras wait (removed oldest demo toast).
      while (viewport.querySelectorAll(".sb-toast").length >= 3) {
        viewport.querySelector(".sb-toast")?.remove();
      }
      viewport.append(toast);
    });
  });


  // Advanced-input demos: calendar select, carousel controls, combobox/command
  // filtering, resizable keyboard + drag. Adapters carry the full models.
  document.querySelectorAll("[data-sb-calendar]").forEach(function (root) {
    const selected = root.querySelector("[data-sb-calendar-selected]");
    root.querySelectorAll("[data-sb-calendar-day]").forEach(function (day) {
      day.addEventListener("click", function () {
        root.querySelectorAll("[data-sb-calendar-day]").forEach(function (other) {
          other.setAttribute("aria-pressed", "false");
          other.tabIndex = -1;
          other.closest('[role="gridcell"]')?.setAttribute("aria-selected", "false");
        });
        day.setAttribute("aria-pressed", "true");
        day.tabIndex = 0;
        day.closest('[role="gridcell"]')?.setAttribute("aria-selected", "true");
        if (selected) selected.textContent = "Selected: " + day.getAttribute("aria-label");
      });
    });
  });
  document.querySelectorAll("[data-sb-carousel]").forEach(function (root) {
    const slides = [...root.querySelectorAll("[data-sb-carousel-slide]")];
    const dots = [...root.querySelectorAll("[data-sb-carousel-dot]")];
    const status = root.querySelector("[data-sb-carousel-status]");
    let index = 0;
    function show(next) {
      index = Math.min(slides.length - 1, Math.max(0, next));
      slides.forEach(function (slide, i) { slide.hidden = i !== index; });
      dots.forEach(function (dot, i) {
        if (i === index) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
        dot.tabIndex = i === index ? 0 : -1;
      });
      root.querySelector("[data-sb-carousel-prev]").disabled = index === 0;
      root.querySelector("[data-sb-carousel-next]").disabled = index === slides.length - 1;
      if (status) status.textContent = slides[index].getAttribute("aria-label");
      root.setAttribute("data-index", String(index));
    }
    root.querySelector("[data-sb-carousel-prev]")?.addEventListener("click", () => show(index - 1));
    root.querySelector("[data-sb-carousel-next]")?.addEventListener("click", () => show(index + 1));
    dots.forEach(function (dot, i) {
      dot.addEventListener("click", () => show(i));
      dot.addEventListener("keydown", function (event) {
        let target = null;
        if (event.key === "ArrowRight") target = (i + 1) % dots.length;
        if (event.key === "ArrowLeft") target = (i - 1 + dots.length) % dots.length;
        if (event.key === "Home") target = 0;
        if (event.key === "End") target = dots.length - 1;
        if (target === null) return;
        event.preventDefault(); show(target); dots[target].focus();
      });
    });
  });
  document.querySelectorAll("[data-sb-combobox]").forEach(function (root) {
    const input = root.querySelector("[data-sb-combobox-input]");
    const listbox = root.querySelector("[data-sb-combobox-listbox]");
    const options = [...root.querySelectorAll("[data-sb-combobox-option]")];
    const empty = root.querySelector("[data-sb-combobox-empty]");
    const status = root.querySelector("[data-sb-combobox-status]");
    function filter() {
      const query = input.value.trim().toLowerCase();
      let visible = 0;
      options.forEach(function (option) {
        const match = option.getAttribute("data-label").toLowerCase().includes(query);
        option.closest("li").hidden = !match;
        if (match) visible += 1;
      });
      if (empty) empty.hidden = visible !== 0;
      listbox.hidden = false;
      input.setAttribute("aria-expanded", "true");
      if (status) status.textContent = visible === 0
        ? "No options match" : visible + (visible === 1 ? " option available" : " options available");
    }
    function close() {
      listbox.hidden = true;
      input.setAttribute("aria-expanded", "false");
      if (status) status.textContent = "";
    }
    input.addEventListener("input", filter);
    input.addEventListener("focus", filter);
    input.addEventListener("keydown", function (event) {
      if (event.key === "Escape") close();
      if (event.key === "Enter") {
        const first = options.find((o) => !o.closest("li").hidden);
        if (first) { event.preventDefault(); choose(first); }
      }
    });
    function choose(option) {
      options.forEach((o) => o.setAttribute("aria-selected", String(o === option)));
      input.value = option.getAttribute("data-label");
      close();
    }
    options.forEach(function (option) {
      option.addEventListener("mousedown", function (event) {
        event.preventDefault(); choose(option);
      });
    });
    document.addEventListener("pointerdown", function (event) {
      if (!root.contains(event.target)) close();
    });
  });
  document.querySelectorAll("[data-sb-command]").forEach(function (root) {
    const trigger = root.querySelector("[data-sb-command-trigger]");
    const dialog = root.querySelector("[data-sb-command-dialog]");
    const input = root.querySelector("[data-sb-command-input]");
    const items = [...root.querySelectorAll("[data-sb-command-item]")];
    const empty = root.querySelector("[data-sb-command-empty]");
    const result = root.querySelector("[data-sb-command-result]");
    function close() {
      if (dialog.open) dialog.close();
      trigger?.setAttribute("aria-expanded", "false");
      trigger?.focus();
    }
    trigger?.addEventListener("click", function () {
      if (typeof dialog.showModal === "function") dialog.showModal();
      trigger.setAttribute("aria-expanded", "true");
      input.focus();
    });
    root.querySelector("[data-sb-command-close]")?.addEventListener("click", close);
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) close();
    });
    input.addEventListener("input", function () {
      const query = input.value.trim().toLowerCase();
      let visible = 0;
      items.forEach(function (item) {
        const match = item.getAttribute("data-label").toLowerCase().includes(query);
        item.hidden = !match;
        if (match) visible += 1;
      });
      if (empty) empty.hidden = visible !== 0;
    });
    items.forEach(function (item) {
      item.addEventListener("mousedown", function (event) {
        event.preventDefault();
        if (result) result.textContent = "Ran: " + item.getAttribute("data-label");
        close();
      });
    });
  });
  document.querySelectorAll("[data-sb-resizable]").forEach(function (root) {
    const handle = root.querySelector("[data-sb-resizable-handle]");
    const panels = root.querySelectorAll("[data-sb-resizable-panel]");
    let size = 30;
    function apply(next) {
      size = Math.min(60, Math.max(15, next));
      panels[0].style.flexBasis = size + "%";
      panels[1].style.flexBasis = (100 - size) + "%";
      handle.setAttribute("aria-valuenow", String(Math.round(size)));
      handle.setAttribute("aria-valuetext", "Sidebar size " + Math.round(size) + " percent");
    }
    handle.addEventListener("keydown", function (event) {
      const deltas = { ArrowLeft: -2, ArrowRight: 2, PageUp: -10, PageDown: 10 };
      if (event.key === "Home") { event.preventDefault(); apply(15); return; }
      if (event.key === "End") { event.preventDefault(); apply(60); return; }
      if (!(event.key in deltas)) return;
      event.preventDefault(); apply(size + deltas[event.key]);
    });
    handle.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      const rect = root.getBoundingClientRect();
      const startX = event.clientX;
      const startSize = size;
      function move(moveEvent) {
        apply(startSize + ((moveEvent.clientX - startX) / rect.width) * 100);
      }
      function up() {
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerup", up);
        handle.removeAttribute("data-dragging");
      }
      handle.setAttribute("data-dragging", "true");
      document.addEventListener("pointermove", move);
      document.addEventListener("pointerup", up);
    });
  });


  // Final-component demos: code copy, data-table sort/filter/select,
  // date-picker toggle, questionnaire steps, sidebar collapse.
  // Adapters carry the full models; Chart needs no wiring (table is static).
  document.querySelectorAll("[data-sb-code-block]").forEach(function (root) {
    const status = root.querySelector("[data-sb-code-status]");
    root.querySelector("[data-sb-code-copy]")?.addEventListener("click", async function () {
      const code = root.querySelector("[data-sb-code]")?.textContent ?? "";
      try {
        await navigator.clipboard.writeText(code);
        if (status) { status.hidden = false; status.textContent = "Copied to clipboard."; }
      } catch {
        if (status) {
          status.hidden = false;
          status.textContent = "Copy failed — select the code and copy it manually.";
        }
      }
    });
  });
  document.querySelectorAll("[data-sb-data-table]").forEach(function (root) {
    const body = root.querySelector("[data-sb-data-table-body]");
    const status = root.querySelector("[data-sb-data-table-status]");
    const empty = root.querySelector("[data-sb-data-table-empty]");
    const rows = [...body.querySelectorAll(".sb-data-table__row")];
    let sortKey = "name";
    let direction = "ascending";
    function refresh() {
      const query = root.querySelector("[data-sb-data-table-filter]").value
        .trim().toLowerCase();
      const visible = rows.filter((row) =>
        row.textContent.toLowerCase().includes(query));
      visible.sort(function (a, b) {
        const av = a.getAttribute("data-" + sortKey);
        const bv = b.getAttribute("data-" + sortKey);
        const cmp = sortKey === "stars"
          ? Number(av) - Number(bv) : String(av).localeCompare(String(bv));
        return direction === "descending" ? -cmp : cmp;
      });
      visible.forEach((row) => body.insertBefore(row, empty));
      rows.forEach((row) => { row.hidden = !visible.includes(row); });
      if (empty) empty.hidden = visible.length !== 0;
      const selected = rows.filter((row) =>
        row.querySelector("[data-sb-data-table-row]").checked).length;
      if (status) {
        status.textContent = visible.length + " of " + rows.length + " rows"
          + (selected ? ", " + selected + " selected" : "");
      }
      root.querySelectorAll("[data-sb-data-table-th]").forEach(function (th) {
        const key = th.getAttribute("data-sb-data-table-th");
        if (key === sortKey) th.setAttribute("aria-sort", direction);
        else th.removeAttribute("aria-sort");
        const arrow = th.querySelector("[data-sb-data-table-arrow]");
        if (arrow) {
          arrow.textContent = key === sortKey
            ? direction === "ascending" ? " ↑" : " ↓" : " ↕";
        }
      });
    }
    root.querySelectorAll("[data-sb-data-table-sort]").forEach(function (button) {
      button.addEventListener("click", function () {
        const key = button.getAttribute("data-sb-data-table-sort");
        direction = key === sortKey && direction === "ascending"
          ? "descending" : "ascending";
        sortKey = key;
        refresh();
      });
    });
    root.querySelector("[data-sb-data-table-filter]")
      ?.addEventListener("input", refresh);
    rows.forEach(function (row) {
      row.querySelector("[data-sb-data-table-row]")
        .addEventListener("change", function (event) {
          row.toggleAttribute("data-selected", event.target.checked);
          const cue = row.querySelector("[data-sb-data-table-cue]");
          if (cue) cue.hidden = !event.target.checked;
          refresh();
        });
    });
    root.querySelector("[data-sb-data-table-all]")
      ?.addEventListener("change", function (event) {
        rows.forEach(function (row) {
          if (row.hidden) return;
          const box = row.querySelector("[data-sb-data-table-row]");
          box.checked = event.target.checked;
          row.toggleAttribute("data-selected", box.checked);
          const cue = row.querySelector("[data-sb-data-table-cue]");
          if (cue) cue.hidden = !box.checked;
        });
        refresh();
      });
  });
  document.querySelectorAll("[data-sb-date-picker]").forEach(function (root) {
    const input = root.querySelector("[data-sb-date-picker-input]");
    const toggle = root.querySelector("[data-sb-date-picker-toggle]");
    const panel = root.querySelector("[data-sb-date-picker-panel]");
    const value = root.querySelector("[data-sb-date-picker-value]");
    function show() {
      if (!input.value || !value) return;
      const date = new Date(input.value + "T00:00:00Z");
      value.textContent = new Intl.DateTimeFormat("en", {
        weekday: "long", day: "numeric", month: "long", year: "numeric",
        timeZone: "UTC",
      }).format(date);
    }
    toggle?.addEventListener("click", function () {
      const open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    });
    root.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !panel.hidden) {
        panel.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
    root.querySelectorAll("[data-sb-date-picker-day]").forEach(function (day) {
      day.addEventListener("click", function () {
        input.value = day.getAttribute("data-sb-date-picker-day");
        root.querySelectorAll("[data-sb-date-picker-day]").forEach((other) =>
          other.setAttribute("aria-pressed", String(other === day)));
        panel.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
        show();
      });
    });
    input?.addEventListener("change", show);
  });
  document.querySelectorAll("[data-sb-questionnaire]").forEach(function (form) {
    const steps = [...form.querySelectorAll("[data-sb-questionnaire-step]")];
    const progress = form.querySelector("[data-sb-questionnaire-progress]");
    const bar = form.querySelector("[data-sb-questionnaire-bar]");
    const fill = form.querySelector("[data-sb-questionnaire-fill]");
    const error = form.querySelector("[data-sb-questionnaire-error]");
    const back = form.querySelector("[data-sb-questionnaire-back]");
    const next = form.querySelector("[data-sb-questionnaire-next]");
    const result = form.querySelector("[data-sb-questionnaire-result]");
    let step = 0;
    function answered() {
      return steps.filter((fieldset) =>
        [...fieldset.querySelectorAll("[data-sb-questionnaire-answer]")]
          .some((field) => field.type === "radio" || field.type === "checkbox"
            ? field.checked : field.value.trim())).length;
    }
    function show() {
      steps.forEach((fieldset, i) => { fieldset.hidden = i !== step; });
      const count = answered();
      const percent = Math.round((count / steps.length) * 100);
      if (progress) {
        progress.textContent = "Question " + (step + 1) + " of " + steps.length
          + " · " + count + " of " + steps.length + " answered";
      }
      bar?.setAttribute("aria-valuenow", String(percent));
      bar?.setAttribute("aria-valuetext", count + " of " + steps.length + " answered");
      if (fill) fill.style.width = percent + "%";
      back.disabled = step === 0;
      next.textContent = step === steps.length - 1 ? "Save answers" : "Next";
    }
    form.addEventListener("input", show);
    back.addEventListener("click", function () { step -= 1; error.hidden = true; show(); });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const required = step === 0;
      const done = [...steps[step].querySelectorAll("[data-sb-questionnaire-answer]")]
        .some((field) => field.checked || field.value?.trim());
      if (required && !done) {
        error.hidden = false;
        error.textContent = "Choose an answer to continue.";
        return;
      }
      error.hidden = true;
      if (step < steps.length - 1) { step += 1; show(); }
      else if (result) result.textContent = "Answers saved (demo).";
    });
    show();
  });
  document.querySelectorAll("[data-sb-sidebar]").forEach(function (root) {
    const toggle = root.querySelector("[data-sb-sidebar-toggle]");
    toggle?.addEventListener("click", function () {
      const collapsed = root.classList.toggle("sb-sidebar--collapsed");
      toggle.setAttribute("aria-expanded", String(!collapsed));
      toggle.setAttribute("aria-label",
        (collapsed ? "Expand " : "Collapse ") + "Primary");
      const glyph = root.querySelector("[data-sb-sidebar-glyph]");
      if (glyph) glyph.textContent = collapsed ? "»" : "«";
      root.querySelectorAll("[data-sb-sidebar-item]").forEach(function (item) {
        if (collapsed) item.setAttribute("aria-label", item.getAttribute("data-label"));
        else item.removeAttribute("aria-label");
      });
    });
  });

  document.querySelectorAll("[data-icon-search]").forEach(function (input) {
    const demo = input.closest(".demo");
    const cells = demo ? demo.querySelectorAll("[data-icon-name]") : [];
    const count = demo ? demo.querySelector("[data-icon-count]") : null;
    const onInput = function () {
      const query = input.value.trim().toLowerCase();
      let visible = 0;
      cells.forEach(function (cell) {
        const match = cell.getAttribute("data-icon-name").includes(query);
        cell.hidden = !match;
        if (match) visible += 1;
      });
      if (count) count.textContent = visible + " of 200 icons. Import one as its own component (HomeIcon) so the rest tree-shake away.";
    };
    input.addEventListener("input", onInput);
    window.addEventListener("pagehide", function () {
      input.removeEventListener("input", onInput);
    }, { once: true });
  });

  document.querySelectorAll("dialog.sb-dialog, dialog[data-sb-modal]").forEach(function (dialog) {
    dialog.querySelectorAll("[data-close-dialog]").forEach(function (button) {
      button.addEventListener("click", function () { dialog.close(); });
    });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  });
})();
