(function () {
const old = document.getElementById("vf-motor-starter-deck");
if (old) old.remove();

const style = document.createElement("style");
style.id = "vf-ms-style";
style.textContent = `
#vf-motor-starter-deck {
  position: relative;
  z-index: 50;
  width: 100%;
  max-width: 1380px;
  margin: 14px auto 24px;
  display: grid;
  grid-template-columns: 1fr 1fr 1.35fr;
  gap: 12px;
  font-family: 'Segoe UI', Arial, sans-serif;
  color: #0f172a;
}
@media (max-width: 1050px) { #vf-motor-starter-deck { grid-template-columns: 1fr; } }
.vf-unit-box {
  background: #cfd5dc;
  border: 5px solid #8b97a6;
  border-radius: 8px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 10px 22px rgba(0,0,0,0.45);
}
.vf-unit-hdr {
  background: linear-gradient(90deg, #165e9e, #257cc7, #165e9e);
  color: #fff;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 900;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 7px;
}
.vf-unit-panel {
  background: #1e6cb0;
  color: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 4px;
  padding: 9px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  flex: 1;
}
.vf-ms-screen {
  background: #071120;
  color: #7dd3fc;
  border: 1.5px solid #38bdf8;
  border-radius: 4px;
  padding: 7px 9px;
  font-family: monospace;
  font-size: 11px;
  line-height: 1.48;
}
.vf-ms-screen b { color: #38bdf8; }
.vf-ms-btns { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.vf-ms-btn {
  padding: 5px 10px;
  border-radius: 4px;
  border: 1px solid #cbd5e1;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  color: #fff;
  background: #0f172a;
}
.vf-ms-btn.go { background: #15803d; border-color: #4ade80; }
.vf-ms-btn.stp { background: #991b1b; border-color: #f87171; }
.vf-ms-btn.act { outline: 2px solid #facc15; }
.vf-ms-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 11px; font-weight: 700; }
.vf-ms-row input[type="number"], .vf-ms-row input[type="range"] { accent-color: #38bdf8; }
.vf-ms-row input[type="number"] {
  width: 72px; padding: 2px 5px; border-radius: 3px; border: 1px solid #38bdf8;
  background: #090d16; color: #38bdf8; font-family: monospace; text-align: center;
}
.vf-real-motor-wrap {
  background: #0f172a;
  border: 1.5px solid #94a3b8;
  border-radius: 6px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.vf-motor-visual-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.vf-motor-housing {
  position: relative; flex: 1; height: 76px;
  background: repeating-linear-gradient(90deg, #475569 0px, #64748b 4px, #334155 8px);
  border: 2px solid #cbd5e1; border-radius: 10px 40px 40px 10px;
  display: flex; align-items: center; justify-content: center;
}
.vf-tbox {
  background: #1e293b; border: 2px solid #f8fafc; border-radius: 4px;
  padding: 4px 8px; font-size: 9px; font-weight: 900; color: #facc15;
}
.vf-shaft {
  width: 32px; height: 15px;
  background: linear-gradient(180deg, #f1f5f9, #94a3b8, #475569);
  border: 1px solid #1e293b; border-radius: 0 4px 4px 0; margin-left: -2px;
}
.vf-rotor-disc {
  width: 52px; height: 52px; border-radius: 50%;
  background: conic-gradient(from 0deg, #38bdf8 0deg 90deg, #1e293b 90deg 180deg, #facc15 180deg 270deg, #334155 270deg 360deg);
  border: 3px solid #e2e8f0; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.vf-rotor-hub {
  width: 17px; height: 17px; border-radius: 50%;
  background: #0f172a; border: 2px solid #fff; font-size: 7px; font-weight: 900; color: #fff;
  display: flex; align-items: center; justify-content: center;
}
@keyframes vfSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.vf-rotor-disc.spinning { animation: vfSpin var(--spin-dur, 1.2s) linear infinite; }
.vf-ms-jacks {
  position: relative; z-index: 90;
  display: flex; flex-wrap: wrap; justify-content: center; gap: 8px;
  padding-top: 5px; border-top: 1px solid rgba(255,255,255,0.25);
}
.vf-ms-j { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 8px; font-weight: 900; }
.vf-ms-jack {
  width: 15px; height: 15px; border-radius: 50%; background: #090d16;
  border: 2.5px solid #e2e8f0; cursor: pointer;
}
.vf-ms-jack.r { border-color: #ef4444; }
.vf-ms-jack.y { border-color: #eab308; }
.vf-ms-jack.b { border-color: #3b82f6; }
.vf-ms-jack.g { border-color: #22c55e; }
.vf-ms-jack.vf-picked { outline: 2px solid #facc15; transform: scale(1.25); }
.vf-ms-jack.vf-linked { box-shadow: 0 0 8px #38bdf8; background: #1d4ed8; }
`;
document.head.appendChild(style);

const deck = document.createElement("section");
deck.id = "vf-motor-starter-deck";
deck.innerHTML = `
<div class="vf-unit-box" id="vf-box-dol">
  <div class="vf-unit-hdr"><span>DOL STARTER UNIT</span><span id="vf-dol-badge">OFF</span></div>
  <div class="vf-unit-panel">
    <div class="vf-ms-btns">
      <button type="button" class="vf-ms-btn go" id="vf-dol-start">DOL START (I)</button>
      <button type="button" class="vf-ms-btn stp" id="vf-dol-stop">STOP (O)</button>
      <button type="button" class="vf-ms-btn" id="vf-dol-ovl">OVL FAULT</button>
    </div>
    <div class="vf-ms-screen" id="vf-dol-scr">
      CONTACTOR KM1: <b>OPEN</b><br/>STARTING SURGE: <b>0.0x In</b><br/>OVERLOAD RELAY: <b>NORMAL</b>
    </div>
    <div class="vf-ms-jacks">
      <div class="vf-ms-j"><div class="vf-ms-jack r" data-id="dol_l1" data-msj="dol_l1"></div><span>L1</span></div>
      <div class="vf-ms-j"><div class="vf-ms-jack y" data-id="dol_l2" data-msj="dol_l2"></div><span>L2</span></div>
      <div class="vf-ms-j"><div class="vf-ms-jack b" data-id="dol_l3" data-msj="dol_l3"></div><span>L3</span></div>
      <div class="vf-ms-j"><div class="vf-ms-jack g" data-id="dol_pe" data-msj="dol_pe"></div><span>PE</span></div>
    </div>
  </div>
</div>

<div class="vf-unit-box" id="vf-box-sd">
  <div class="vf-unit-hdr"><span>STAR-DELTA (Y / Δ) STARTER</span><span id="vf-sd-badge">IDLE</span></div>
  <div class="vf-unit-panel">
    <div class="vf-ms-btns">
      <button type="button" class="vf-ms-btn go" id="vf-sd-start">Y-Δ START</button>
      <button type="button" class="vf-ms-btn stp" id="vf-sd-stop">STOP</button>
    </div>
    <div class="vf-ms-row">
      <span>Timer Delay (s):</span>
      <input type="number" id="vf-sd-delay-num" min="1" max="20" step="0.5" value="4" />
    </div>
    <div class="vf-ms-row">
      <span>Elapsed Time: <b id="vf-sd-el-lbl">0.0s</b></span>
      <input type="range" id="vf-sd-el" min="0" max="15" step="0.5" value="0" />
    </div>
    <div class="vf-ms-screen" id="vf-sd-scr">
      STAGE: <b>IDLE</b> | MAIN: <b>0</b><br/>STAR (Y): <b>0</b> | DELTA (Δ): <b>0</b><br/>PHASE VOLT RATIO: <b>100%</b>
    </div>
    <div class="vf-ms-jacks">
      <div class="vf-ms-j"><div class="vf-ms-jack r" data-id="sd_u1" data-msj="sd_u1"></div><span>U1</span></div>
      <div class="vf-ms-j"><div class="vf-ms-jack y" data-id="sd_v1" data-msj="sd_v1"></div><span>V1</span></div>
      <div class="vf-ms-j"><div class="vf-ms-jack b" data-id="sd_w1" data-msj="sd_w1"></div><span>W1</span></div>
      <div class="vf-ms-j"><div class="vf-ms-jack r" data-id="sd_u2" data-msj="sd_u2"></div><span>U2</span></div>
      <div class="vf-ms-j"><div class="vf-ms-jack y" data-id="sd_v2" data-msj="sd_v2"></div><span>V2</span></div>
      <div class="vf-ms-j"><div class="vf-ms-jack b" data-id="sd_w2" data-msj="sd_w2"></div><span>W2</span></div>
    </div>
  </div>
</div>

<div class="vf-unit-box" id="vf-box-motor">
  <div class="vf-unit-hdr"><span>3-PHASE SQUIRREL-CAGE INDUCTION MOTOR</span><span id="vf-im-badge">0 RPM</span></div>
  <div class="vf-unit-panel">
    <div class="vf-real-motor-wrap">
      <div class="vf-motor-visual-row">
        <div style="display:flex;align-items:center;flex:1">
          <div class="vf-motor-housing"><div class="vf-tbox">U1 • V1 • W1</div></div>
          <div class="vf-shaft"></div>
        </div>
        <div class="vf-rotor-disc" id="vf-rotor-disc" title="Rotor Shaft"><div class="vf-rotor-hub">3~</div></div>
      </div>
      <div class="vf-ms-row">
        <span>Line Voltage (V):</span>
        <input type="number" id="vf-im-volt" min="0" max="440" step="5" value="400" />
        <span>Poles:</span>
        <select id="vf-im-poles" style="background:#090d16;color:#38bdf8;border:1px solid #38bdf8;border-radius:3px;padding:2px 5px;font-size:10.5px">
          <option value="4" selected>4P (1500 RPM)</option>
          <option value="2">2P (3000 RPM)</option>
          <option value="6">6P (1000 RPM)</option>
        </select>
      </div>
    </div>
    <div class="vf-ms-screen" id="vf-im-scr">
      SPEED: <b>0 RPM</b> | SLIP: <b>0.00%</b><br/>CURRENT: <b>0.00 A</b> | TORQUE: <b>0.0 Nm</b><br/>MECH OUTPUT: <b>0.00 kW</b>
    </div>
    <div class="vf-ms-jacks">
      <div class="vf-ms-j"><div class="vf-ms-jack r" data-id="U1" data-msj="U1"></div><span>U1</span></div>
      <div class="vf-ms-j"><div class="vf-ms-jack y" data-id="V1" data-msj="V1"></div><span>V1</span></div>
      <div class="vf-ms-j"><div class="vf-ms-jack b" data-id="W1" data-msj="W1"></div><span>W1</span></div>
      <div class="vf-ms-j"><div class="vf-ms-jack r" data-id="W2" data-msj="W2"></div><span>W2</span></div>
      <div class="vf-ms-j"><div class="vf-ms-jack y" data-id="U2" data-msj="U2"></div><span>U2</span></div>
      <div class="vf-ms-j"><div class="vf-ms-jack b" data-id="V2" data-msj="V2"></div><span>V2</span></div>
    </div>
  </div>
</div>
`;

document.body.appendChild(deck);

let starterType = "sd", running = false, ovlFault = false, pickedJack = null, connections = [];
const dolStart = document.getElementById("vf-dol-start");
const dolStop = document.getElementById("vf-dol-stop");
const dolOvl = document.getElementById("vf-dol-ovl");
const sdStart = document.getElementById("vf-sd-start");
const sdStop = document.getElementById("vf-sd-stop");
const sdDelayNum = document.getElementById("vf-sd-delay-num");
const sdEl = document.getElementById("vf-sd-el");
const imVolt = document.getElementById("vf-im-volt");
const imPoles = document.getElementById("vf-im-poles");
const rotorDisc = document.getElementById("vf-rotor-disc");

function updateMotorSim() {
const vLine = Math.max(0, Math.min(440, parseFloat(imVolt.value) || 0));
const poles = parseInt(imPoles.value, 10) || 4;
const syncRpm = (120 * 50) / poles;
const delay = Math.max(0.5, parseFloat(sdDelayNum.value) || 4);
const elapsed = parseFloat(sdEl.value) || 0;
document.getElementById("vf-sd-el-lbl").textContent = `${elapsed.toFixed(1)}s`;

const active = running && !ovlFault && vLine > 20;
const inStar = active && starterType === "sd" && elapsed < delay;
const inDelta = active && (starterType === "dol" || elapsed >= delay);
const effFactor = !active ? 0 : (inStar ? 0.58 : 1.0);
const slip = !active ? 0 : (inStar ? 6.8 : 3.2);
const rpm = Math.round(syncRpm * (1 - slip / 100) * (vLine / 400));
const current = !active ? 0 : +(2.8 * (vLine / 400) * (inStar ? 0.58 : (starterType === "dol" && elapsed < 1.5 ? 2.4 : 1.0))).toFixed(2);
const mechKw = !active ? 0 : +(1.5 * Math.pow(vLine / 400, 2) * effFactor).toFixed(2);
const torqueNm = rpm > 5 ? +((mechKw * 1000) / ((2 * Math.PI * rpm) / 60)).toFixed(1) : 0;

rotorDisc.classList.toggle("spinning", active && rpm > 0);
if (active && rpm > 0) rotorDisc.style.setProperty("--spin-dur", Math.max(0.25, 1800 / rpm).toFixed(2) + "s");

document.getElementById("vf-dol-badge").textContent = running && starterType === "dol" && !ovlFault ? "RUN" : (ovlFault ? "OVL" : "OFF");
document.getElementById("vf-sd-badge").textContent = !active ? "IDLE" : (inStar ? "STAR (Y)" : "DELTA (Δ)");
document.getElementById("vf-im-badge").textContent = `${rpm} RPM`;

const linkText = connections.length ? connections.join(", ") : "NONE";
document.getElementById("vf-dol-scr").innerHTML =
  `CONTACTOR KM1: <b>${running && starterType === "dol" && !ovlFault ? "CLOSED" : "OPEN"}</b><br/>` +
  `STARTING SURGE: <b>${running && starterType === "dol" ? "6.0x In" : "0.0x In"}</b><br/>` +
  `LINKS (${connections.length}): <b>${linkText}</b>`;

document.getElementById("vf-sd-scr").innerHTML =
  `STAGE: <b>${!active ? "IDLE" : (inStar ? "STAR (Y)" : "DELTA (Δ)")}</b> | MAIN: <b>${active ? 1 : 0}</b><br/>` +
  `STAR (Y): <b>${inStar ? 1 : 0}</b> | DELTA (Δ): <b>${inDelta ? 1 : 0}</b><br/>` +
  `PHASE VOLT RATIO: <b>${inStar ? "57.7% (Vph/√3)" : "100% (Vline)"}</b>`;

document.getElementById("vf-im-scr").innerHTML =
  `SPEED: <b>${rpm} RPM</b> | SLIP: <b>${slip.toFixed(2)}%</b><br/>` +
  `CURRENT: <b>${current.toFixed(2)} A</b> | TORQUE: <b>${torqueNm.toFixed(1)} Nm</b><br/>` +
  `MECH OUTPUT: <b>${mechKw.toFixed(2)} kW</b>`;
}

// Allow clicking any board jack or motor/starter jack to link
document.addEventListener("click", (e) => {
const j = e.target.closest(".vf-ms-jack, .jack");
if (!j) return;
const label = j.dataset.msj || j.dataset.id || j.title || "JACK";
if (!pickedJack) {
  pickedJack = { el: j, label };
  j.classList.add("vf-picked");
} else if (pickedJack.el === j) {
  j.classList.remove("vf-picked");
  pickedJack = null;
} else {
  pickedJack.el.classList.remove("vf-picked");
  const pair = `${pickedJack.label}↔${label}`;
  const idx = connections.indexOf(pair);
  if (idx >= 0) {
    connections.splice(idx, 1);
    pickedJack.el.classList.remove("vf-linked");
    j.classList.remove("vf-linked");
  } else {
    connections.push(pair);
    pickedJack.el.classList.add("vf-linked");
    j.classList.add("vf-linked");
  }
  pickedJack = null;
  updateMotorSim();
}
});

dolStart.onclick = () => { starterType = "dol"; running = !ovlFault; updateMotorSim(); };
dolStop.onclick = () => { running = false; sdEl.value = 0; updateMotorSim(); };
dolOvl.onclick = () => { ovlFault = !ovlFault; if (ovlFault) running = false; dolOvl.classList.toggle("act", ovlFault); updateMotorSim(); };
sdStart.onclick = () => { starterType = "sd"; running = !ovlFault; updateMotorSim(); };
sdStop.onclick = () => { running = false; sdEl.value = 0; updateMotorSim(); };
[sdDelayNum, sdEl, imVolt, imPoles].forEach((el) => { el.oninput = updateMotorSim; el.onchange = updateMotorSim; });

updateMotorSim();
})();
