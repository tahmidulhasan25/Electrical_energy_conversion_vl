const SYSTEM_FREQ_HZ = 50.0;
const OMEGA = 2 * Math.PI * SYSTEM_FREQ_HZ;

const state = {
  lang: 'en',
  keyOn: true,
  mainMcbOn: false,
  contactorOn: false,
  estopActive: false,
  auxMcbTpOn: false,
  dolRunning: false,
  syncSwitchOn: false,
  scopeFrozen: false,
  dmmMode: 'ACV',
  dmmHold: false,
  dmmHeldText: null,
  dmmRelOffset: 0,
  dmmPendingProbe: null,
  dmmLeads: { red: null, blk: null },
  acVarPct: 0,
  dcVarPct: 0,
  voltSelectorMode: 'OFF',
  camPos: [0, 0, 0],
  selectedWireColor: '#ef4444',
  pendingJack: null,
  wires: [],
  loads: {
    R: [false, false, false, false, false, false],
    C: [false, false, false, false, false, false],
    L: [false, false, false, false, false, false]
  },
  scopeScale: {
    voltPerDiv: 100,
    timeMsPerDiv: 10
  },
  readings: {
    acV: 0,
    acI: 0,
    dcV: 0,
    dcI: 0,
    watt1P: 0,
    w3P: 0,
    w3Q: 0,
    w3S: 0,
    activeP: 0,
    reactiveQ: 0,
    apparentS: 0,
    pf: 1.0,
    phaseDeg: 0,
    freqHz: SYSTEM_FREQ_HZ,
    rpm: 0,
    voltRegPct: 0,
    efficiencyPct: 0,
    isThreePhase: false,
    isDC: false,
    modeLabel: 'READY / UNCONNECTED'
  }
};

const i18n = {
  en: {
    title: 'Electrical Energy Conversion Lab Simulator',
    presetLbl: 'Experiment Preset:',
    wireLbl: 'Wire:',
    clearBtn: 'Clear Wires',
    scopeBtn: 'Oscilloscope & Phasor',
    readyMsg: 'Click any banana jack terminal to connect patch cords manually, or select an Experiment Preset.',
    selectSecond: 'Selected terminal: {0}. Click destination terminal to complete wire.'
  },
  bn: {
    title: 'ইলেকট্রিক্যাল এনার্জি কনভার্সন ল্যাব সিমুলেটর (SB-705)',
    presetLbl: 'এক্সপেরিমেন্ট প্রিসেট:',
    wireLbl: 'তারের রঙ:',
    clearBtn: 'সব তার মুছুন',
    scopeBtn: 'অসিলোস্কোপ ও ফেজর',
    readyMsg: 'যেকোনো টার্মিনালে ক্লিক করে ম্যানুয়ালি তার সংযোগ দিন অথবা ড্রপডাউন মেনু থেকে প্রিসেট নির্বাচন করুন।',
    selectSecond: 'নির্বাচিত টার্মিনাল: {0}। সংযোগ সম্পন্ন করতে দ্বিতীয় টার্মিনালে ক্লিক করুন।'
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initControls();
  initKnobs();
  initWiring();
  initScopeScaleControls();
  renderWires();
  updateSimulation();
  startScopeLoop();
  initDraggableScope();
  initEqCircuitPanel();
  initMultimeterPanel();
  bindUt890Probes();
  initSideExperimentsDrawer();
});

function initScopeScaleControls() {
  const vSel = document.getElementById('sc-vdiv');
  const tSel = document.getElementById('sc-tdiv');
  vSel?.addEventListener('change', (e) => {
    state.scopeScale.voltPerDiv = Number(e.target.value) || 100;
  });
  tSel?.addEventListener('change', (e) => {
    state.scopeScale.timeMsPerDiv = Number(e.target.value) || 10;
  });
}

function initControls() {
  const keySw = document.getElementById('key-switch');
  if (keySw) {
    keySw.classList.add('active');
    keySw.addEventListener('click', () => {
      state.keyOn = !state.keyOn;
      keySw.classList.toggle('active', state.keyOn);
      if (!state.keyOn) {
        state.contactorOn = false;
        state.dolRunning = false;
      }
      updateSimulation();
    });
  }

  const mainMcb = document.getElementById('main-mcb');
  if (mainMcb) {
    mainMcb.addEventListener('click', () => {
      state.mainMcbOn = !state.mainMcbOn;
      mainMcb.classList.toggle('on', state.mainMcbOn);
      if (!state.mainMcbOn) {
        state.contactorOn = false;
        state.dolRunning = false;
      }
      updateSimulation();
    });
  }

  document.getElementById('btn-pu-on')?.addEventListener('click', () => {
    if (state.keyOn && state.mainMcbOn && !state.estopActive) {
      state.contactorOn = true;
      updateSimulation();
    } else {
      setStatus('Ensure Key Switch is ON, Main MCB is ON, and Emergency STOP is released!', true);
    }
  });

  document.getElementById('btn-pu-off')?.addEventListener('click', () => {
    state.contactorOn = false;
    state.dolRunning = false;
    updateSimulation();
  });

  const estop = document.getElementById('btn-estop');
  estop?.addEventListener('click', () => {
    state.estopActive = !state.estopActive;
    estop.classList.toggle('engaged', state.estopActive);
    if (state.estopActive) {
      state.contactorOn = false;
      state.dolRunning = false;
    }
    updateSimulation();
  });

  const auxMcb = document.getElementById('aux-mcb-tp');
  auxMcb?.addEventListener('click', () => {
    state.auxMcbTpOn = !state.auxMcbTpOn;
    auxMcb.classList.toggle('on', state.auxMcbTpOn);
    updateSimulation();
  });

  document.getElementById('btn-dol-start')?.addEventListener('click', () => {
    if (isPowerLive()) {
      state.dolRunning = true;
      updateSimulation();
    }
  });

  document.getElementById('btn-dol-stop')?.addEventListener('click', () => {
    state.dolRunning = false;
    updateSimulation();
  });

  const syncSw = document.getElementById('sync-sw');
  syncSw?.addEventListener('click', () => {
    state.syncSwitchOn = !state.syncSwitchOn;
    syncSw.classList.toggle('on', state.syncSwitchOn);
    updateSimulation();
  });

  [1, 2, 3].forEach((num, idx) => {
    const el = document.getElementById(`cam-sw-${num}`);
    el?.addEventListener('click', () => {
      state.camPos[idx] = (state.camPos[idx] + 1) % 3;
      el.style.transform = `rotate(${state.camPos[idx] * 45}deg)`;
      updateSimulation();
    });
  });

  const vsModes = ['OFF', 'RY', 'YB', 'BR', 'RN', 'YN', 'BN'];
  const vsKnob = document.getElementById('volt-selector-knob');
  vsKnob?.addEventListener('click', () => {
    const nextIdx = (vsModes.indexOf(state.voltSelectorMode) + 1) % vsModes.length;
    state.voltSelectorMode = vsModes[nextIdx];
    vsKnob.style.transform = `rotate(${nextIdx * 40 - 120}deg)`;
    const tag = document.getElementById('vs-mode-tag');
    if (tag) tag.textContent = state.voltSelectorMode;
    updateSimulation();
  });

  document.querySelectorAll('.load-sw').forEach((sw) => {
    sw.addEventListener('click', () => {
      const type = sw.dataset.type;
      const step = parseInt(sw.dataset.step, 10) - 1;
      if (!type || Number.isNaN(step)) return;
      state.loads[type][step] = !state.loads[type][step];
      sw.classList.toggle('on', state.loads[type][step]);
      updateSimulation();
    });
  });

  document.querySelectorAll('.color-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      document.querySelectorAll('.color-dot').forEach((d) => d.classList.remove('active'));
      dot.classList.add('active');
      state.selectedWireColor = dot.dataset.color || '#ef4444';
    });
  });

  document.getElementById('btn-clear-wires')?.addEventListener('click', () => {
    state.wires = [];
    state.pendingJack = null;
    const sel = document.getElementById('preset-select');
    if (sel) sel.value = 'none';
    document.querySelectorAll('.jack').forEach((j) => j.classList.remove('selected'));
    renderWires();
    updateSimulation();
  });

  document.getElementById('btn-scope')?.addEventListener('click', () => {
    document.getElementById('scope-modal')?.classList.toggle('hidden');
  });

  document.getElementById('btn-close-scope')?.addEventListener('click', () => {
    document.getElementById('scope-modal')?.classList.add('hidden');
  });

  document.getElementById('btn-lang')?.addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'bn' : 'en';
    applyLanguage();
  });

  document.getElementById('preset-select')?.addEventListener('change', (e) => {
    loadPreset(e.target.value);
  });

  window.addEventListener('resize', renderWires);
}

function applyLanguage() {
  const t = i18n[state.lang] || i18n.en;
  const setTxt = (id, v) => {
    const el = document.getElementById(id);
    if (el) el.textContent = v;
  };
  setTxt('ui-title', t.title);
  setTxt('ui-preset-lbl', t.presetLbl);
  setTxt('ui-wire-lbl', t.wireLbl);
  setTxt('btn-clear-wires', t.clearBtn);
  setTxt('btn-scope', t.scopeBtn);
  setStatus(t.readyMsg);
}

function setStatus(msg, isWarn = false) {
  const el = document.getElementById('status-text');
  if (!el) return;
  el.textContent = msg;
  el.style.color = isWarn ? '#fca5a5' : '#cbd5e1';
}

function initKnobs() {
  setupRotaryKnob('knob-ac-var', (pct) => {
    state.acVarPct = pct;
    const vLn = Math.round((pct / 100) * 240);
    const vLl = Math.round((pct / 100) * 415);
    const ro = document.getElementById('readout-ac-var');
    if (ro) ro.textContent = `${vLn}V / ${vLl}V`;
    updateSimulation();
  });

  setupRotaryKnob('knob-dc-var', (pct) => {
    state.dcVarPct = pct;
    const vDc = Math.round((pct / 100) * 240);
    const ro = document.getElementById('readout-dc-var');
    if (ro) ro.textContent = `${vDc}V DC`;
    updateSimulation();
  });
}

function setupRotaryKnob(id, onChange) {
  const knob = document.getElementById(id);
  if (!knob) return;
  const pointer = knob.querySelector('.knob-pointer');
  let dragging = false;
  let startY = 0;
  let currentPct = 0;

  const setPct = (p) => {
    currentPct = Math.max(0, Math.min(100, Number(p) || 0));
    knob.dataset.value = currentPct;
    if (pointer) pointer.style.transform = `rotate(${-135 + (currentPct / 100) * 270}deg)`;
    onChange(currentPct);
  };

  knob.addEventListener('mousedown', (e) => {
    dragging = true;
    startY = e.clientY;
    e.preventDefault();
  });

  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const delta = (startY - e.clientY) * 0.6;
    startY = e.clientY;
    setPct(currentPct + delta);
  });

  window.addEventListener('mouseup', () => {
    dragging = false;
  });

  knob.addEventListener('wheel', (e) => {
    e.preventDefault();
    setPct(currentPct + (e.deltaY < 0 ? 4 : -4));
  });

  knob.setKnobPct = setPct;
}

function initWiring() {
  document.querySelectorAll('.jack').forEach((jack) => {
    jack.addEventListener('click', () => {
      const id = jack.dataset.id;
      const label = jack.dataset.label || id;
      if (!id) return;
      if (!state.pendingJack) {
        state.pendingJack = id;
        jack.classList.add('selected');
        setStatus((i18n[state.lang] || i18n.en).selectSecond.replace('{0}', label));
      } else if (state.pendingJack === id) {
        state.pendingJack = null;
        jack.classList.remove('selected');
        setStatus((i18n[state.lang] || i18n.en).readyMsg);
      } else {
        state.wires.push({ from: state.pendingJack, to: id, color: state.selectedWireColor });
        document.querySelectorAll('.jack').forEach((j) => j.classList.remove('selected'));
        state.pendingJack = null;
        setStatus((i18n[state.lang] || i18n.en).readyMsg);
        renderWires();
        updateSimulation();
      }
    });
  });
}

function renderWires() {
  const svg = document.getElementById('wire-layer');
  const wrapper = document.getElementById('bench-wrapper');
  if (!svg || !wrapper) return;
  const wrapRect = wrapper.getBoundingClientRect();
  svg.innerHTML = '';

  state.wires.forEach((wire, idx) => {
    const el1 = document.querySelector(`.jack[data-id="${wire.from}"]`);
    const el2 = document.querySelector(`.jack[data-id="${wire.to}"]`);
    if (!el1 || !el2) return;

    const r1 = el1.getBoundingClientRect();
    const r2 = el2.getBoundingClientRect();
    const x1 = r1.left - wrapRect.left + r1.width / 2;
    const y1 = r1.top - wrapRect.top + r1.height / 2;
    const x2 = r2.left - wrapRect.left + r2.width / 2;
    const y2 = r2.top - wrapRect.top + r2.height / 2;

    const dist = Math.hypot(x2 - x1, y2 - y1);
    const sag = Math.min(115, 24 + dist * 0.21);
    const cx1 = x1 + (x2 - x1) * 0.25;
    const cy1 = Math.max(y1, y2) + sag;
    const cx2 = x1 + (x2 - x1) * 0.75;
    const cy2 = Math.max(y1, y2) + sag;

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`);
    path.setAttribute('stroke', wire.color);
    path.setAttribute('class', 'wire-path');
    path.innerHTML = `<title>Click to remove wire (${wire.from} ↔ ${wire.to})</title>`;
    path.addEventListener('click', () => {
      state.wires.splice(idx, 1);
      renderWires();
      updateSimulation();
    });

    const c1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c1.setAttribute('cx', x1); c1.setAttribute('cy', y1); c1.setAttribute('r', 5);
    c1.setAttribute('fill', wire.color); c1.setAttribute('stroke', '#fff'); c1.setAttribute('stroke-width', '1.5');

    const c2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c2.setAttribute('cx', x2); c2.setAttribute('cy', y2); c2.setAttribute('r', 5);
    c2.setAttribute('fill', wire.color); c2.setAttribute('stroke', '#fff'); c2.setAttribute('stroke-width', '1.5');

    svg.appendChild(path); svg.appendChild(c1); svg.appendChild(c2);
  });
}

function buildAdjacencyGraph() {
  const adj = {};
  const addEdge = (a, b) => {
    if (!adj[a]) adj[a] = new Set();
    if (!adj[b]) adj[b] = new Set();
    adj[a].add(b);
    adj[b].add(a);
  };
  state.wires.forEach((w) => addEdge(w.from, w.to));
  ['f1', 'f2', 'f3', 'f4'].forEach((f) => addEdge(`${f}_in`, `${f}_out`));
  addEdge('aca_hi', 'aca_lo');
  addEdge('dca_hi', 'dca_lo');
  addEdge('w1_i_in', 'w1_i_out');
  addEdge('w3_ia1', 'w3_ia2');
  addEdge('w3_ib1', 'w3_ib2');
  addEdge('w3_ic1', 'w3_ic2');
  if (state.auxMcbTpOn) {
    addEdge('mcbtp_in1', 'mcbtp_out1');
    addEdge('mcbtp_in2', 'mcbtp_out2');
    addEdge('mcbtp_in3', 'mcbtp_out3');
  }
  if (state.dolRunning) {
    addEdge('dol_in1', 'dol_out1');
    addEdge('dol_in2', 'dol_out2');
    addEdge('dol_in3', 'dol_out3');
  }
  return adj;
}

function areConnected(adj, start, target) {
  if (!adj[start] || !adj[target]) return false;
  if (start === target) return true;
  const visited = new Set([start]);
  const queue = [start];
  while (queue.length > 0) {
    const curr = queue.shift();
    if (curr === target) return true;
    for (const nxt of adj[curr]) {
      if (!visited.has(nxt)) {
        visited.add(nxt);
        queue.push(nxt);
      }
    }
  }
  return false;
}

function isPowerLive() {
  return state.keyOn && state.mainMcbOn && state.contactorOn && !state.estopActive;
}

function calculateLoadAdmittance() {
  const rVals = [1200, 1200, 1200, 1600, 1600, 1600];
  const cVals = [2.5e-6, 2.5e-6, 2.5e-6, 2.0e-6, 2.0e-6, 2.5e-6];
  const lVals = [4.0, 4.0, 4.0, 5.0, 5.0, 5.0];
  let G = 0, Bc = 0, Bl = 0;
  state.loads.R.forEach((on, i) => { if (on) G += 1 / rVals[i]; });
  state.loads.C.forEach((on, i) => { if (on) Bc += OMEGA * cVals[i]; });
  state.loads.L.forEach((on, i) => { if (on) Bl += 1 / (OMEGA * lVals[i]); });
  return { G, Bc, Bl };
}

function computeSimulationEngine() {
  const live = isPowerLive();
  const adj = buildAdjacencyGraph();
  const { G, Bc, Bl } = calculateLoadAdmittance();

  const vVarLN = (state.acVarPct / 100) * 240;
  const vVarLL = (state.acVarPct / 100) * 415;
  const vFixLN = 240;

  let acV = 0, acI = 0, dcV = 0, dcI = 0;
  let activeP = 0, reactiveQ = 0, apparentS = 0;
  let pf = 1.0, phaseDeg = 0, rpm = 0, voltRegPct = 0, efficiencyPct = 0;
  let isThreePhase = false, isDC = false;
  let modeLabel = live ? 'UNCONNECTED / OPEN CIRCUIT' : 'MAIN POWER OFF';

  if (!live) {
    return {
      acV, acI, dcV, dcI,
      watt1P: 0, w3P: 0, w3Q: 0, w3S: 0,
      activeP, reactiveQ, apparentS,
      pf, phaseDeg, freqHz: SYSTEM_FREQ_HZ,
      rpm, voltRegPct, efficiencyPct,
      isThreePhase, isDC, modeLabel
    };
  }

  const checkAcPair = (hi, lo, voltage) => {
    if ((areConnected(adj, 'acv_hi', hi) && areConnected(adj, 'acv_lo', lo)) ||
        (areConnected(adj, 'acv_hi', lo) && areConnected(adj, 'acv_lo', hi))) {
      acV = Math.max(acV, voltage);
    }
  };

  checkAcPair('ac_var_l1', 'ac_var_n', vVarLN);
  checkAcPair('ac_var_l2', 'ac_var_n', vVarLN);
  checkAcPair('ac_var_l3', 'ac_var_n', vVarLN);
  checkAcPair('ac_var_l1', 'ac_var_l2', vVarLL);
  checkAcPair('ac_fix_l1', 'ac_fix_n', vFixLN);
  checkAcPair('ac_fix_l1', 'ac_fix_l2', 415);

  const lvExcited =
    (areConnected(adj, 'dl1_2_1', 'ac_var_l1') && areConnected(adj, 'dl1_2_2', 'ac_var_n')) ||
    (areConnected(adj, 'dl1_2_1', 'ac_fix_l1') && areConnected(adj, 'dl1_2_2', 'ac_fix_n'));
  const hvExcited220 =
    (areConnected(adj, 'dl1_1_3', 'ac_var_l1') && areConnected(adj, 'dl1_1_2', 'ac_var_n')) ||
    (areConnected(adj, 'dl1_1_3', 'ac_fix_l1') && areConnected(adj, 'dl1_1_2', 'ac_fix_n'));
  const hvShorted = areConnected(adj, 'dl1_1_3', 'dl1_1_2') && !hvExcited220;
  const lvShorted = areConnected(adj, 'dl1_2_1', 'dl1_2_2') && !lvExcited;

  if (lvExcited && !lvShorted) {
    const vInLV = areConnected(adj, 'dl1_2_1', 'ac_var_l1') ? vVarLN : 240;
    if (hvShorted) {
      modeLabel = 'DL 30103: SHORT-CIRCUIT TEST (LV EXCITED)';
      const Req_lv = 1.05, Zeq_lv = 2.0;
      const Xeq_lv = Math.sqrt(Math.max(0, Zeq_lv * Zeq_lv - Req_lv * Req_lv));
      acV = vInLV;
      acI = vInLV / Zeq_lv;
      apparentS = acV * acI;
      activeP = acI * acI * Req_lv;
      reactiveQ = acI * acI * Xeq_lv;
      pf = apparentS > 0 ? Math.min(1, activeP / apparentS) : 1;
      phaseDeg = -(Math.acos(pf) * 180) / Math.PI;
    } else {
      modeLabel = 'DL 30103: OPEN-CIRCUIT TEST (NO LOAD)';
      const Rc_lv = 850, Xm_lv = 338;
      const gCore = 1 / Rc_lv, bMag = 1 / Xm_lv;
      acV = vInLV;
      acI = vInLV * Math.hypot(gCore, bMag);
      apparentS = acV * acI;
      activeP = vInLV * vInLV * gCore;
      reactiveQ = vInLV * vInLV * bMag;
      pf = apparentS > 0 ? Math.min(1, activeP / apparentS) : 0.35;
      phaseDeg = -(Math.acos(pf) * 180) / Math.PI;
      checkAcPair('dl1_1_3', 'dl1_1_2', vInLV * 2.0);
    }
  } else if (hvExcited220) {
    const vInHV = areConnected(adj, 'dl1_1_3', 'ac_var_l1') ? vVarLN : 240;
    if (lvShorted) {
      modeLabel = 'DL 30103: SHORT-CIRCUIT TEST (HV EXCITED)';
      const Req_hv = 4.2, Zeq_hv = 12.0 / 1.4;
      const Xeq_hv = Math.sqrt(Math.max(0, Zeq_hv * Zeq_hv - Req_hv * Req_hv));
      acV = vInHV;
      acI = vInHV / Zeq_hv;
      apparentS = acV * acI;
      activeP = acI * acI * Req_hv;
      reactiveQ = acI * acI * Xeq_hv;
      pf = apparentS > 0 ? Math.min(1, activeP / apparentS) : 1;
      phaseDeg = -(Math.acos(pf) * 180) / Math.PI;
    } else if ((areConnected(adj, 'dl1_2_1', 'res_in') || areConnected(adj, 'dl1_2_1', 'ind_in') || areConnected(adj, 'dl1_2_1', 'cap_in')) && (G > 0 || Bc > 0 || Bl > 0)) {
      modeLabel = 'DL 30103: LOAD / VOLTAGE REGULATION TEST';
      const vNoLoadSec = vInHV * 0.5;
      const Bnet = Bc - Bl;
      const Ymag = Math.hypot(G, Bnet);
      const iLoad = vNoLoadSec * Ymag;
      const cosPhi = Ymag > 0 ? G / Ymag : 1.0;
      const sinPhi = Ymag > 0 ? -Bnet / Ymag : 0;
      const vSecActual = Math.max(0, vNoLoadSec - iLoad * (1.05 * cosPhi + 1.65 * sinPhi));
      acV = vSecActual;
      acI = iLoad;
      apparentS = acV * acI;
      activeP = vSecActual * iLoad * cosPhi;
      reactiveQ = vSecActual * iLoad * (-sinPhi);
      pf = Math.min(1, Math.max(-1, cosPhi));
      phaseDeg = (Math.atan2(Bnet, G) * 180) / Math.PI;
      voltRegPct = vSecActual > 0 ? ((vNoLoadSec - vSecActual) / vSecActual) * 100 : 0;
      const cuLoss = acI * acI * 1.05;
      const coreLoss = (vInHV * vInHV) / 3400;
      efficiencyPct = (activeP + cuLoss + coreLoss) > 0 ? (activeP / (activeP + cuLoss + coreLoss)) * 100 : 0;
    } else {
      modeLabel = 'DL 30103: NO-LOAD / AUTOTRANSFORMER';
      checkAcPair('dl1_2_1', 'dl1_2_2', vInHV * 0.5);
      checkAcPair('dl1_1_1', 'dl1_1_2', vInHV * (380 / 220));
      acV = vInHV;
      acI = vInHV * Math.hypot(1 / 3400, 1 / 1350);
      apparentS = acV * acI;
      activeP = (vInHV * vInHV) / 3400;
      reactiveQ = (vInHV * vInHV) / 1350;
      pf = apparentS > 0 ? Math.min(1, activeP / apparentS) : 0.35;
      phaseDeg = -(Math.acos(pf) * 180) / Math.PI;
    }
  }

  const u1Powered = areConnected(adj, 'dl3_1u1', 'ac_var_l1') || areConnected(adj, 'dl3_1u1', 'ac_fix_l1');
  const v1Powered = areConnected(adj, 'dl3_1v1', 'ac_var_l2') || areConnected(adj, 'dl3_1v1', 'ac_fix_l2');
  const w1Powered = areConnected(adj, 'dl3_1w1', 'ac_var_l3') || areConnected(adj, 'dl3_1w1', 'ac_fix_l3');

  if (u1Powered && v1Powered) {
    isThreePhase = true;
    const isVar3Ph = areConnected(adj, 'dl3_1u1', 'ac_var_l1');
    const vLineIn = isVar3Ph ? vVarLL : 415;
    const vPhaseIn = isVar3Ph ? vVarLN : 240;

    if (w1Powered) {
      modeLabel = 'DL 30100: 3-PHASE STAR-STAR (Y-Y)';
      const vSecPhase = vPhaseIn * (288 / 278);
      const vSecLine = vSecPhase * Math.sqrt(3);
      checkAcPair('dl3_2u1', 'dl3_2u2', vSecPhase);
      checkAcPair('dl3_2u1', 'dl3_2v1', vSecLine);
      if (acV === 0) acV = vSecLine;
      acI = (vSecLine / 415) * 0.32;
      apparentS = Math.sqrt(3) * acV * acI;
      pf = 0.35;
      activeP = apparentS * pf;
      reactiveQ = apparentS * Math.sin(Math.acos(pf));
      phaseDeg = -(Math.acos(pf) * 180) / Math.PI;
    } else {
      modeLabel = 'DL 30100: 3-PHASE OPEN-DELTA (V-V)';
      const vSecLine = vLineIn * (288 / 278);
      checkAcPair('dl3_2u1', 'dl3_2v2', vSecLine);
      if (acV === 0) acV = vSecLine;
      acI = (vSecLine / 415) * 0.43;
      apparentS = Math.sqrt(3) * acV * acI;
      pf = 0.866;
      activeP = apparentS * pf;
      reactiveQ = apparentS * Math.sin(Math.acos(pf));
      phaseDeg = -(Math.acos(pf) * 180) / Math.PI;
    }
  }

  if ((areConnected(adj, 'res_in', 'ac_var_l1') || areConnected(adj, 'ind_in', 'ac_var_l1') || areConnected(adj, 'cap_in', 'ac_var_l1')) && !hvExcited220) {
    modeLabel = 'AC VARIABLE SUPPLY + R/L/C LOAD BANK';
    const Bnet = Bc - Bl;
    const Ymag = Math.hypot(G, Bnet);
    acV = vVarLN;
    acI = vVarLN * Ymag;
    apparentS = acV * acI;
    activeP = vVarLN * vVarLN * G;
    reactiveQ = vVarLN * vVarLN * Bnet;
    pf = apparentS > 0 ? Math.min(1, Math.max(-1, activeP / apparentS)) : 1.0;
    phaseDeg = (Math.atan2(Bnet, G) * 180) / Math.PI;
  }

  if (state.dcVarPct > 0 && (areConnected(adj, 'res_in', 'dc_var_p') || areConnected(adj, 'dcv_hi', 'dc_var_p'))) {
    modeLabel = 'DC VARIABLE SUPPLY + RESISTIVE LOAD BANK';
    isDC = true;
    dcV = (state.dcVarPct / 100) * 240;
    dcI = dcV * G;
    activeP = dcV * dcI;
    reactiveQ = 0;
    apparentS = activeP;
    pf = 1.0;
    phaseDeg = 0;
  }

  const w3P = isThreePhase ? activeP : 0;
  const w3Q = isThreePhase ? reactiveQ : 0;
  const w3S = isThreePhase ? apparentS : 0;
  const watt1P = isThreePhase ? 0 : activeP;

  return {
    acV, acI, dcV, dcI,
    watt1P, w3P, w3Q, w3S,
    activeP, reactiveQ, apparentS,
    pf, phaseDeg, freqHz: SYSTEM_FREQ_HZ,
    rpm, voltRegPct, efficiencyPct,
    isThreePhase, isDC, modeLabel
  };
}

function updateSimulation() {
  const live = isPowerLive();
  const pBadge = document.getElementById('power-badge');
  if (pBadge) {
    pBadge.textContent = live ? 'MAIN POWER: ENERGIZED' : 'MAIN POWER: OFF';
    pBadge.className = `power-badge ${live ? 'on' : 'off'}`;
  }
  document.getElementById('lamp-pu-red')?.classList.toggle('on', live);
  document.getElementById('lamp-pu-amber')?.classList.toggle('on', state.estopActive);

  const eng = computeSimulationEngine();
  state.readings = eng;

  const setDisp = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setDisp('disp-ac-volt', eng.acV.toFixed(1).padStart(5, '0'));
  setDisp('disp-ac-amp', eng.acI.toFixed(2).padStart(5, '0'));
  setDisp('disp-dc-volt', eng.dcV.toFixed(1).padStart(5, '0'));
  setDisp('disp-dc-amp', eng.dcI.toFixed(2).padStart(5, '0'));
  setDisp('disp-watt-1p', Math.round(eng.watt1P).toString().padStart(4, '0'));
  setDisp('disp-w3-p', Math.round(eng.w3P).toString().padStart(4, '0'));
  setDisp('disp-w3-q', Math.round(Math.abs(eng.w3Q)).toString().padStart(4, '0'));
  setDisp('disp-w3-s', Math.round(eng.w3S).toString().padStart(4, '0'));
  setDisp('disp-w3-pf', eng.pf.toFixed(2));
  setDisp('disp-tacho', eng.rpm.toString().padStart(4, '0'));
  setDisp('test-telemetry', eng.modeLabel);

  // Unified measurement telemetry for Oscilloscope from the exact same engine state
  setDisp('sc-vrms', `${eng.acV.toFixed(1)} V`);
  setDisp('sc-irms', `${eng.acI.toFixed(2)} A`);
  setDisp('sc-p', `${eng.activeP.toFixed(1)} W`);
  setDisp('sc-q', `${eng.reactiveQ.toFixed(1)} VAR`);
  setDisp('sc-pf', eng.pf.toFixed(2));
  setDisp('sc-vr', `${eng.voltRegPct.toFixed(2)} %`);
  setDisp('sc-freq-info', `f = ${eng.freqHz.toFixed(1)} Hz | φ = ${eng.phaseDeg.toFixed(1)}°`);

  if (typeof drawEquivalentCircuit === 'function') drawEquivalentCircuit();
  if (typeof updateMultimeterDisplay === 'function') updateMultimeterDisplay();
}

function clearAllLoadSwitches() {
  ['R', 'C', 'L'].forEach((type) => {
    for (let i = 0; i < 6; i++) setLoadStep(type, i, false);
  });
}

function setLoadStep(type, idx, val) {
  state.loads[type][idx] = val;
  const container = document.getElementById(`${type.toLowerCase()}-switches`);
  const sw = container?.querySelectorAll('.load-sw')[idx];
  if (sw) sw.classList.toggle('on', val);
}

function loadPreset(presetKey) {
  state.wires = [];
  clearAllLoadSwitches();
  const dcKnob = document.getElementById('knob-dc-var');
  if (dcKnob && typeof dcKnob.setKnobPct === 'function') dcKnob.setKnobPct(0);

  if (!presetKey || presetKey === 'none') {
    renderWires();
    updateSimulation();
    return;
  }

  state.keyOn = true;
  state.mainMcbOn = true;
  state.estopActive = false;
  state.contactorOn = true;
  document.getElementById('key-switch')?.classList.add('active');
  document.getElementById('main-mcb')?.classList.add('on');
  document.getElementById('btn-estop')?.classList.remove('engaged');

  const acKnob = document.getElementById('knob-ac-var');

  if (presetKey === 'oc_test') {
    acKnob?.setKnobPct?.(46);
    state.wires = [
      { from: 'ac_var_l1', to: 'aca_hi', color: '#ef4444' },
      { from: 'aca_lo', to: 'w1_i_in', color: '#eab308' },
      { from: 'w1_i_out', to: 'dl1_2_1', color: '#3b82f6' },
      { from: 'ac_var_l1', to: 'acv_hi', color: '#ef4444' },
      { from: 'ac_var_l1', to: 'w1_v_in', color: '#1e293b' },
      { from: 'ac_var_n', to: 'acv_lo', color: '#1e293b' },
      { from: 'ac_var_n', to: 'w1_v_com', color: '#1e293b' },
      { from: 'ac_var_n', to: 'dl1_2_2', color: '#1e293b' }
    ];
  } else if (presetKey === 'sc_test') {
    acKnob?.setKnobPct?.(5);
    state.wires = [
      { from: 'ac_var_l1', to: 'aca_hi', color: '#ef4444' },
      { from: 'aca_lo', to: 'w1_i_in', color: '#eab308' },
      { from: 'w1_i_out', to: 'dl1_1_3', color: '#3b82f6' },
      { from: 'ac_var_l1', to: 'acv_hi', color: '#ef4444' },
      { from: 'ac_var_l1', to: 'w1_v_in', color: '#1e293b' },
      { from: 'ac_var_n', to: 'acv_lo', color: '#1e293b' },
      { from: 'ac_var_n', to: 'w1_v_com', color: '#1e293b' },
      { from: 'ac_var_n', to: 'dl1_1_2', color: '#1e293b' },
      { from: 'dl1_2_1', to: 'dl1_2_2', color: '#eab308' }
    ];
  } else if (presetKey === 'volt_reg') {
    acKnob?.setKnobPct?.(92);
    setLoadStep('R', 0, true);
    setLoadStep('R', 1, true);
    setLoadStep('L', 0, true);
    setLoadStep('L', 1, true);
    state.wires = [
      { from: 'ac_var_l1', to: 'w1_i_in', color: '#eab308' },
      { from: 'w1_i_out', to: 'dl1_1_3', color: '#3b82f6' },
      { from: 'ac_var_l1', to: 'w1_v_in', color: '#1e293b' },
      { from: 'ac_var_n', to: 'w1_v_com', color: '#1e293b' },
      { from: 'ac_var_n', to: 'dl1_1_2', color: '#1e293b' },
      { from: 'dl1_2_1', to: 'aca_hi', color: '#3b82f6' },
      { from: 'aca_lo', to: 'res_in', color: '#3b82f6' },
      { from: 'res_in', to: 'ind_in', color: '#eab308' },
      { from: 'dl1_2_1', to: 'acv_hi', color: '#ef4444' },
      { from: 'dl1_2_2', to: 'acv_lo', color: '#1e293b' },
      { from: 'dl1_2_2', to: 'res_com', color: '#1e293b' },
      { from: 'res_com', to: 'ind_com', color: '#1e293b' }
    ];
  } else if (presetKey === 'open_delta') {
    acKnob?.setKnobPct?.(92);
    state.wires = [
      { from: 'ac_var_l1', to: 'dl3_1u1', color: '#ef4444' },
      { from: 'dl3_1u2', to: 'dl3_1v1', color: '#eab308' },
      { from: 'ac_var_l2', to: 'dl3_1v1', color: '#eab308' },
      { from: 'ac_var_l3', to: 'dl3_1v2', color: '#3b82f6' },
      { from: 'dl3_2u2', to: 'dl3_2v1', color: '#eab308' },
      { from: 'dl3_2u1', to: 'acv_hi', color: '#ef4444' },
      { from: 'dl3_2v2', to: 'acv_lo', color: '#3b82f6' },
      { from: 'dl3_2u1', to: 'w3_v1', color: '#ef4444' },
      { from: 'dl3_2v1', to: 'w3_v2', color: '#eab308' },
      { from: 'dl3_2v2', to: 'w3_v3', color: '#3b82f6' }
    ];
  } else if (presetKey === 'dl30100_yy') {
    acKnob?.setKnobPct?.(100);
    state.wires = [
      { from: 'ac_var_l1', to: 'dl3_1u1', color: '#ef4444' },
      { from: 'ac_var_l2', to: 'dl3_1v1', color: '#eab308' },
      { from: 'ac_var_l3', to: 'dl3_1w1', color: '#3b82f6' },
      { from: 'dl3_1u2', to: 'dl3_1v2', color: '#1e293b' },
      { from: 'dl3_1v2', to: 'dl3_1w2', color: '#1e293b' },
      { from: 'dl3_2u2', to: 'dl3_2v2', color: '#1e293b' },
      { from: 'dl3_2v2', to: 'dl3_2w2', color: '#1e293b' },
      { from: 'dl3_2u1', to: 'acv_hi', color: '#ef4444' },
      { from: 'dl3_2v1', to: 'acv_lo', color: '#eab308' }
    ];
  } else if (presetKey === 'dl30103_auto') {
    acKnob?.setKnobPct?.(92);
    state.wires = [
      { from: 'ac_var_l1', to: 'dl1_1_3', color: '#ef4444' },
      { from: 'ac_var_n', to: 'dl1_1_2', color: '#1e293b' },
      { from: 'dl1_1_1', to: 'acv_hi', color: '#eab308' },
      { from: 'dl1_1_2', to: 'acv_lo', color: '#1e293b' }
    ];
  } else if (presetKey === 'ac_var_load') {
    acKnob?.setKnobPct?.(92);
    setLoadStep('R', 0, true);
    setLoadStep('R', 1, true);
    setLoadStep('L', 0, true);
    state.wires = [
      { from: 'ac_var_l1', to: 'aca_hi', color: '#ef4444' },
      { from: 'aca_lo', to: 'w1_i_in', color: '#eab308' },
      { from: 'w1_i_out', to: 'res_in', color: '#3b82f6' },
      { from: 'res_in', to: 'ind_in', color: '#eab308' },
      { from: 'ac_var_l1', to: 'acv_hi', color: '#ef4444' },
      { from: 'ac_var_l1', to: 'w1_v_in', color: '#1e293b' },
      { from: 'ac_var_n', to: 'acv_lo', color: '#1e293b' },
      { from: 'ac_var_n', to: 'w1_v_com', color: '#1e293b' },
      { from: 'ac_var_n', to: 'res_com', color: '#1e293b' },
      { from: 'res_com', to: 'ind_com', color: '#1e293b' }
    ];
  } else if (presetKey === 'dc_var_load') {
    dcKnob?.setKnobPct?.(75);
    setLoadStep('R', 0, true);
    setLoadStep('R', 1, true);
    setLoadStep('R', 2, true);
    state.wires = [
      { from: 'dc_var_p', to: 'dca_hi', color: '#ef4444' },
      { from: 'dca_lo', to: 'res_in', color: '#ef4444' },
      { from: 'dc_var_p', to: 'dcv_hi', color: '#ef4444' },
      { from: 'dc_var_n', to: 'dcv_lo', color: '#1e293b' },
      { from: 'dc_var_n', to: 'res_com', color: '#1e293b' }
    ];
  } else if (presetKey === 'winding_test') {
    acKnob?.setKnobPct?.(0);
    state.wires = [
      { from: 'dl1_1_3', to: 'acv_hi', color: '#ef4444' },
      { from: 'dl1_1_2', to: 'acv_lo', color: '#1e293b' },
      { from: 'dl1_2_1', to: 'dl1_2_2', color: '#eab308' }
    ];
  } else if (presetKey === 'sync_check') {
    acKnob?.setKnobPct?.(40);
    state.wires = [
      { from: 'ac_fix_l1', to: 'sync_g1', color: '#ef4444' },
      { from: 'ac_fix_l2', to: 'sync_g2', color: '#eab308' },
      { from: 'ac_fix_l3', to: 'sync_g3', color: '#3b82f6' },
      { from: 'ac_var_l1', to: 'sync_m1', color: '#ef4444' },
      { from: 'ac_var_l2', to: 'sync_m2', color: '#eab308' },
      { from: 'ac_var_l3', to: 'sync_m3', color: '#3b82f6' }
    ];
  }

  renderWires();
  updateSimulation();
}

function getActiveCircuitInfo() {
  const r = state.readings || {};
  return {
    type: r.modeLabel?.includes('OPEN-CIRCUIT') ? 'oc' :
          r.modeLabel?.includes('SHORT-CIRCUIT') ? 'sc' :
          r.modeLabel?.includes('LOAD') ? 'reg' : 'general',
    title: r.modeLabel || 'ACTIVE CIRCUIT',
    desc: `V_rms = ${Number(r.acV || 0).toFixed(1)} V, I_rms = ${Number(r.acI || 0).toFixed(2)} A, P = ${Number(r.activeP || 0).toFixed(1)} W, Q = ${Number(r.reactiveQ || 0).toFixed(1)} VAR, S = ${Number(r.apparentS || 0).toFixed(1)} VA, PF = ${Number(r.pf || 0).toFixed(2)}.`
  };
}

function drawEquivalentCircuit() {
  const canvas = document.getElementById('eq-canvas');
  const expBox = document.getElementById('eq-explanation');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const info = getActiveCircuitInfo();
  if (expBox) expBox.innerHTML = `<strong>${info.title}:</strong><br>${info.desc}`;

  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#e2e8f0';
  ctx.fillStyle = '#f8fafc';
  ctx.lineWidth = 1.8;
  ctx.font = '11px sans-serif';

  ctx.beginPath(); ctx.arc(42, 95, 18, 0, Math.PI * 2); ctx.stroke();
  ctx.fillText('v(t)', 31, 128);

  ctx.beginPath();
  ctx.moveTo(42, 77); ctx.lineTo(42, 48); ctx.lineTo(105, 48);
  ctx.moveTo(42, 113); ctx.lineTo(42, 145); ctx.lineTo(255, 145);
  ctx.stroke();

  ctx.beginPath(); ctx.moveTo(82, 48); ctx.lineTo(82, 78); ctx.moveTo(82, 114); ctx.lineTo(82, 145); ctx.stroke();
  ctx.beginPath(); ctx.arc(82, 96, 15, 0, Math.PI * 2); ctx.fillStyle = '#020617'; ctx.fill(); ctx.fillStyle = '#f8fafc'; ctx.stroke();
  ctx.fillText('V', 78, 100);

  ctx.beginPath(); ctx.moveTo(105, 48); ctx.lineTo(122, 48); ctx.moveTo(152, 48); ctx.lineTo(166, 48); ctx.stroke();
  ctx.beginPath(); ctx.arc(137, 48, 15, 0, Math.PI * 2); ctx.fillStyle = '#020617'; ctx.fill(); ctx.fillStyle = '#f8fafc'; ctx.stroke();
  ctx.fillText('A', 133, 52);

  ctx.strokeStyle = '#94a3b8'; ctx.strokeRect(166, 22, 74, 106);
  ctx.strokeStyle = '#e2e8f0'; ctx.fillText('Wattmeter', 178, 17);

  ctx.beginPath(); ctx.moveTo(166, 48); ctx.lineTo(176, 48);
  for (let i = 0; i < 4; i++) ctx.arc(182 + i * 10, 48, 5, Math.PI, 0, false);
  ctx.lineTo(240, 48); ctx.stroke();

  ctx.beginPath(); ctx.moveTo(186, 48); ctx.lineTo(186, 72);
  for (let i = 0; i < 3; i++) ctx.arc(186, 77 + i * 9, 4.5, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(186, 145); ctx.stroke();

  ctx.strokeStyle = '#facc15';
  ctx.beginPath(); ctx.moveTo(240, 48); ctx.lineTo(255, 48); ctx.lineTo(255, 62);
  for (let i = 0; i < 4; i++) ctx.arc(255, 68 + i * 15, 7.5, -Math.PI / 2, Math.PI / 2, false);
  ctx.lineTo(255, 145); ctx.stroke();

  ctx.strokeStyle = '#cbd5e1';
  for (let cx = 270; cx <= 278; cx += 4) { ctx.beginPath(); ctx.moveTo(cx, 54); ctx.lineTo(cx, 136); ctx.stroke(); }

  ctx.strokeStyle = '#38bdf8';
  ctx.beginPath(); ctx.moveTo(293, 48); ctx.lineTo(293, 62);
  for (let i = 0; i < 4; i++) ctx.arc(293, 68 + i * 15, 7.5, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(293, 145); ctx.stroke();

  if (info.type === 'oc') {
    ctx.beginPath(); ctx.moveTo(293, 48); ctx.lineTo(360, 48); ctx.moveTo(293, 145); ctx.lineTo(360, 145); ctx.stroke();
    ctx.fillStyle = '#94a3b8'; ctx.fillText('Open Secondary', 368, 98);
  } else {
    ctx.beginPath(); ctx.moveTo(293, 48); ctx.lineTo(385, 48); ctx.lineTo(385, 145); ctx.lineTo(293, 145); ctx.stroke();
    ctx.fillStyle = '#38bdf8'; ctx.fillText(info.type === 'sc' ? 'Short Loop' : 'Load / Bank', 392, 98);
  }
}

function startScopeLoop() {
  const canvas = document.getElementById('scope-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let phase = 0;

  function draw() {
    const w = canvas.width, h = canvas.height;
    const cols = 10, rows = 8;
    const dx = w / cols, dy = h / rows;

    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let c = 0; c <= cols; c++) {
      ctx.beginPath(); ctx.moveTo(c * dx, 0); ctx.lineTo(c * dx, h); ctx.stroke();
    }
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath(); ctx.moveTo(0, r * dy); ctx.lineTo(w, r * dy); ctx.stroke();
    }

    const { acV, acI, phaseDeg, freqHz } = state.readings;
    const vPeak = Number(acV || 0) * Math.SQRT2;
    const iPeak = Number(acI || 0) * Math.SQRT2;

    const vDiv = state.scopeScale.voltPerDiv || 100;
    const tMsDiv = state.scopeScale.timeMsPerDiv || 10;
    const totalTimeSec = (cols * tMsDiv) / 1000;
    const cyclesAcross = freqHz * totalTimeSec;

    const vPxPerVolt = dy / vDiv;
    const iPxPerAmp = dy / 0.5;
    const phiRad = (Number(phaseDeg || 0) * Math.PI) / 180;

    // Voltage waveform (yellow)
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x <= w; x++) {
      const frac = x / w;
      const theta = frac * Math.PI * 2 * cyclesAcross + phase;
      const y = h / 2 - Math.sin(theta) * vPeak * vPxPerVolt;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Current waveform with phase shift (cyan)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let x = 0; x <= w; x++) {
      const frac = x / w;
      const theta = frac * Math.PI * 2 * cyclesAcross + phase + phiRad;
      const y = h / 2 - Math.sin(theta) * iPeak * iPxPerAmp;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (!state.scopeFrozen && (Number(acV || 0) > 0 || Number(acI || 0) > 0)) {
      phase += (OMEGA * 0.016) * 0.25;
    }
    requestAnimationFrame(draw);
  }
  draw();
}

function initDraggableScope() {
  const modal = document.getElementById('scope-modal');
  const handle = document.getElementById('scope-drag-handle');
  const toggleBtn = document.getElementById('btn-toggle-scope');
  const scopeBtn = document.getElementById('btn-scope');
  if (!modal || !handle) return;

  scopeBtn?.addEventListener('click', () => {
    modal.classList.remove('collapsed');
    if (toggleBtn) toggleBtn.textContent = '▾';
  });

  toggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isCollapsed = modal.classList.toggle('collapsed');
    toggleBtn.textContent = isCollapsed ? '▸' : '▾';
  });

  let isDragging = false, offsetX = 0, offsetY = 0;
  handle.addEventListener('mousedown', (e) => {
    if (e.target.closest('button,select,label')) return;
    const rect = modal.getBoundingClientRect();
    modal.style.left = `${rect.left}px`;
    modal.style.top = `${rect.top}px`;
    modal.style.right = 'auto';
    modal.style.bottom = 'auto';
    isDragging = true;
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    e.preventDefault();
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const maxX = Math.max(0, window.innerWidth - modal.offsetWidth);
    const maxY = Math.max(0, window.innerHeight - modal.offsetHeight);
    modal.style.left = `${Math.max(0, Math.min(maxX, e.clientX - offsetX))}px`;
    modal.style.top = `${Math.max(0, Math.min(maxY, e.clientY - offsetY))}px`;
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });
}

function initEqCircuitPanel() {
  const modal = document.getElementById('eq-modal');
  const handle = document.getElementById('eq-drag-handle');
  const openBtn = document.getElementById('btn-eq-circuit');
  const closeBtn = document.getElementById('btn-close-eq');
  const toggleBtn = document.getElementById('btn-toggle-eq');
  if (!modal || !handle) return;

  openBtn?.addEventListener('click', () => {
    modal.classList.toggle('hidden');
    modal.classList.remove('collapsed');
    if (toggleBtn) toggleBtn.textContent = '▾';
    drawEquivalentCircuit();
  });

  closeBtn?.addEventListener('click', () => {
    modal.classList.add('hidden');
  });

  toggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isCol = modal.classList.toggle('collapsed');
    toggleBtn.textContent = isCol ? '▸' : '▾';
    if (!isCol) drawEquivalentCircuit();
  });

  let isDragging = false, offsetX = 0, offsetY = 0;
  handle.addEventListener('mousedown', (e) => {
    if (e.target.closest('button,select,label')) return;
    const rect = modal.getBoundingClientRect();
    modal.style.left = `${rect.left}px`;
    modal.style.top = `${rect.top}px`;
    modal.style.right = 'auto';
    modal.style.bottom = 'auto';
    isDragging = true;
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    e.preventDefault();
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const maxX = Math.max(0, window.innerWidth - modal.offsetWidth);
    const maxY = Math.max(0, window.innerHeight - modal.offsetHeight);
    modal.style.left = `${Math.max(0, Math.min(maxX, e.clientX - offsetX))}px`;
    modal.style.top = `${Math.max(0, Math.min(maxY, e.clientY - offsetY))}px`;
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });
}


function getWindingResistanceOhms() {
  const r = state.readings || {};
  const adj = buildAdjacencyGraph();
  const hasLoop = areConnected(adj, 'dl1_1_3', 'dl1_1_2') ||
                  areConnected(adj, 'dl1_1_1', 'dl1_1_2') ||
                  areConnected(adj, 'dl1_2_1', 'dl1_2_2');
  if (r.modeLabel && r.modeLabel.includes('SHORT-CIRCUIT')) {
    return r.acI > 0 ? r.acV / r.acI : 8.57;
  }
  if ((r.modeLabel && r.modeLabel.includes('WINDING')) || hasLoop) {
    return 4.20;
  }
  return 0;
}

function getProbeMeasuredNumeric(mode) {
  const r = state.readings || {};
  const adj = buildAdjacencyGraph();
  const { red, blk } = state.dmmLeads || {};
  const bothConnected = Boolean(red && blk);
  const pathExists = bothConnected && areConnected(adj, red, blk);

  if (mode === 'RES' || mode === 'CONT') {
    if (bothConnected && pathExists) return 0.15;
    if (bothConnected) return getWindingResistanceOhms();
    return getWindingResistanceOhms();
  }
  if (mode === 'ACV') {
    if (bothConnected && !pathExists && isPowerLive()) return Number(r.acV || 0);
    return Number(r.acV || 0);
  }
  if (mode === 'ACA') return Number(r.acI || 0);
  if (mode === 'DCV') return Number(r.dcV || 0);
  if (mode === 'DCI') return Number(r.dcI || 0);
  return 0;
}

function updateMultimeterDisplay() {
  const r = state.readings || {};
  const modeLbl = document.getElementById('dmm-mode-label');
  const mainVal = document.getElementById('dmm-main-val');
  const unitTxt = document.getElementById('dmm-unit-text');
  const subVal = document.getElementById('dmm-sub-val');
  const holdTag = document.getElementById('dmm-hold-tag');
  const probeStatus = document.getElementById('dmm-probe-status');
  if (!mainVal) return;

  if (holdTag) holdTag.style.display = state.dmmHold ? 'inline' : 'none';

  const { red, blk } = state.dmmLeads || {};
  if (probeStatus) {
    probeStatus.textContent = `RED: ${red || '--'} | BLK: ${blk || '--'}`;
  }

  if (state.dmmHold && state.dmmHeldText !== null) {
    mainVal.textContent = state.dmmHeldText;
    return;
  }

  const mode = state.dmmMode || 'ACV';
  const raw = getProbeMeasuredNumeric(mode) - (state.dmmRelOffset || 0);
  let formatted = '000.0';
  let unit = 'V~';
  let modeTitle = 'AC V';
  let sub = `${Number(r.freqHz || 50).toFixed(1)} Hz`;

  if (mode === 'ACV') {
    modeTitle = 'AC V';
    unit = 'V~';
    formatted = raw.toFixed(1).padStart(5, '0');
    sub = `${Number(r.freqHz || 50).toFixed(1)} Hz | True-RMS`;
  } else if (mode === 'DCV') {
    modeTitle = 'DC V';
    unit = 'V⎓';
    formatted = raw.toFixed(1).padStart(5, '0');
    sub = 'DC Voltage';
  } else if (mode === 'ACA') {
    modeTitle = 'AC A';
    unit = 'A~';
    formatted = raw.toFixed(2).padStart(5, '0');
    sub = `PF ${Number(r.pf || 0).toFixed(2)}`;
  } else if (mode === 'DCA') {
    modeTitle = 'DC A';
    unit = 'A⎓';
    formatted = raw.toFixed(2).padStart(5, '0');
    sub = 'DC Current';
  } else if (mode === 'RES') {
    modeTitle = 'OHM';
    unit = 'Ω';
    formatted = raw > 0 ? raw.toFixed(2) : '0.L';
    sub = raw > 0 ? 'Resistance' : 'Open Lead';
        } else if (mode === 'LIVE') {
        modeTitle = 'LIVE';
        unit = 'LIVE';
        const isLiveWire = isPowerLive() && (Number(r.acV || 0) > 20 || (red && red.includes('l1')));
        formatted = isLiveWire ? 'LIVE' : '----';
        sub = isLiveWire ? 'AC Live Potential Detected' : 'Low / No Live Signal';
      } else if (mode === 'CONT') {
    modeTitle = 'CONT';
    unit = 'Ω';
    const isClosed = raw > 0 && raw < 50;
    formatted = isClosed ? `${raw.toFixed(1)}` : '0.L';
    sub = isClosed ? 'BEEP: CONTINUOUS' : 'OPEN CIRCUIT';
  }

  if (modeLbl) modeLbl.textContent = modeTitle;
  if (unitTxt) unitTxt.textContent = unit;
  if (subVal) subVal.textContent = sub;
  mainVal.textContent = formatted;
  state.dmmHeldText = formatted;
}

function initMultimeterPanel() {
  const modal = document.getElementById('dmm-modal');
  const handle = document.getElementById('dmm-drag-handle');
  bindUt890Probes();
      const openBtn = document.getElementById('btn-multimeter');
  const closeBtn = document.getElementById('btn-close-dmm');
  const toggleBtn = document.getElementById('btn-toggle-dmm');
  const stopScopeBtn = document.getElementById('btn-stop-scope');
  const holdBtn = document.getElementById('btn-dmm-hold');
  const relBtn = document.getElementById('btn-dmm-rel');
  const clrProbesBtn = document.getElementById('btn-dmm-clear-probes');

  if (stopScopeBtn) {
    stopScopeBtn.addEventListener('click', () => {
      state.scopeFrozen = !state.scopeFrozen;
      stopScopeBtn.textContent = state.scopeFrozen ? 'Run Curve' : 'Stop Curve';
      stopScopeBtn.classList.toggle('active', state.scopeFrozen);
    });
  }

  document.querySelectorAll('.dmm-dial-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === state.dmmMode);
    btn.addEventListener('click', () => {
      state.dmmMode = btn.dataset.mode || 'ACV';
      state.dmmHold = false;
      holdBtn?.classList.remove('active');
      document.querySelectorAll('.dmm-dial-btn').forEach((b) => b.classList.toggle('active', b === btn));
      updateMultimeterDisplay();
    });
  });

  holdBtn?.addEventListener('click', () => {
    state.dmmHold = !state.dmmHold;
    holdBtn.classList.toggle('active', state.dmmHold);
    updateMultimeterDisplay();
  });

  relBtn?.addEventListener('click', () => {
    if (state.dmmRelOffset) {
      state.dmmRelOffset = 0;
      relBtn.classList.remove('active');
    } else {
      state.dmmRelOffset = getProbeMeasuredNumeric(state.dmmMode);
      relBtn.classList.add('active');
    }
    updateMultimeterDisplay();
  });

  clrProbesBtn?.addEventListener('click', () => {
    state.dmmLeads = { red: null, blk: null };
    state.dmmPendingProbe = null;
    document.querySelectorAll('.dmm-port').forEach((p) => p.classList.remove('selected', 'active-lead'));
    updateMultimeterDisplay();
  });

  document.querySelectorAll('.dmm-port').forEach((port) => {
    port.addEventListener('click', () => {
      const code = port.dataset.probe;
      state.dmmPendingProbe = code === 'BLK_COM' ? 'blk' : 'red';
      document.querySelectorAll('.dmm-port').forEach((p) => p.classList.remove('selected'));
      port.classList.add('selected');
      setStatus(`Select a terminal jack on the panel to attach ${state.dmmPendingProbe.toUpperCase()} DMM probe.`);
    });
  });

  document.querySelectorAll('.jack').forEach((jack) => {
    jack.addEventListener('click', () => {
      if (!state.dmmPendingProbe) return;
      const jId = jack.dataset.id;
      if (!jId) return;
      state.dmmLeads[state.dmmPendingProbe] = jId;
      state.dmmPendingProbe = null;
      document.querySelectorAll('.dmm-port').forEach((p) => {
        p.classList.remove('selected');
        const isRed = p.dataset.probe !== 'BLK_COM' && state.dmmLeads.red;
        const isBlk = p.dataset.probe === 'BLK_COM' && state.dmmLeads.blk;
        p.classList.toggle('active-lead', Boolean(isRed || isBlk));
      });
      updateMultimeterDisplay();
    }, true);
  });

  if (!modal || !handle) return;

  openBtn?.addEventListener('click', () => {
    modal.classList.toggle('hidden');
    modal.classList.remove('collapsed');
    if (toggleBtn) toggleBtn.textContent = '▾';
    updateMultimeterDisplay();
  });

  closeBtn?.addEventListener('click', () => {
    modal.classList.add('hidden');
  });

  toggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isCol = modal.classList.toggle('collapsed');
    toggleBtn.textContent = isCol ? '▸' : '▾';
    if (!isCol) updateMultimeterDisplay();
  });

  let isDragging = false, offsetX = 0, offsetY = 0;
  handle.addEventListener('mousedown', (e) => {
    if (e.target.closest('button,select,label')) return;
    const rect = modal.getBoundingClientRect();
    modal.style.left = `${rect.left}px`;
    modal.style.top = `${rect.top}px`;
    modal.style.right = 'auto';
    modal.style.bottom = 'auto';
    isDragging = true;
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    e.preventDefault();
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const maxX = Math.max(0, window.innerWidth - modal.offsetWidth);
    const maxY = Math.max(0, window.innerHeight - modal.offsetHeight);
    modal.style.left = `${Math.max(0, Math.min(maxX, e.clientX - offsetX))}px`;
    modal.style.top = `${Math.max(0, Math.min(maxY, e.clientY - offsetY))}px`;
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  updateMultimeterDisplay();
}


function bindUt890Probes() {
  const ports = document.querySelectorAll('.dmm-port');
  const jacks = document.querySelectorAll('.jack');
  const statusEl = document.getElementById('dmm-probe-status');

  const refreshProbeUi = () => {
    const redId = state.dmmLeads && state.dmmLeads.red ? state.dmmLeads.red : '--';
    const blkId = state.dmmLeads && state.dmmLeads.blk ? state.dmmLeads.blk : '--';
    if (statusEl) {
      statusEl.textContent = `RED: ${redId} | BLK: ${blkId}`;
    }
    ports.forEach((p) => {
      const code = p.dataset.probe;
      const isRedPort = code !== 'BLK_COM';
      const isBlkPort = code === 'BLK_COM';
      p.classList.toggle('selected', state.dmmPendingProbe === (isBlkPort ? 'blk' : 'red'));
      p.classList.toggle('active-lead', Boolean((isRedPort && state.dmmLeads.red) || (isBlkPort && state.dmmLeads.blk)));
    });
  };

  ports.forEach((port) => {
    port.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const code = port.dataset.probe;
      state.dmmPendingProbe = code === 'BLK_COM' ? 'blk' : 'red';
      refreshProbeUi();
      setStatus(`Probe ${state.dmmPendingProbe.toUpperCase()} selected. Click any terminal jack on the board.`);
    };
  });

  jacks.forEach((jack) => {
    jack.addEventListener('click', (e) => {
      if (!state.dmmPendingProbe) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      const jId = jack.dataset.id;
      if (!jId) return;
      state.dmmLeads[state.dmmPendingProbe] = jId;
      state.dmmPendingProbe = null;
      refreshProbeUi();
      if (typeof renderWires === 'function') renderWires();
      if (typeof updateMultimeterDisplay === 'function') updateMultimeterDisplay();
      setStatus(`Attached probe -> RED: ${state.dmmLeads.red || '--'} | BLK: ${state.dmmLeads.blk || '--'}`);
    }, true);
  });

  refreshProbeUi();
}


function setMachineMode(isMotor) {
  const motorPanel = document.getElementById('sync-machine-panel');
  const btnXfmr = document.getElementById('btn-mode-xfmr');
  const btnMotor = document.getElementById('btn-mode-motor');

  const candidates = document.querySelectorAll('[id*="dl30103"], [id*="dl30100"], [id*="xfmr"], [class*="transformer"]');
  candidates.forEach((el) => {
    if (el.id === 'sync-machine-panel' || el.closest('#sync-machine-panel')) return;
    el.classList.toggle('xfmr-hidden-active', Boolean(isMotor));
  });

  document.querySelectorAll('.module-box, .panel-section, div').forEach((el) => {
    if (el.children.length > 8) return;
    const txt = (el.textContent || '').toUpperCase();
    if ((txt.includes('DL 30103') || txt.includes('DL 30100') || txt.includes('THREE PHASE TRANSFORMER')) && el.id !== 'sync-machine-panel') {
      const box = el.closest('.module-box') || el;
      if (!box.contains(motorPanel)) {
        box.classList.toggle('xfmr-hidden-active', Boolean(isMotor));
      }
    }
  });

  if (motorPanel) motorPanel.classList.toggle('hidden', !isMotor);
  if (btnXfmr) btnXfmr.classList.toggle('active', !isMotor);
  if (btnMotor) btnMotor.classList.toggle('active', Boolean(isMotor));
  if (typeof renderWires === 'function') renderWires();
}

function initSideExperimentsDrawer() {
  const sideBtn = document.getElementById('btn-side-panel');
  const drawer = document.getElementById('side-exp-drawer');
  const closeBtn = document.getElementById('btn-close-side');
  const btnXfmr = document.getElementById('btn-mode-xfmr');
  const btnMotor = document.getElementById('btn-mode-motor');
  const presetSel = document.getElementById('preset-select');

  sideBtn?.addEventListener('click', () => {
    drawer?.classList.toggle('hidden');
  });

  closeBtn?.addEventListener('click', () => {
    drawer?.classList.add('hidden');
  });

  btnXfmr?.addEventListener('click', () => setMachineMode(false));
  btnMotor?.addEventListener('click', () => setMachineMode(true));

  document.querySelectorAll('.side-exp-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expKey = btn.dataset.exp;
      const isMotor = btn.dataset.motor === '1';
      document.querySelectorAll('.side-exp-btn').forEach((b) => b.classList.toggle('active', b === btn));
      setMachineMode(isMotor);
      if (presetSel && expKey) {
        presetSel.value = expKey;
        presetSel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  });

  presetSel?.addEventListener('change', () => {
    const val = presetSel.value || '';
    const isMotorExp = val.includes('sync_gen') || val.includes('sync_motor');
    setMachineMode(isMotorExp);
  });
}


document.addEventListener('click', function (e) {
  const drawer = document.getElementById('side-exp-drawer');
  if (!drawer) return;

  if (e.target.closest('#btn-side-panel')) {
    e.preventDefault();
    drawer.classList.toggle('hidden');
    return;
  }

  if (e.target.closest('#btn-close-side')) {
    e.preventDefault();
    drawer.classList.add('hidden');
    return;
  }

  if (e.target.closest('#btn-collapse-side')) {
    e.preventDefault();
    const isCol = drawer.classList.toggle('collapsed');
    const colBtn = document.getElementById('btn-collapse-side');
    if (colBtn) colBtn.textContent = isCol ? '▸' : '▾';
  }
});


function updateDl1026aTelemetry() {
  const slider = document.getElementById('dl1026-if-slider');
  const valEl = document.getElementById('dl1026-if-val');
  const connEl = document.getElementById('dl1026-conn-select');
  const readout = document.getElementById('sync-curve-readout');
  if (!slider || !readout) return;

  const ifCurr = parseFloat(slider.value) || 0.55;
  if (valEl) valEl.textContent = ifCurr.toFixed(2) + ' A';

  const isDelta = connEl && connEl.value === 'D';
  const vBase = isDelta ? 220 : 380;
  const iRated = isDelta ? 2.9 : 1.7;

  const activeExp = (typeof state === 'object' && state && state.activeExperiment) ? state.activeExperiment : '';
  const isMotorExp = activeExp.includes('sync_motor');

  if (isMotorExp) {
    // V-curve behavior: minimum armature current around If = 0.60 A (unity PF)
    const deltaIf = ifCurr - 0.60;
    const ia = Math.min(iRated, Math.max(0.45, 0.52 + 2.4 * deltaIf * deltaIf));
    const pf = Math.max(0.55, Math.min(1.0, 1.0 - 0.85 * Math.abs(deltaIf)));
    const pfType = Math.abs(deltaIf) < 0.03 ? 'Unity' : (deltaIf < 0 ? 'Lag' : 'Lead');
    readout.textContent = `DL 1026A Motor (1 kW) | Vt: ${vBase} V | Ia: ${ia.toFixed(2)} A | PF: ${pf.toFixed(2)} ${pfType} | 3000 rpm`;
  } else {
    // Alternator excitation voltage & load telemetry (1.1 kVA)
    const vt = Math.min(vBase * 1.15, vBase * (0.62 + 0.68 * ifCurr));
    const ia = Math.min(iRated, (1100 / (1.732 * vBase)) * 0.82);
    readout.textContent = `DL 1026A Alternator (1.1 kVA) | Vt: ${vt.toFixed(1)} V | Ia: ${ia.toFixed(2)} A | PF: 0.90 Lag | 3000 rpm`;
  }
}

document.addEventListener('input', function (e) {
  if (e.target && e.target.id === 'dl1026-if-slider') updateDl1026aTelemetry();
});
document.addEventListener('change', function (e) {
  if (e.target && e.target.id === 'dl1026-conn-select') updateDl1026aTelemetry();
});

function vfEnsureL2L3Supply(nodeVoltages) {
if (!nodeVoltages || typeof nodeVoltages !== "object") return nodeVoltages;
const hasL1 = Object.keys(nodeVoltages).some((k) => /l1/i.test(k) && Math.abs(nodeVoltages[k]) > 1);
if (hasL1) {
for (const k of Object.keys(nodeVoltages)) {
  if (/l2/i.test(k) && (!nodeVoltages[k] || Math.abs(nodeVoltages[k]) < 1)) nodeVoltages[k] = 230;
  if (/l3/i.test(k) && (!nodeVoltages[k] || Math.abs(nodeVoltages[k]) < 1)) nodeVoltages[k] = 230;
}
}
return nodeVoltages;
}
