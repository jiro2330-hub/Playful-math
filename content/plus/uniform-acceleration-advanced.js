// 보강 2: 등가속도 운동 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r1 = v => Math.round(v * 10) / 10;
  const SH = (x0, x1, lo, hi, col, span) => { const out = [], N = 40; for (let k = 0; k < N; k++) { const x = x0 + (x1 - x0) * (k + 0.5) / N; out.push({ seg: [[x, lo(x)], [x, hi(x)]], c: col, w: Math.max(1, 308 * (x1 - x0) / N / span) + 0.6 }); } return out; };
  const G = [
    {
      x: [0, 65], y: [0, 65], xt: [0, 10, 20, 30, 40, 50, 60], yt: [0, 15, 30, 45, 60], xl: 't (초)', yl: '',
      slider: { label: '가속도 a', min: 0.1, max: 1, step: 0.05, def: 0.5, fmt: v => v.toFixed(2) + ' m/s²' },
      items: a => [
        { fn: t => a * t, c: 'brand', w: 2.4 },
        { seg: [[10, a * 10], [20, a * 10]], c: 'faint', w: 1, dash: true },
        { seg: [[20, a * 10], [20, a * 20]], c: 'warn', w: 2.2 },
        { text: [21, a * 15], t: `+${r1(a * 10)}`, c: 'warn', anchor: 'start' },
        { pt: [60, a * 60], c: 'bad', label: `${r1(a * 60)} m/s`, pos: 'nw' }
      ],
      info: a => `a = ${a.toFixed(2)} m/s²: 10초마다 속도가 ${r1(a * 10)} m/s씩 는다(주황). 60초 뒤 v = 0 + ${a.toFixed(2)} × 60 = <b>${r1(a * 60)} m/s</b> = 시속 <b>${Math.round(a * 60 * 3.6)} km</b>`,
      caption: '세로축: 속도(m/s). 정지한 열차가 일정하게 가속하면 v–t 그래프는 직선이고, 기울기가 가속도다.'
    },
    {
      x: [0, 5.3], y: [0, 13], xt: [0, 1, 2, 3, 4, 5], yt: [0, 2, 4, 6, 8, 10, 12], xl: 't (초)', yl: '',
      slider: { label: '시간 t', min: 0.5, max: 5, step: 0.1, def: 3, fmt: v => v.toFixed(1) + ' 초' },
      items: T => [
        ...SH(0, T, () => 0, () => 2, 'rgba(99,102,241,0.35)', 5.3),
        ...SH(0, T, () => 2, x => 2 + 2 * x, 'rgba(245,158,11,0.40)', 5.3),
        { fn: t => 2 + 2 * t, c: 'brand', w: 2.4 },
        { seg: [[T, 0], [T, 2 + 2 * T]], c: 'bad', w: 1.4, dash: true },
        { text: [T / 2, 0.7], t: `${r1(2 * T)}`, c: 'brand', anchor: 'middle' },
        { text: [T * 0.66, 2 + T * 0.55], t: `${r1(T * T)}`, c: 'warn', anchor: 'middle' }
      ],
      info: T => `v₀ = 2 m/s, a = 2 m/s², t = ${T.toFixed(1)}초: 직사각형 v₀t = 2 × ${T.toFixed(1)} = ${r1(2 * T)} m, 삼각형 ½at² = ½ × 2 × ${T.toFixed(1)}² = ${r1(T * T)} m → 이동거리 <b>${r1(2 * T + T * T)} m</b>`,
      caption: '세로축: 속도(m/s). 파랑 직사각형: 처음 속도로 간 거리 v₀t, 주황 삼각형: 빨라져서 더 간 거리 ½at².'
    },
    {
      x: [0, 21], y: [0, 21], xt: [0, 5, 10, 15, 20], yt: [0, 5, 10, 15, 20], xl: '높이 s (m)', yl: '',
      slider: { label: '던지는 속도 v₀', min: 5, max: 20, step: 1, def: 10, fmt: v => v + ' m/s' },
      items: v0 => { const H = v0 * v0 / 20; return [
        { fn: s => (s > H ? NaN : Math.sqrt(Math.max(0, v0 * v0 - 20 * s))), c: 'brand', w: 2.4 },
        { seg: [[H * 0.985, Math.sqrt(v0 * v0 * 0.015)], [H, 0]], c: 'brand', w: 2.4 },
        { pt: [H, 0], c: 'bad', label: `${r1(H)} m`, pos: 'ne' },
        { pt: [0, v0], c: 'warn', label: `${v0} m/s`, pos: 'ne' }
      ]; },
      info: v0 => `v² − ${v0}² = 2 × (−10) × s → 꼭대기(v = 0)는 s = ${v0}² ÷ 20 = <b>${r1(v0 * v0 / 20)} m</b>. 시간을 몰라도 높이가 나온다. 속도 2배 → 높이 4배.`,
      caption: '세로축: 그 높이에서의 속도(m/s). 위로 던진 공(중력 가속도 10 m/s²)의 속도가 높이에 따라 줄어 0이 되는 곳이 꼭대기.'
    },
    {
      x: [0, 80], y: [0, 50], xt: [0, 10, 20, 30, 40, 50, 60, 70, 80], yt: [0, 10, 20, 30, 40, 50], xl: '', yl: '',
      slider: { label: '속력', min: 10, max: 80, step: 5, def: 30, fmt: v => v + ' km/h' },
      items: k => { const sd = x => (x / 3.6) * (x / 3.6) / 10; return [
        { fn: sd, c: 'brand', w: 2.4 },
        { fn: x => sd(30) * x / 30, c: 'faint', w: 1.2, dash: true },
        { seg: [[30, 0], [30, sd(30)]], c: 'good', w: 1.2, dash: true },
        { seg: [[50, 0], [50, sd(50)]], c: 'warn', w: 1.2, dash: true },
        { pt: [k, sd(k)], c: 'bad', label: `${r1(sd(k))} m`, pos: 'nw' }
      ]; },
      info: k => { const v = k / 3.6; return `${k} km/h = ${r1(v)} m/s, 감속도 5 m/s²: 제동거리 ${r1(v)}² ÷ 10 = <b>${r1(v * v / 10)} m</b> (30 km/h의 ${r1(k * k / 900)}배)`; },
      caption: '가로축: 속력(km/h), 세로축: 제동거리(m). 파랑: s = v₀²/2a(포물선), 회색 점선: 제동거리가 속력에 비례했다면(30 km/h 기준 직선). 30 → 50 km/h면 약 2.8배.'
    }
  ];
  G.forEach((g, i) => { if (U.derivation[i]) U.derivation[i].graph = g; });
})(window.UNITS && window.UNITS['uniform-acceleration']);
