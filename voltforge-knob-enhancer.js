(function () {
function clamp(val, min, max) {
return Math.min(max, Math.max(min, val));
}

function enhanceKnobs() {
const knobs = Array.from(document.querySelectorAll("[class*="knob"], [id*="knob"], [data-knob], [role="slider"]"))
  .filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width >= 24 && r.height >= 24 && el.tagName !== "INPUT" && el.tagName !== "SELECT";
  });

knobs.forEach((knob, idx) => {
  if (knob.dataset.vfEnhanced === "1") return;
  knob.dataset.vfEnhanced = "1";

  const container = knob.closest(".variac-box, .dc-var-box, .sub-box, .panel-module") || knob.parentElement;
  const ctxText = (container ? container.innerText : "").toUpperCase();
  const isDC = ctxText.includes("DC");
  const maxVolt = isDC ? 240 : (ctxText.includes("415") ? 415 : 240);

  let dragging = false;
  let startY = 0;
  let startPct = Number(knob.dataset.value || knob.getAttribute("aria-valuenow") || 0);
  if (startPct > 100) startPct = clamp((startPct / maxVolt) * 100, 0, 100);

  const readoutEl = container ? container.querySelector("[class*="readout"], [id*="readout"]") : null;
  const pointerEl = knob.querySelector("[class*="pointer"]");

  const input = document.createElement("input");
  input.type = "number";
  input.min = "0";
  input.max = String(maxVolt);
  input.step = "1";
  input.placeholder = isDC ? "DC V" : "AC V";
  input.title = "Type exact voltage (0-" + maxVolt + "V)";
  input.style.cssText = "width:74px;margin-top:4px;padding:3px 6px;border-radius:4px;border:1px solid #38bdf8;background:#090d16;color:#38bdf8;font-family:monospace;font-size:11px;font-weight:700;text-align:center;";

  function applyPct(pct, syncInput) {
    const p = clamp(Number(pct) || 0, 0, 100);
    knob.dataset.value = String(Math.round(p));
    knob.setAttribute("aria-valuenow", String(Math.round(p)));
    const angle = -135 + (p / 100) * 270;
    knob.style.transform = "rotate(" + angle + "deg)";
    if (pointerEl) {
      pointerEl.style.transform = "rotate(" + angle + "deg)";
    }
    const vPh = ((p / 100) * 240).toFixed(0);
    const vLine = ((p / 100) * maxVolt).toFixed(0);
    if (readoutEl) {
      readoutEl.textContent = isDC ? (vLine + "V DC") : (vPh + "V / " + vLine + "V");
    }
    if (syncInput && document.activeElement !== input) {
      input.value = vLine;
    }
    knob.dispatchEvent(new Event("input", { bubbles: true }));
    knob.dispatchEvent(new Event("change", { bubbles: true }));
  }

  knob.addEventListener("pointerdown", (e) => {
    dragging = true;
    startY = e.clientY;
    startPct = Number(knob.dataset.value || 0);
    knob.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });

  knob.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const deltaPct = ((startY - e.clientY) / 110) * 100;
    applyPct(startPct + deltaPct, true);
  });

  knob.addEventListener("pointerup", () => {
    dragging = false;
  });

  knob.addEventListener("wheel", (e) => {
    e.preventDefault();
    const cur = Number(knob.dataset.value || 0);
    applyPct(cur + (e.deltaY < 0 ? 3 : -3), true);
  }, { passive: false });

  input.addEventListener("input", () => {
    const raw = parseFloat(input.value);
    if (Number.isNaN(raw)) return;
    const clampedV = clamp(raw, 0, maxVolt);
    applyPct((clampedV / maxVolt) * 100, false);
  });

  input.addEventListener("blur", () => {
    const raw = clamp(parseFloat(input.value) || 0, 0, maxVolt);
    input.value = String(Math.round(raw));
    applyPct((raw / maxVolt) * 100, false);
  });

  if (readoutEl && readoutEl.parentElement) {
    readoutEl.insertAdjacentElement("afterend", input);
  } else {
    knob.insertAdjacentElement("afterend", input);
  }
  applyPct(0, true);
});
}

if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", enhanceKnobs);
} else {
enhanceKnobs();
}
})();
