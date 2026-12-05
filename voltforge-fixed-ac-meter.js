(function () {
if (window.__vfLineToLineMeterInstalled) return;
window.__vfLineToLineMeterInstalled = true;

const V_LN = 230.0;
const V_LL = 400.0;

let lastPicked = null;
let lastPair = null;

function isMainPowerOff() {
const txt = (document.body.innerText || "").toUpperCase();
return txt.includes("MAIN POWER: OFF") && !txt.includes("MAIN POWER: ENERGIZED");
}

function getJackToken(el) {
if (!el) return "";
const raw = [
  el.dataset.id,
  el.dataset.msj,
  el.dataset.jack,
  el.dataset.terminal,
  el.title,
  el.getAttribute("aria-label"),
  el.textContent,
  el.parentElement ? el.parentElement.textContent : ""
]
  .filter(Boolean)
  .join(" ")
  .toUpperCase();

if (/\bL1\b|AC_FIX_L1|PHASE[\s_-]*1/.test(raw)) return "L1";
if (/\bL2\b|AC_FIX_L2|PHASE[\s_-]*2/.test(raw)) return "L2";
if (/\bL3\b|AC_FIX_L3|PHASE[\s_-]*3/.test(raw)) return "L3";
if (/\bN\b|AC_FIX_N|NEUTRAL/.test(raw)) return "N";
return (el.dataset.id || el.dataset.msj || el.id || "").trim().toUpperCase();
}

function isLinePhase(tok) {
return tok === "L1" || tok === "L2" || tok === "L3";
}

function findAcVoltmeterDisplay() {
const nodes = Array.from(document.querySelectorAll("*"));
for (const el of nodes) {
  if (el.children.length > 0) continue;
  const t = (el.textContent || "").trim();
  const box = el.closest("section, div, .panel, .module, .card");
  const boxText = (box ? box.innerText : "").toUpperCase();
  if (boxText.includes("AC VOLTMETER") && /^\d+(\.\d+)?(\s*VAC)?$/i.test(t)) {
    return el;
  }
}
return null;
}

function computeExpectedVoltage() {
if (isMainPowerOff() || !lastPair) return null;
const { a, b } = lastPair;
if (!a || !b || a === b) return null;
if (isLinePhase(a) && isLinePhase(b)) {
  return `${V_LL.toFixed(1)} VAC`;
}
if ((isLinePhase(a) && b === "N") || (isLinePhase(b) && a === "N")) {
  return `${V_LN.toFixed(1)} VAC`;
}
return null;
}

function applyReading() {
const disp = findAcVoltmeterDisplay();
if (!disp) return;

if (isMainPowerOff()) {
  disp.textContent = "000.0";
  return;
}

const expected = computeExpectedVoltage();
if (expected) {
  disp.textContent = expected;
}
}

document.addEventListener("click", (e) => {
const btn = e.target.closest("button");
if (btn && /clear\s*wires/i.test(btn.innerText || "")) {
  lastPicked = null;
  lastPair = null;
  setTimeout(applyReading, 50);
  return;
}

const jack = e.target.closest(".jack, .vf-ms-jack, [data-id]");
if (!jack) return;

const tok = getJackToken(jack);
if (!tok) return;

if (!lastPicked) {
  lastPicked = tok;
} else if (lastPicked === tok) {
  lastPicked = null;
} else {
  lastPair = { a: lastPicked, b: tok };
  lastPicked = null;
  setTimeout(applyReading, 60);
}
}, true);

setInterval(applyReading, 250);
})();
