// 보강 2: 입체도형 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const circ = (cx, cy, r, c, w) => { const o = []; for (let k = 0; k < 48; k++) { const a = 2 * Math.PI * k / 48, b = 2 * Math.PI * (k + 1) / 48; o.push({ seg: [[cx + r * Math.cos(a), cy + r * Math.sin(a)], [cx + r * Math.cos(b), cy + r * Math.sin(b)]], c, w }); } return o; };
  const NAME = n => ['', '', '', '삼', '사', '오', '육', '칠', '팔', '구', '십'][n];
  const cnt = (f, e, v, n) => [
    { fn: f, c: 'brand', w: 2 }, { fn: e, c: 'bad', w: 2.4 }, { fn: v, c: 'good', w: 2, dash: true },
    { pt: [n, f(n)], c: 'brand', label: `면 ${f(n)}`, pos: 'se' }, { pt: [n, e(n)], c: 'bad', label: `모서리 ${e(n)}`, pos: 'nw' }, { pt: [n, v(n)], c: 'good', label: `꼭짓점 ${v(n)}`, pos: f(n) === v(n) ? 'nw' : 'nw' }
  ];
  const SOL = [['삼각기둥', 6, 9, 5], ['사각기둥', 8, 12, 6], ['오각기둥', 10, 15, 7], ['육각기둥', 12, 18, 8], ['삼각뿔', 4, 6, 4], ['사각뿔', 5, 8, 5], ['오각뿔', 6, 10, 6], ['칠각뿔', 8, 14, 8]];
  const G = {
    0: {
      x: [2.5, 10.5], y: [0, 33], xt: [3, 4, 5, 6, 7, 8, 9, 10], yt: [0, 10, 20, 30], xl: '', yl: '',
      slider: { label: '밑면', min: 3, max: 10, step: 1, def: 5, fmt: v => NAME(v) + '각형' },
      items: n => cnt(x => x + 2, x => 3 * x, x => 2 * x, n),
      info: n => `${NAME(n)}각기둥: 면 ${n} + 2 = <b>${n + 2}</b>, 모서리 3 × ${n} = <b>${3 * n}</b>, 꼭짓점 2 × ${n} = <b>${2 * n}</b>. 밑면의 변 하나마다 옆면 하나가 붙는다.`,
      caption: '가로축: 밑면의 변 수 n. 파랑 면(n + 2), 빨강 모서리(3n), 초록 점선 꼭짓점(2n). 모두 일정하게 늘어난다.'
    },
    1: {
      x: [2.5, 10.5], y: [0, 22], xt: [3, 4, 5, 6, 7, 8, 9, 10], yt: [0, 5, 10, 15, 20], xl: '', yl: '',
      slider: { label: '밑면', min: 3, max: 10, step: 1, def: 6, fmt: v => NAME(v) + '각형' },
      items: n => cnt(x => x + 1, x => 2 * x, x => x + 1, n),
      info: n => `${NAME(n)}각뿔: 면 ${n} + 1 = <b>${n + 1}</b>, 모서리 2 × ${n} = <b>${2 * n}</b>, 꼭짓점 ${n} + 1 = <b>${n + 1}</b>. 각기둥의 위 밑면이 한 점으로 모인 모양.`,
      caption: '가로축: 밑면의 변 수 n. 각뿔은 면과 꼭짓점의 수가 같다(파랑과 초록 점선이 겹친다).'
    },
    2: {
      x: [0, 5], y: [-2, 20], xt: [], yt: [0, 5, 10, 15], xl: '', yl: '',
      slider: { label: '입체도형', min: 0, max: 7, step: 1, def: 2, fmt: v => SOL[v][0] },
      items: k => { const [n, V, E, F] = SOL[k]; return [
        { seg: [[1.2, 0], [1.2, V]], c: 'rgba(34,197,94,0.6)', w: 30 }, { seg: [[2.5, 0], [2.5, E]], c: 'rgba(239,68,68,0.6)', w: 30 }, { seg: [[3.8, 0], [3.8, F]], c: 'rgba(99,102,241,0.6)', w: 30 },
        { text: [1.2, V + 0.6], t: String(V), c: 'good', anchor: 'middle' }, { text: [2.5, E + 0.6], t: String(E), c: 'bad', anchor: 'middle' }, { text: [3.8, F + 0.6], t: String(F), c: 'brand', anchor: 'middle' },
        { text: [1.2, -1.2], t: '꼭짓점', c: 'ink', anchor: 'middle' }, { text: [2.5, -1.2], t: '모서리', c: 'ink', anchor: 'middle' }, { text: [3.8, -1.2], t: '면', c: 'ink', anchor: 'middle' }
      ]; },
      info: k => { const [n, V, E, F] = SOL[k]; return `${n}: 꼭짓점 ${V} − 모서리 ${E} + 면 ${F} = <b>${V - E + F}</b>. 어떤 각기둥·각뿔이든 언제나 2.`; },
      caption: '고른 입체의 꼭짓점·모서리·면의 수. 모양이 바뀌어도 꼭짓점 − 모서리 + 면은 2.'
    },
    3: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '반지름', min: 0.5, max: 1.5, step: 0.25, def: 1, fmt: v => v * 3 + ' cm' },
      items: r => { const s = 1, L = 2 * Math.PI * r * s, h = 3.4, x0 = 7.85 - L / 2, y0 = 5 - h / 2; return [
        { seg: [[x0, y0], [x0 + L, y0]], c: 'brand', w: 2 }, { seg: [[x0 + L, y0], [x0 + L, y0 + h]], c: 'brand', w: 2 }, { seg: [[x0 + L, y0 + h], [x0, y0 + h]], c: 'brand', w: 2 }, { seg: [[x0, y0 + h], [x0, y0]], c: 'brand', w: 2 },
        ...circ(x0 + L / 2, y0 + h + r, r, 'warn', 2), ...circ(x0 + L / 2, y0 - r, r, 'warn', 2),
        { text: [x0 + L / 2, y0 + h / 2 - 0.2], t: `가로 ${Math.round(2 * 3 * r * 3.14 * 100) / 100} cm`, c: 'ink', anchor: 'middle' },
        { text: [x0 - 0.2, y0 + h / 2 - 0.2], t: '높이 5', c: 'ink', anchor: 'end' }
      ]; },
      info: r => { const R = 3 * r, C = 2 * R * 3.14; return `반지름 ${R} cm, 높이 5 cm 원기둥: 옆면을 펼치면 가로 2 × ${R} × 3.14 = ${Math.round(C * 100) / 100} cm, 세로 5 cm 직사각형 → 옆넓이 <b>${Math.round(C * 5 * 10) / 10} cm²</b>.`; },
      caption: '원기둥 전개도: 가운데 직사각형(옆면)과 위아래 원(밑면). 옆면의 가로는 밑면 원의 둘레와 같다(그림 1칸 = 3 cm).'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['solids']);
