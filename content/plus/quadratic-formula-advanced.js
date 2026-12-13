// 보강 2: 근의 공식 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r2 = v => Math.round(v * 100) / 100;
  // 그림 영역 308 × 196 px, x 범위 15.7 · y 범위 10 → 정사각형이 정사각형으로 보인다
  const W = 15.7, H = 10, PX = 308 / W;
  const box = (x0, y0, x1, y1, col) => { const out = []; const n = Math.max(2, Math.round((x1 - x0) * 3)); for (let k = 0; k < n; k++) { const x = x0 + (x1 - x0) * (k + 0.5) / n; out.push({ seg: [[x, y0], [x, y1]], c: col, w: PX * (x1 - x0) / n + 0.6 }); } out.push({ seg: [[x0, y0], [x1, y0]], c: 'ink', w: 1.2 }, { seg: [[x1, y0], [x1, y1]], c: 'ink', w: 1.2 }, { seg: [[x1, y1], [x0, y1]], c: 'ink', w: 1.2 }, { seg: [[x0, y1], [x0, y0]], c: 'ink', w: 1.2 }); return out; };
  const BL = 'rgba(99,102,241,0.30)', OR = 'rgba(245,158,11,0.35)', RD = 'rgba(239,68,68,0.45)';
  const G = [
    {
      x: [0, W], y: [0, H], xt: [], yt: [], xl: '', yl: '',
      slider: { label: 'x의 계수 b', min: 2, max: 12, step: 2, def: 10, fmt: v => String(v) },
      items: b => { const x = 3, h = b / 2, s = 1; const X0 = 1, Y0 = H - 0.4; const sx = v => X0 + v * s * 1.0, sy = v => Y0 - v * s; return [
        ...box(sx(0), sy(x), sx(x), sy(0), BL),
        ...box(sx(x), sy(x), sx(x + h), sy(0), OR),
        ...box(sx(0), sy(x + h), sx(x), sy(x), OR),
        ...box(sx(x), sy(x + h), sx(x + h), sy(x), RD),
        { text: [sx(x / 2), sy(x / 2) - 0.15], t: 'x²', c: 'ink', anchor: 'middle' },
        { text: [sx(x + h / 2), sy(x / 2) - 0.15], t: `${h}x`, c: 'ink', anchor: 'middle' },
        { text: [sx(x / 2), sy(x + h / 2) - 0.15], t: `${h}x`, c: 'ink', anchor: 'middle' },
        { text: [sx(x + h / 2), sy(x + h / 2) - 0.15], t: `${h * h}`, c: 'bad', anchor: 'middle' },
        { text: [sx(x + h) + 0.4, sy(x + h) + 0.3], t: `한 변 x + ${h}`, c: 'ink', anchor: 'start' }
      ]; },
      info: b => { const h = b / 2, c = 9 + 3 * b; return `x² + ${b}x = ${c}: 직사각형 ${b}x를 ${h}x 두 개로 나눠 붙이면 빈 모서리는 ${h} × ${h} = <b>${h * h}</b>. (x + ${h})² = ${c} + ${h * h} = ${c + h * h} = ${3 + h}² → x = <b>3</b>`; },
      caption: '파랑: x², 주황: 반으로 나눈 직사각형 두 개, 빨강: 채워 넣을 빈 모서리 (b/2)². 그림은 x = 3인 경우.'
    },
    {
      x: [-7, 4], y: [-40, 20], xt: [-6, -4, -2, 0, 2, 4], yt: [-40, -20, 0, 20], xl: '', yl: '',
      slider: { label: 'x² 앞의 수 a', min: 0.5, max: 4, step: 0.5, def: 2, fmt: v => String(v) },
      items: a => [
        { fn: x => (x - 1) * (x + 5), c: 'brand', w: 2, dash: true },
        { fn: x => a * (x - 1) * (x + 5), c: 'warn', w: 2.4 },
        { pt: [1, 0], c: 'bad', label: '1', pos: 'se' },
        { pt: [-5, 0], c: 'bad', label: '−5', pos: 'sw' }
      ],
      info: a => `${a}x² + ${r2(4 * a)}x − ${r2(5 * a)} = 0 (주황)을 ${a}로 나누면 x² + 4x − 5 = 0 (파랑 점선). 곡선 모양은 달라도 x축과 만나는 점(근) <b>1, −5</b>는 그대로다.`,
      caption: '주황: a(x − 1)(x + 5), 파랑 점선: a로 나눈 x² + 4x − 5. 양변을 같은 수로 나눠도 근은 변하지 않는다.'
    },
    {
      x: [-7, 4], y: [-18, 12], xt: [-6, -4, -2, 0, 2, 4], yt: [-15, -10, -5, 0, 5, 10], xl: '', yl: '',
      slider: { label: 'x의 계수 b', min: 0, max: 8, step: 1, def: 4, fmt: v => String(v) },
      items: b => { const vx = -b / 2, vy = -5 - b * b / 4, k = Math.sqrt(5 + b * b / 4); return [
        { fn: x => x * x + b * x - 5, c: 'brand', w: 2.4 },
        { seg: [[vx, vy], [vx, 12]], c: 'faint', w: 1, dash: true },
        { seg: [[vx - k, 0], [vx + k, 0]], c: 'warn', w: 3 },
        { pt: [vx, vy], c: 'bad', label: `(${r2(vx)}, ${r2(vy)})`, pos: 'se' },
        { pt: [vx + k, 0], c: 'warn', label: '', pos: 'ne' },
        { pt: [vx - k, 0], c: 'warn', label: '', pos: 'nw' }
      ]; },
      info: b => { const h = b / 2, k2 = 5 + h * h; return `x² + ${b}x = 5에 (${h})² = ${r2(h * h)}을 더하면 (x + ${h})² = ${r2(k2)}. 꼭짓점 x = −${h}에서 좌우로 √${r2(k2)} = <b>${r2(Math.sqrt(k2))}</b>씩 떨어진 곳이 두 근 (${r2(-h + Math.sqrt(k2))}, ${r2(-h - Math.sqrt(k2))})`; },
      caption: '파랑: y = x² + bx − 5, 회색 점선: 대칭축 x = −b/2, 주황 막대: 두 근 사이(대칭축에서 좌우로 같은 거리).'
    },
    {
      x: [-3, 5], y: [-5, 10], xt: [-2, 0, 2, 4], yt: [-4, 0, 4, 8], xl: '', yl: '',
      slider: { label: '상수항 c', min: -5, max: 4, step: 0.5, def: -3, fmt: v => String(v) },
      items: c => { const D = 4 - 4 * c, out = [{ fn: x => x * x - 2 * x + c, c: 'brand', w: 2.4 }, { seg: [[1, -5], [1, 10]], c: 'faint', w: 1, dash: true }]; if (D >= 0) { const s = Math.sqrt(D) / 2; out.push({ pt: [1 + s, 0], c: 'bad', label: r2(1 + s) + '', pos: 'se' }, { pt: [1 - s, 0], c: 'bad', label: r2(1 - s) + '', pos: 'sw' }); } else out.push({ text: [1.2, c - 1 + 1.6], t: '실근 없음', c: 'bad', anchor: 'start' }); return out; },
      info: c => { const D = 4 - 4 * c; return `x² − 2x + ${c} = 0: a = 1, b = −2, c = ${c}. b² − 4ac = 4 − 4 × ${c} = <b>${r2(D)}</b> → ${D > 0 ? `x = (2 ± √${r2(D)}) ÷ 2 = <b>${r2(1 + Math.sqrt(D) / 2)}, ${r2(1 - Math.sqrt(D) / 2)}</b>` : D === 0 ? 'x = 1 (중근)' : '√ 안이 음수 — 실수인 근이 없다'}`; },
      caption: '파랑: y = x² − 2x + c. 두 근은 대칭축 x = 1(= −b/2a)에서 좌우로 √(b² − 4ac)/2a만큼 떨어져 있다.'
    }
  ];
  G.forEach((g, i) => { if (U.derivation[i]) U.derivation[i].graph = g; });
})(window.UNITS && window.UNITS['quadratic-formula']);
