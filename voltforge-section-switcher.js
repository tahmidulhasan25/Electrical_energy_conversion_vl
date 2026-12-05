(function () {
  if (document.getElementById("vf-sec-bar")) return;

  const css = document.createElement("style");
  css.id = "vf-sec-style";
  css.textContent = `
    #vf-sec-bar {
      width: 100%;
      max-width: 1400px;
      margin: 12px auto 6px;
      background: #0b1322;
      border: 1.5px solid #334155;
      border-radius: 6px;
      padding: 8px 12px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-family: 'Segoe UI', Arial, sans-serif;
      color: #f8fafc;
    }
    .vf-sec-title {
      font-size: 12px;
      font-weight: 800;
      color: #7dd3fc;
    }
    .vf-sec-btns {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .vf-sec-btn {
      background: #1e293b;
      color: #f8fafc;
      border: 1px solid #475569;
      padding: 5px 11px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
    }
    .vf-sec-btn.active {
      background: #0284c7;
      border-color: #38bdf8;
      color: #fff;
    }
    .vf-sec-hidden {
      display: none !important;
    }
  `;
  document.head.appendChild(css);

  function findTransformerSection() {
    const candidates = Array.from(document.querySelectorAll("section, div, .panel, .module, .card"));
    for (const el of candidates) {
      if (el.id === "vf-sec-bar" || el.id === "vf-motor-starter-deck") continue;
      const txt = (el.innerText || "").toUpperCase();
      const hasDL = txt.includes("DL 30103") || txt.includes("DL 30100") || txt.includes("AUTOTRANSFORMER");
      const hasMotor = txt.includes("SQUIRREL-CAGE INDUCTION MOTOR");
      if (hasDL && !hasMotor && el.offsetHeight > 120 && el.offsetHeight < 900) {
        return el;
      }
    }
    return null;
  }

  function findVariacSection() {
    const candidates = Array.from(document.querySelectorAll("section, div, .panel, .module, .card"));
    for (const el of candidates) {
      if (el.id === "vf-sec-bar" || el.id === "vf-motor-starter-deck") continue;
      const txt = (el.innerText || "").toUpperCase();
      const hasMotor = txt.includes("SQUIRREL-CAGE INDUCTION MOTOR");
      if (!hasMotor && (txt.includes("VARIABLE 3-PH") || txt.includes("VARIAC")) && el.offsetHeight > 80 && el.offsetHeight < 700) {
        return el;
      }
    }
    return null;
  }

  const bar = document.createElement("div");
  bar.id = "vf-sec-bar";
  bar.innerHTML = `
    <span class="vf-sec-title" id="vf-sec-info">ACTIVE SECTION: MOTOR & STARTERS (TRANSFORMER HIDDEN)</span>
    <div class="vf-sec-btns">
      <button type="button" class="vf-sec-btn active" id="vf-btn-motor-only">⚙️ Motor & Starters Only</button>
      <button type="button" class="vf-sec-btn" id="vf-btn-xfmr-only">⚡ Transformer Only</button>
      <button type="button" class="vf-sec-btn" id="vf-btn-variac">🎛️ Toggle Variac / AC</button>
      <button type="button" class="vf-sec-btn" id="vf-btn-show-all">⊞ Show All</button>
    </div>
  `;

  const motorDeck = document.getElementById("vf-motor-starter-deck");
  if (motorDeck) {
    motorDeck.insertAdjacentElement("beforebegin", bar);
  } else {
    document.body.appendChild(bar);
  }

  const xfmrEl = findTransformerSection();
  const variacEl = findVariacSection();
  const motorEl = document.getElementById("vf-motor-starter-deck");
  const infoEl = document.getElementById("vf-sec-info");

  const btns = {
    motor: document.getElementById("vf-btn-motor-only"),
    xfmr: document.getElementById("vf-btn-xfmr-only"),
    variac: document.getElementById("vf-btn-variac"),
    all: document.getElementById("vf-btn-show-all")
  };

  function setActiveBtn(key) {
    Object.values(btns).forEach((b) => b.classList.remove("active"));
    if (btns[key]) btns[key].classList.add("active");
  }

  function applyMotorOnly() {
    if (motorEl) motorEl.classList.remove("vf-sec-hidden");
    if (xfmrEl) xfmrEl.classList.add("vf-sec-hidden");
    setActiveBtn("motor");
    infoEl.textContent = "ACTIVE SECTION: 3-PHASE MOTOR & STARTERS (TRANSFORMER HIDDEN)";
    if (typeof window.dispatchEvent === "function") {
      window.dispatchEvent(new Event("resize"));
    }
  }

  function applyTransformerOnly() {
    if (xfmrEl) xfmrEl.classList.remove("vf-sec-hidden");
    if (motorEl) motorEl.classList.add("vf-sec-hidden");
    setActiveBtn("xfmr");
    infoEl.textContent = "ACTIVE SECTION: TRANSFORMER (DL 30103 / DL 30100)";
    if (typeof window.dispatchEvent === "function") {
      window.dispatchEvent(new Event("resize"));
    }
  }

  function toggleVariac() {
    if (!variacEl) {
      infoEl.textContent = "VARIAC PANEL IS ALREADY IN MAIN SUPPLY DECK ABOVE";
      return;
    }
    variacEl.classList.toggle("vf-sec-hidden");
    const isVisible = !variacEl.classList.contains("vf-sec-hidden");
    infoEl.textContent = isVisible
      ? "VARIAC / AC SUPPLY VISIBLE (READY FOR MOTOR START)"
      : "VARIAC / AC SUPPLY HIDDEN";
    window.dispatchEvent(new Event("resize"));
  }

  function applyShowAll() {
    if (xfmrEl) xfmrEl.classList.remove("vf-sec-hidden");
    if (motorEl) motorEl.classList.remove("vf-sec-hidden");
    if (variacEl) variacEl.classList.remove("vf-sec-hidden");
    setActiveBtn("all");
    infoEl.textContent = "ACTIVE SECTION: ALL PANELS VISIBLE";
    window.dispatchEvent(new Event("resize"));
  }

  btns.motor.onclick = applyMotorOnly;
  btns.xfmr.onclick = applyTransformerOnly;
  btns.variac.onclick = toggleVariac;
  btns.all.onclick = applyShowAll;

  // Default: Motor active without Transformer clutter
  applyMotorOnly();
})();
