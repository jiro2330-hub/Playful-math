// 보강 2: 베이즈 정리 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r1 = v => Math.round(v * 10) / 10;
  const ppv = (p, se, fp) => se * p / (se * p + fp * (1 - p));
  const G = [
    {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '유병률', min: 1, max: 20, step: 1, def: 1, fmt: v => v + '%' },
      items: p => { const out = []; for (let k = 0; k < 100; k++) { const i = k % 10, j = Math.floor(k / 10); out.push({ pt: [3.6 + i * 0.95, 9.3 - j * 0.95], c: k < p ? 'bad' : 'brand', label: '', pos: 'ne' }); } out.push({ text: [13.6, 5.2], t: '● = 100명', c: 'ink', anchor: 'start' }); return out; },
      info: p => `1만 명, 유병률 ${p}%: 환자 10000 × ${p / 100} = <b>${p * 100}명</b>(빨강 ${p}칸), 건강 <b>${10000 - p * 100}명</b>(파랑 ${100 - p}칸)`,
      caption: '점 하나가 100명. 유병률 1%면 100칸 중 1칸만 환자다 — 건강한 사람이 압도적으로 많다는 것이 출발점.'
    },
    {
      x: [0, 3], y: [-120, 1050], xt: [], yt: [0, 250, 500, 750, 1000], xl: '', yl: '',
      slider: { label: '위양성률(건강한데 양성)', min: 0.1, max: 10, step: 0.1, def: 1, fmt: v => v.toFixed(1) + '%' },
      items: f => { const tp = 99, fp = 9900 * f / 100; return [
        { seg: [[0.85, 0], [0.85, tp]], c: 'rgba(239,68,68,0.6)', w: 56 },
        { seg: [[2.15, 0], [2.15, fp]], c: 'rgba(245,158,11,0.6)', w: 56 },
        { text: [0.85, tp + 25], t: `${tp}명`, c: 'bad', anchor: 'middle' },
        { text: [2.15, fp + 25], t: `${Math.round(fp)}명`, c: 'warn', anchor: 'middle' },
        { text: [0.85, -75], t: '환자 중 양성', c: 'ink', anchor: 'middle' },
        { text: [2.15, -75], t: '건강한데 양성', c: 'ink', anchor: 'middle' }
      ]; },
      info: f => `진짜 양성 100 × 0.99 = <b>99명</b>, 가짜 양성 9900 × ${(f / 100).toFixed(3)} = <b>${r1(9900 * f / 100)}명</b> — 위양성률이 ${r1(9900 * f / 100 / 99 * 100) / 100 >= 1 ? '1%만 넘어도 가짜가 진짜보다 많다' : '아주 낮아야 진짜가 더 많다'}`,
      caption: '유병률 1%, 민감도 99%로 1만 명을 검사할 때. 빨강: 진짜 양성, 주황: 가짜 양성. 건강한 사람이 99배 많아서 작은 위양성률도 큰 수가 된다.'
    },
    {
      x: [0, 20], y: [0, 100], xt: [0, 5, 10, 15, 20], yt: [0, 25, 50, 75, 100], xl: '', yl: '',
      slider: { label: '유병률', min: 0.2, max: 20, step: 0.2, def: 1, fmt: v => v.toFixed(1) + '%' },
      items: p => [
        { fn: x => (x <= 0 ? NaN : 100 * ppv(x / 100, 0.99, 0.01)), c: 'brand', w: 2.4 },
        { fn: x => (x <= 0 ? NaN : 100 * ppv(x / 100, 0.9, 0.05)), c: 'warn', w: 2, dash: true },
        { seg: [[0, 50], [20, 50]], c: 'faint', w: 1, dash: true },
        { pt: [p, 100 * ppv(p / 100, 0.99, 0.01)], c: 'bad', label: `${r1(100 * ppv(p / 100, 0.99, 0.01))}%`, pos: 'se' }
      ],
      info: p => `유병률 ${p.toFixed(1)}%: 양성인 사람 중 진짜 환자 = 99 × ${p.toFixed(1)} ÷ (99 × ${p.toFixed(1)} + 1 × ${r1(100 - p)}) = <b>${r1(100 * ppv(p / 100, 0.99, 0.01))}%</b> (민감도 90%·위양성 5% 검사라면 ${r1(100 * ppv(p / 100, 0.9, 0.05))}%)`,
      caption: '가로축: 유병률(%), 세로축: 양성일 때 진짜 환자일 확률(%). 파랑: 민감도 99%·위양성 1%, 주황 점선: 민감도 90%·위양성 5%. 드문 병일수록 양성의 의미가 약하다.'
    },
    {
      x: [0, 5], y: [-14, 110], xt: [], yt: [0, 25, 50, 75, 100], xl: '', yl: '',
      slider: { label: '처음 유병률', min: 0.1, max: 10, step: 0.1, def: 1, fmt: v => v.toFixed(1) + '%' },
      items: p => { const out = []; let q = p / 100; for (let k = 0; k < 4; k++) { const x = 0.9 + k * 1.1; out.push({ seg: [[x, 0], [x, 100 * q]], c: k ? 'rgba(99,102,241,0.6)' : 'rgba(148,163,184,0.7)', w: 44 }); out.push({ text: [x, 100 * q + 5], t: `${100 * q > 99.5 ? (100 * q).toFixed(2) : r1(100 * q)}%`, c: k ? 'brand' : 'ink', anchor: 'middle' }); out.push({ text: [x, -10], t: k ? `양성 ${k}번` : '검사 전', c: 'ink', anchor: 'middle' }); q = ppv(q, 0.99, 0.01); } return out; },
      info: p => { let q = p / 100; const a = [r1(100 * q)]; for (let k = 0; k < 3; k++) { q = ppv(q, 0.99, 0.01); a.push(100 * q > 99.5 ? (100 * q).toFixed(2) : r1(100 * q)); } return `처음 ${p.toFixed(1)}% → 양성 1번 <b>${a[1]}%</b> → 2번 <b>${a[2]}%</b> → 3번 <b>${a[3]}%</b>. 앞의 결과(사후확률)를 다음 검사의 사전확률로 넣어 같은 공식을 되풀이한다.`; },
      caption: '민감도 99%·위양성 1% 검사를 서로 독립적으로 거듭할 때. 그래서 병원은 첫 양성 뒤에 다른 검사로 한 번 더 확인한다.'
    }
  ];
  G.forEach((g, i) => { if (U.derivation[i]) U.derivation[i].graph = g; });
})(window.UNITS && window.UNITS['bayes']);
