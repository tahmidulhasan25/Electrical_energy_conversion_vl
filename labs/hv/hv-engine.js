self.onmessage = function (e) {
const { peakKv, frontUs, tailMs, gapCm, pressureAtm, points } = e.data;
const n = Math.max(4000, Math.min(200000, points || 50000));
const dt = 0.2e-6;
const tUs = new Float64Array(n);
const vKv = new Float64Array(n);
const alpha = 1.0 / Math.max(0.2, tailMs * 1e-3);
const beta = 1.0 / Math.max(0.1, frontUs * 1e-6);
const kNorm = peakKv / 0.96;
const bdThresholdKv = 29.8 * pressureAtm * Math.max(0.2, gapCm) * 0.88;
for (let i = 0; i < n; i++) {
const time = i * dt;
tUs[i] = time * 1e6;
const val = kNorm * (Math.exp(-alpha * time) - Math.exp(-beta * time));
vKv[i] = val > 0 ? val : 0;
}
self.postMessage({ tUs, vKv, bdThresholdKv }, [tUs.buffer, vKv.buffer]);
};
