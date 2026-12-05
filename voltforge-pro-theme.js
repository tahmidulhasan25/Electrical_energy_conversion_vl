(function () {
if (window.__vfProThemeInstalled) return;
window.__vfProThemeInstalled = true;

const style = document.createElement("style");
style.id = "vf-pro-industrial-theme";
style.textContent = `
:root {
  --vf-bg-deep: #070d16;
  --vf-bg-surface: #0f1928;
  --vf-panel-blue: linear-gradient(165deg, #164e87 0%, #103b68 55%, #0b2949 100%);
  --vf-panel-gold: linear-gradient(165deg, #d99b1e 0%, #b87e12 60%, #8f5e08 100%);
  --vf-bezel-light: #94a3b8;
  --vf-bezel-dark: #1e293b;
  --vf-accent-cyan: #38bdf8;
  --vf-accent-emerald: #10b981;
  --vf-accent-amber: #f59e0b;
}

body {
  background:
    radial-gradient(circle at 15% 10%, rgba(56, 189, 248, 0.08), transparent 40%),
    radial-gradient(circle at 85% 90%, rgba(16, 185, 129, 0.06), transparent 45%),
    var(--vf-bg-deep) !important;
  color: #e2e8f0;
  font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
}

/* Top control bar refinement */
header, nav, .toolbar, .top-bar, .controls-bar {
  backdrop-filter: blur(10px);
  background: rgba(11, 20, 34, 0.88) !important;
  border-bottom: 1px solid rgba(148, 163, 184, 0.22) !important;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.45) !important;
}

button {
  border-radius: 5px !important;
  font-weight: 600 !important;
  letter-spacing: 0.2px;
  transition: transform 0.12s ease, box-shadow 0.15s ease, filter 0.15s ease !important;
}

button:hover {
  filter: brightness(1.08);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
}

button:active {
  transform: translateY(0);
}

/* Realistic metallic panel depth */
.panel, .module, .card, .unit, [class*="module" i], [class*="panel" i] {
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.22),
    inset 0 -2px 4px rgba(0, 0, 0, 0.35),
    0 8px 20px rgba(0, 0, 0, 0.35);
}

/* Crisp digital meter glow */
[class*="display" i], [class*="meter" i] span, [class*="lcd" i], [class*="led" i] {
  text-shadow: 0 0 8px rgba(245, 158, 11, 0.35);
}

/* Banana jack tactile rim */
.jack, .vf-ms-jack {
  box-shadow:
    inset 0 2px 3px rgba(0, 0, 0, 0.65),
    0 1px 2px rgba(255, 255, 255, 0.35) !important;
  transition: transform 0.12s ease, box-shadow 0.15s ease !important;
}

.jack:hover, .vf-ms-jack:hover {
  transform: scale(1.14);
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.65), 0 0 10px rgba(56, 189, 248, 0.45) !important;
}

/* Custom scrollbar for desktop lab feel */
::-webkit-scrollbar {
  width: 9px;
  height: 9px;
}
::-webkit-scrollbar-track {
  background: #09111e;
}
::-webkit-scrollbar-thumb {
  background: #334155;
  border-radius: 5px;
  border: 2px solid #09111e;
}
::-webkit-scrollbar-thumb:hover {
  background: #475569;
}
`;
document.head.appendChild(style);
})();
