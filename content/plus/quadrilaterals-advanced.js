// 보강 2: 사각형의 성질 — 빈 유도 단계에 슬라이더 그래프 (x 범위 15.7 · y 범위 10 → 실제 비율)
(function (U) {
  if (!U) return;
  const R = d => d * Math.PI / 180;
  const poly = (P, c, w) => P.map((p, i) => ({ seg: [p, P[(i + 1) % P.length]], c, w }));
  // 평행사변형: 밑변 a, 옆변 b, ∠B = θ(아래 왼쪽 꼭짓점 B)
  const para = (a, b, th, ox, oy) => { const dx = b * Math.cos(R(th)), dy = b * Math.sin(R(th)); return { B: [ox, oy], C: [ox + a, oy], D: [ox + a + dx, oy + dy], A: [ox + dx, oy + dy] }; };
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '∠B', min: 30, max: 150, step: 5, def: 70, fmt: v => v + '°' },
      items: th => { const { A, B, C, D } = para(8, 5, th, 3.6 - Math.min(0, 5 * Math.cos(R(th))) * 0.5, 2.2); return [
        ...poly([A, B, C, D], 'brand', 2.4),
        { text: [A[0] - 0.2, A[1] + 0.4], t: `A ${180 - th}°`, c: 'warn', anchor: 'end' },
        { text: [B[0] - 0.2, B[1] - 0.8], t: `B ${th}°`, c: 'bad', anchor: 'end' },
        { text: [C[0] + 0.2, C[1] - 0.8], t: `C ${180 - th}°`, c: 'warn', anchor: 'start' },
        { text: [D[0] + 0.2, D[1] + 0.4], t: `D ${th}°`, c: 'bad', anchor: 'start' }
      ]; },
      info: th => `∠B = ${th}° → ∠A = 180° − ${th}° = <b>${180 - th}°</b>, ∠C = ∠A = ${180 - th}°, ∠D = ∠B = ${th}°. 네 각의 합 2 × (${th} + ${180 - th}) = 360°.`,
      caption: '변 길이 8, 5인 평행사변형을 기울여 본다. 마주 보는 각은 같고(같은 색), 이웃한 두 각은 합이 180°.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '기울기 ∠B', min: 35, max: 145, step: 5, def: 60, fmt: v => v + '°' },
      items: th => { const { A, B, C, D } = para(7, 5.5, th, 4.2 - Math.min(0, 5.5 * Math.cos(R(th))) * 0.6, 1.6); const O = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2]; const L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) * 1; return [
        ...poly([A, B, C, D], 'brand', 2.2),
        { seg: [A, O], c: 'bad', w: 2.4 }, { seg: [O, C], c: 'bad', w: 2.4, dash: true },
        { seg: [B, O], c: 'warn', w: 2.4 }, { seg: [O, D], c: 'warn', w: 2.4, dash: true },
        { pt: O, c: 'ink', label: 'O', pos: 'se' },
        { text: [A[0] - 0.2, A[1] + 0.3], t: 'A', c: 'ink', anchor: 'end' }, { text: [B[0] - 0.2, B[1] - 0.6], t: 'B', c: 'ink', anchor: 'end' },
        { text: [C[0] + 0.2, C[1] - 0.6], t: 'C', c: 'ink', anchor: 'start' }, { text: [D[0] + 0.2, D[1] + 0.3], t: 'D', c: 'ink', anchor: 'start' }
      ]; },
      info: th => { const { A, B, C, D } = para(7, 5.5, th, 0, 0); const O = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2]; const L = (p, q) => Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) * 100) / 100; return `OA = ${L(O, A)}, OC = ${L(O, C)} (같다), OB = ${L(O, B)}, OD = ${L(O, D)} (같다). 대각선 AC = ${L(A, C)}, BD = ${L(B, D)} — ${th === 90 ? '직사각형이라 두 대각선도 같다' : '두 대각선 길이는 다르다'}.`; },
      caption: '빨강: 대각선 AC(실선 OA, 점선 OC), 주황: 대각선 BD. 어떻게 기울여도 O는 두 대각선의 한가운데.'
    },
    3: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '가로 대각선 d₁', min: 2, max: 12, step: 1, def: 6, fmt: v => String(v) },
      items: d1 => { const cx = 7.85, cy = 5, h = 4; const P = [[cx - d1 / 2, cy], [cx, cy + h], [cx + d1 / 2, cy], [cx, cy - h]]; return [
        ...poly([[cx - d1 / 2, cy - h], [cx + d1 / 2, cy - h], [cx + d1 / 2, cy + h], [cx - d1 / 2, cy + h]], 'faint', 1.2),
        ...poly(P, 'brand', 2.6),
        { seg: [P[0], P[2]], c: 'bad', w: 1.8 }, { seg: [P[1], P[3]], c: 'warn', w: 1.8 },
        { text: [cx + d1 / 4, cy - 0.7], t: `d₁ = ${d1}`, c: 'bad', anchor: 'middle' },
        { text: [cx + 0.25, cy + h / 2], t: 'd₂ = 8', c: 'warn', anchor: 'start' }
      ]; },
      info: d1 => `대각선 ${d1}, 8인 마름모: 넓이 ${d1} × 8 ÷ 2 = <b>${d1 * 4}</b> — 둘레의 직사각형(${d1} × 8 = ${d1 * 8})의 딱 절반. 한 변 = √(${d1 / 2}² + 4²) = ${Math.round(Math.hypot(d1 / 2, 4) * 100) / 100}.`,
      caption: '파랑: 마름모, 회색: 대각선으로 만든 직사각형. 두 대각선이 수직이라 네 귀퉁이 삼각형이 마름모 속 네 삼각형과 똑같다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['quadrilaterals']);
