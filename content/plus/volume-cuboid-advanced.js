// 보강 2: 직육면체의 부피와 겉넓이 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const L = (a, b, c, w, dash) => ({ seg: [a, b], c, w: w || 1.4, dash });
  // 비스듬히 본 직육면체: 가로 x, 깊이 y, 높이 z
  const S = 1.3, DX = 0.6, DY = 0.45, OX = 1.6, OY = 0.8;
  const P = (x, y, z) => [OX + x * S + y * DX, OY + z * S + y * DY];
  const box = (a, b, h, c, w, dash) => [
    L(P(0, 0, 0), P(a, 0, 0), c, w, dash), L(P(a, 0, 0), P(a, 0, h), c, w, dash), L(P(a, 0, h), P(0, 0, h), c, w, dash), L(P(0, 0, h), P(0, 0, 0), c, w, dash),
    L(P(0, 0, h), P(0, b, h), c, w, dash), L(P(0, b, h), P(a, b, h), c, w, dash), L(P(a, b, h), P(a, 0, h), c, w, dash),
    L(P(a, 0, 0), P(a, b, 0), c, w, dash), L(P(a, b, 0), P(a, b, h), c, w, dash)
  ];
  const cubes = (a, b, n) => {
    const o = [];
    for (let t = 0.12; t < n * S; t += 0.24) o.push(L([P(0, 0, 0)[0], OY + t], [P(a, 0, 0)[0], OY + t], 'rgba(99,102,241,0.22)', 5));
    for (let yy = 0.05; yy < b; yy += 0.1) { o.push(L(P(0, yy, n), P(a, yy, n), 'rgba(99,102,241,0.35)', 2.4)); o.push(L(P(a, yy, 0), P(a, yy, n), 'rgba(99,102,241,0.12)', 2.4)); }
    for (let i = 1; i < a; i++) { o.push(L(P(i, 0, 0), P(i, 0, n), 'brand', 0.8)); o.push(L(P(i, 0, n), P(i, b, n), 'brand', 0.8)); }
    for (let k = 1; k < n; k++) { o.push(L(P(0, 0, k), P(a, 0, k), 'brand', 0.8)); o.push(L(P(a, 0, k), P(a, b, k), 'brand', 0.8)); }
    for (let j = 1; j < b; j++) { o.push(L(P(0, j, n), P(a, j, n), 'brand', 0.8)); o.push(L(P(a, j, 0), P(a, j, n), 'brand', 0.8)); }
    return o.concat(box(a, b, n, 'brand', 1.8));
  };
  const sq = (x, y, s, c) => [L([x, y], [x + s, y], c), L([x + s, y], [x + s, y + s], c), L([x + s, y + s], [x, y + s], c), L([x, y + s], [x, y], c)];
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '쌓은 층', min: 1, max: 5, step: 1, def: 2, fmt: v => v + '층' },
      items: n => [
        ...box(4, 3, 5, 'faint', 1, true), ...cubes(4, 3, n),
        { text: [P(2, 0, 0)[0], 0.25], t: '가로 4 cm', c: 'ink', anchor: 'middle' },
        { text: [10.3, 8.2], t: '한 층: 4 × 3 = 12개', c: 'ink', anchor: 'start' },
        { text: [10.3, 7], t: `${n}층: 12 × ${n} = ${12 * n}개`, c: 'brand', anchor: 'start' },
        { text: [10.3, 5.8], t: n < 5 ? `다 채우면 5층 → 60개` : '가득 찼다! 60 cm³', c: n < 5 ? 'faint' : 'good', anchor: 'start' }
      ],
      info: n => `쌓기나무 한 개가 1 cm³. 한 층에 가로 4개 × 세로 3개 = 12개, ${n}층이면 12 × ${n} = <b>${12 * n}개 = ${12 * n} cm³</b>. 높이 5 cm까지 채우면 4 × 3 × 5 = 60 cm³.`,
      caption: '파란 부분이 지금까지 채운 쌓기나무, 회색 점선이 직육면체(가로 4, 세로 3, 높이 5 cm) 전체.'
    },
    1: {
      x: [0, 10.5], y: [0, 130], xt: [0, 2, 4, 6, 8, 10], yt: [0, 30, 60, 90, 120], xl: '', yl: '',
      slider: { label: '높이', min: 1, max: 10, step: 1, def: 5, fmt: v => v + ' cm' },
      items: h => [
        { fn: x => 12 * x, c: 'brand', w: 2.4 },
        { fn: x => 6 * x, c: 'faint', w: 1.4, dash: true },
        { pt: [h, 12 * h], c: 'bad', label: `${12 * h} cm³`, pos: 'nw' },
        { pt: [h, 6 * h], c: 'faint', label: `${6 * h}`, pos: 'se' }
      ],
      info: h => `밑넓이 12 cm² × 높이 ${h} cm = <b>${12 * h} cm³</b>. 높이가 2배가 되면 부피도 2배. 밑넓이가 절반(6 cm², 회색 점선)이면 같은 높이에서 부피도 절반인 ${6 * h} cm³.`,
      caption: '가로축: 높이(cm), 세로축: 부피(cm³). 파랑은 밑넓이 12 cm², 회색 점선은 밑넓이 6 cm².'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '정육면체 한 변', min: 1, max: 6, step: 1, def: 3, fmt: v => v + ' cm' },
      items: a => {
        const s = 0.75 + 0.33 * a, x0 = 5.6 - 2 * s, y0 = 5 - 1.5 * s, o = [];
        const cells = [[0, 1], [1, 1], [2, 1], [3, 1], [1, 2], [1, 0]];
        cells.forEach(([i, j], k) => {
          for (let t = 0.1; t < s; t += 0.2) o.push(L([x0 + i * s, y0 + j * s + t], [x0 + (i + 1) * s, y0 + j * s + t], k % 2 ? 'rgba(99,102,241,0.18)' : 'rgba(34,197,94,0.18)', 4));
          o.push(...sq(x0 + i * s, y0 + j * s, s, 'brand'));
        });
        o.push({ text: [x0 + 1.5 * s, y0 + 1.5 * s - 0.15], t: `${a}×${a}`, c: 'ink', anchor: 'middle' });
        o.push({ text: [11.4, 7.4], t: `한 면 ${a} × ${a} = ${a * a} cm²`, c: 'ink', anchor: 'start' });
        o.push({ text: [11.4, 6.2], t: `6개 → ${6 * a * a} cm²`, c: 'bad', anchor: 'start' });
        return o;
      },
      info: a => `정육면체를 펼치면 똑같은 정사각형 6개. 한 면 ${a} × ${a} = ${a * a} cm², 겉넓이 = ${a * a} × 6 = <b>${6 * a * a} cm²</b>. 직육면체라면 마주 보는 면 세 쌍(색이 같은 면끼리)을 따로 구해 더한다.`,
      caption: '정육면체 전개도. 한 변이 길어지면 그림도 커진다. 한 변이 2배가 되면 겉넓이는 4배.'
    },
    3: {
      x: [0, 105], y: [0, 1100], xt: [0, 20, 40, 60, 80, 100], yt: [0, 250, 500, 750, 1000], xl: '', yl: '',
      slider: { label: '정육면체 한 변', min: 10, max: 100, step: 10, def: 50, fmt: v => v + ' cm' },
      items: s => [
        { fn: x => x * x * x / 1000, c: 'brand', w: 2.4 },
        { pt: [s, s * s * s / 1000], c: 'bad', label: `${s * s * s / 1000} L`, pos: s > 70 ? 'nw' : 'nw' }
      ],
      info: s => { const n = s / 10, cm3 = s * s * s; return `${s} × ${s} × ${s} = ${cm3.toLocaleString()} cm³ = <b>${(cm3 / 1000).toLocaleString()} L</b> — 우유 1 L 팩(10 cm × 10 cm × 10 cm)이 ${n} × ${n} × ${n} = ${n * n * n}개 들어간다.${s === 100 ? ' 한 변 1 m면 1 m³ = 1000 L.' : ''}`; },
      caption: '가로축: 한 변(cm), 세로축: 부피(L). 한 변이 2배가 되면 부피는 2 × 2 × 2 = 8배.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['volume-cuboid']);
