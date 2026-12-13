// 보강 2: 띠그래프와 원그래프 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r1 = v => Math.round(v * 10) / 10;
  const NAMES = ['간식', '저금', '학용품', '기타'], COLS = ['rgba(239,68,68,0.7)', 'rgba(99,102,241,0.7)', 'rgba(34,197,94,0.7)', 'rgba(245,158,11,0.75)'];
  const data = s => { const v = [s, 5, 4, 3], t = v.reduce((a, b) => a + b, 0); return v.map(x => x / t * 100); };
  const R = d => d * Math.PI / 180;
  const pie = (cx, cy, r, pcts, k) => { const out = []; let a = 90; pcts.forEach((p, i) => { const span = p * 3.6; for (let d = 0; d < span; d += 1.5) { const t = R(a - d - 0.75); out.push({ seg: [[cx, cy], [cx + r * Math.cos(t), cy + r * Math.sin(t)]], c: COLS[i], w: 3.4 }); } const mid = R(a - span / 2); out.push({ text: [cx + r * 0.62 * Math.cos(mid), cy + r * 0.62 * Math.sin(mid) - 0.15], t: k ? k(i, p) : `${Math.round(p)}%`, c: 'ink', anchor: 'middle' }); a -= span; }); return out; };
  const G = {
    0: {
      x: [0, 5], y: [-8, 62], xt: [], yt: [0, 20, 40, 60], xl: '', yl: '',
      slider: { label: '간식에 쓴 돈', min: 2, max: 14, step: 1, def: 8, fmt: v => v + '천 원' },
      items: s => { const p = data(s); return [...p.map((v, i) => ({ seg: [[1 + i, 0], [1 + i, v]], c: COLS[i], w: 30 })), ...p.map((v, i) => ({ text: [1 + i, v + 2], t: `${r1(v)}%`, c: 'ink', anchor: 'middle' })), ...NAMES.map((n, i) => ({ text: [1 + i, -5], t: n, c: 'ink', anchor: 'middle' }))]; },
      info: s => { const t = s + 12, p = data(s); return `전체 ${t}천 원: ${NAMES.map((n, i) => `${n} ${[s, 5, 4, 3][i]} ÷ ${t} × 100 = ${r1(p[i])}%`).join(', ')}. 합 <b>100%</b>.`; },
      caption: '세로축: 백분율(%). 간식이 늘면 전체도 늘어나서 저금·학용품·기타의 백분율은 줄어든다.'
    },
    1: {
      x: [0, 22], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '간식에 쓴 돈', min: 2, max: 14, step: 1, def: 8, fmt: v => v + '천 원' },
      items: s => { const p = data(s), out = []; let x = 1; p.forEach((v, i) => { const L = v / 5; out.push({ seg: [[x, 5], [x + L, 5]], c: COLS[i], w: 46 }); out.push({ text: [x + L / 2, 4.85], t: L >= 2 ? `${r1(L)} cm` : '', c: 'ink', anchor: 'middle' }); out.push({ text: [x + L / 2, 7.4], t: NAMES[i], c: 'ink', anchor: 'middle' }); x += L; }); return out; },
      info: s => { const p = data(s); return `20 cm 띠: ${NAMES.map((n, i) => `${n} ${r1(p[i])}% → ${r1(p[i] / 5)} cm`).join(', ')}. 1%는 0.2 cm.`; },
      caption: '띠 전체 20 cm = 100%. 각 항목의 백분율만큼 길이를 나눈다.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '간식에 쓴 돈', min: 2, max: 14, step: 1, def: 8, fmt: v => v + '천 원' },
      items: s => [...pie(7.85, 5, 4.3, data(s), (i, p) => `${Math.round(p * 3.6)}°`)],
      info: s => { const p = data(s); return `중심각 = 백분율 × 3.6: ${NAMES.map((n, i) => `${n} ${r1(p[i])}% → <b>${r1(p[i] * 3.6)}°</b>`).join(', ')}. 합 360°.`; },
      caption: '원 한 바퀴 360° = 100%. 빨강 간식, 파랑 저금, 초록 학용품, 주황 기타.'
    },
    3: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '전체 학생 수', min: 100, max: 600, step: 20, def: 200, fmt: v => v + '명' },
      items: N => [...(() => { const P = [35, 30, 20, 15]; const out = []; let a = 90; const C = ['rgba(245,158,11,0.75)', 'rgba(99,102,241,0.7)', 'rgba(34,197,94,0.7)', 'rgba(148,163,184,0.7)'], L = ['버스', '걸어서', '자전거', '기타']; P.forEach((p, i) => { const span = p * 3.6; for (let d = 0; d < span; d += 1.5) { const t = R(a - d - 0.75); out.push({ seg: [[7.85, 5], [7.85 + 4.3 * Math.cos(t), 5 + 4.3 * Math.sin(t)]], c: C[i], w: 3.4 }); } const mid = R(a - span / 2); out.push({ text: [7.85 + 2.7 * Math.cos(mid), 5 + 2.7 * Math.sin(mid) + 0.15], t: L[i], c: 'ink', anchor: 'middle' }); out.push({ text: [7.85 + 2.7 * Math.cos(mid), 5 + 2.7 * Math.sin(mid) - 0.65], t: `${Math.round(N * p / 100)}명`, c: 'ink', anchor: 'middle' }); a -= span; }); return out; })()],
      info: N => `전체 ${N}명: 버스 35% → ${N} × 0.35 = <b>${Math.round(N * 0.35)}명</b>, 걸어서 30% → ${Math.round(N * 0.3)}명, 자전거 20%(중심각 72°) → ${Math.round(N * 0.2)}명, 기타 15% → ${Math.round(N * 0.15)}명. 원 모양은 그대로인데 사람 수는 바뀐다.`,
      caption: '같은 원그래프라도 전체 수가 다르면 실제 사람 수가 다르다. 전체 수를 곱해야 실제 크기가 나온다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['band-pie-graph']);
