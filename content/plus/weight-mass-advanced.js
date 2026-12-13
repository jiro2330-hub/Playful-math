// 보강 2: 무게와 질량 — 빈 유도 단계에 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r1 = v => Math.round(v * 10) / 10;
  const R = d => d * Math.PI / 180;
  const PL = [['달', 1.6], ['화성', 3.7], ['지구', 9.8], ['목성', 24.8]];
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '서 있는 곳', min: 0, max: 345, step: 15, def: 60, fmt: v => v + '°' },
      items: a => { const cx = 7.85, cy = 5, r = 3.2, out = []; for (let k = 0; k < 60; k++) { const t1 = 2 * Math.PI * k / 60, t2 = 2 * Math.PI * (k + 1) / 60; out.push({ seg: [[cx + r * Math.cos(t1), cy + r * Math.sin(t1)], [cx + r * Math.cos(t2), cy + r * Math.sin(t2)]], c: 'brand', w: 2.2 }); } const px = cx + (r + 0.9) * Math.cos(R(a)), py = cy + (r + 0.9) * Math.sin(R(a)), fx = cx + (r + 0.05) * Math.cos(R(a)), fy = cy + (r + 0.05) * Math.sin(R(a)); out.push({ seg: [[fx, fy], [px, py]], c: 'ink', w: 3 }); out.push({ pt: [px, py], c: 'ink', label: '', pos: 'ne' }); const ex = cx + 1.0 * Math.cos(R(a)), ey = cy + 1.0 * Math.sin(R(a)); out.push({ seg: [[px, py], [ex, ey]], c: 'bad', w: 2, dash: true }); out.push({ pt: [cx, cy], c: 'bad', label: '중심', pos: 'se' }); return out; },
      info: a => `지구 어디에 서 있든(지금 ${a}°) 중력은 빨간 점선처럼 지구 중심을 향한다. 그래서 "아래"는 곳마다 다른 방향이지만 모두 발밑이다.`,
      caption: '파랑: 지구, 검정: 서 있는 사람, 빨간 점선: 중력의 방향(지구 중심).'
    },
    2: {
      x: [0, 5], y: [-260, 1600], xt: [], yt: [0, 400, 800, 1200, 1600], xl: '', yl: '',
      slider: { label: '질량 m', min: 10, max: 60, step: 5, def: 60, fmt: v => v + ' kg' },
      items: m => { const out = []; PL.forEach(([n, g], i) => { const x = 0.8 + i * 1.15; out.push({ seg: [[x, 0], [x, m * g]], c: n === '지구' ? 'rgba(99,102,241,0.7)' : 'rgba(245,158,11,0.6)', w: 34 }); out.push({ text: [x, m * g + 55], t: `${Math.round(m * g)} N`, c: 'ink', anchor: 'middle' }); out.push({ text: [x, -150], t: n, c: 'ink', anchor: 'middle' }); }); return out; },
      info: m => `질량 ${m} kg은 어디서나 ${m} kg. 무게만 g에 따라: 달 ${r1(m * 1.6)} N, 화성 ${r1(m * 3.7)} N, 지구 <b>${r1(m * 9.8)} N</b>, 목성 ${r1(m * 24.8)} N.`,
      caption: '세로축: 무게(N). 같은 질량을 곳마다 다른 g(달 1.6, 화성 3.7, 지구 9.8, 목성 24.8 N/kg)로 곱한 값.'
    },
    3: {
      x: [0, 26], y: [0, 26], xt: [0, 5, 10, 15, 20, 25], yt: [0, 5, 10, 15, 20, 25], xl: '', yl: '',
      slider: { label: '그곳의 g', min: 1, max: 25, step: 0.1, def: 9.8, fmt: v => v.toFixed(1) + ' N/kg' },
      items: g => [
        { fn: x => x, c: 'brand', w: 2.4 },
        { seg: [[0, 1], [26, 1]], c: 'warn', w: 2.4 },
        ...PL.map(([n, gg]) => ({ seg: [[gg, 0], [gg, 25]], c: 'faint', w: 0.8, dash: true })),
        ...PL.map(([n, gg]) => ({ text: [n === '목성' ? gg - 0.3 : gg + 0.3, 24], t: n, c: 'ink', anchor: n === '목성' ? 'end' : 'start' })),
        { pt: [g, g], c: 'bad', label: `용수철 ${r1(g)} N`, pos: 'nw' },
        { pt: [g, 1], c: 'warn', label: '접시 1 kg', pos: 'ne' }
      ],
      info: g => `질량 1 kg 물체, g = ${g.toFixed(1)}: 용수철저울 눈금 <b>${r1(g)} N</b>(g에 비례), 윗접시저울은 언제나 <b>1 kg</b> 추와 수평(양쪽에 같은 g).`,
      caption: '가로축: 그곳의 g(N/kg). 파랑: 용수철저울 눈금(N) — 무게를 잰다. 주황: 윗접시저울 결과(kg) — 질량을 잰다. 세로 점선: 달·화성·지구·목성.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['weight-mass']);
