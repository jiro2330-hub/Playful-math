// 보강 2: 적분 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r3 = v => Math.round(v * 1000) / 1000;
  const r2 = v => Math.round(v * 100) / 100;
  const right = n => (n + 1) * (2 * n + 1) / (6 * n * n);
  const left = n => (n - 1) * (2 * n - 1) / (6 * n * n);
  const FILL = 'rgba(99,102,241,0.28)', FILL2 = 'rgba(245,158,11,0.30)';
  // 그림 영역 가로 308 px 기준으로 막대 두께(px)를 맞춘다
  const barW = (dx, span) => Math.max(1, 308 * dx / span - 1);
  const shade = (f, a, b, span, col) => { const out = [], N = 60; for (let k = 0; k < N; k++) { const x = a + (b - a) * (k + 0.5) / N; out.push({ seg: [[x, 0], [x, f(x)]], c: col, w: barW((b - a) / N, span) + 1 }); } return out; };

  const G = [
    {
      x: [0, 1.1], y: [0, 1.15], xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 0.25, 0.5, 0.75, 1], xl: 'x', yl: '',
      slider: { label: '막대 수 n', min: 1, max: 40, step: 1, def: 4, fmt: v => v + '개' },
      items: n => { const out = []; for (let i = 1; i <= n; i++) { const xr = i / n, xm = (i - 0.5) / n, h = xr * xr; out.push({ seg: [[xm, 0], [xm, h]], c: FILL, w: barW(1 / n, 1.1) }); if (n <= 20) out.push({ seg: [[xr - 1 / n, h], [xr, h]], c: 'warn', w: 1.4 }); } out.push({ fn: x => (x > 1 ? NaN : x * x), c: 'brand', w: 2.4 }); out.push({ text: [0.06, 1.05], t: `S = ${r3(right(n))}`, c: 'bad', anchor: 'start' }); return out; },
      info: n => `n = ${n}: 막대 넓이 합 S<sub>${n}</sub> = ${n + 1} × ${2 * n + 1} ÷ ${6 * n * n} = <b>${r3(right(n))}</b> (진짜 넓이 1/3과의 차이 ${r3(right(n) - 1 / 3)})`,
      caption: '파랑: y = x², 연한 막대: 오른쪽 끝 높이로 세운 막대. 막대가 가늘수록 곡선 위로 삐져나온 부분이 줄어든다.'
    },
    {
      x: [0, 50], y: [0, 0.8], xt: [1, 10, 20, 30, 40, 50], yt: [0, 0.2, 0.4, 0.6, 0.8], xl: '', yl: '',
      slider: { label: '막대 수 n', min: 1, max: 50, step: 1, def: 10, fmt: v => v + '개' },
      items: n => [
        { seg: [[0, 1 / 3], [50, 1 / 3]], c: 'faint', w: 1.2, dash: true },
        { fn: x => (x < 1 ? NaN : right(x)), c: 'brand', w: 2.2 },
        { fn: x => (x < 1 ? NaN : left(x)), c: 'warn', w: 2, dash: true },
        { pt: [n, right(n)], c: 'bad', label: `${r3(right(n))}`, pos: 'ne' },
        { pt: [n, left(n)], c: 'warn', label: `${r3(left(n))}`, pos: 'se' },
        { text: [45, 0.42], t: '1/3', c: 'ink', anchor: 'end' }
      ],
      info: n => `n = ${n}: 오른쪽 끝 막대 <b>${r3(right(n))}</b>, 왼쪽 끝 막대 <b>${r3(left(n))}</b> — 진짜 넓이 1/3은 언제나 두 값 사이, 둘의 차이는 1/n = ${r3(1 / n)}`,
      caption: '가로축: 막대 수 n, 세로축: 막대 넓이 합. 파랑: 오른쪽 끝(크게 어림), 주황 점선: 왼쪽 끝(작게 어림). 둘 다 1/3로 모인다.'
    },
    {
      x: [0, 2.1], y: [0, 4.4], xt: [0, 0.5, 1, 1.5, 2], yt: [0, 1, 2, 3, 4], xl: 'x', yl: '',
      slider: { label: '오른쪽 끝 x', min: 0.1, max: 2, step: 0.05, def: 1.2, fmt: v => v.toFixed(2) },
      items: X => [
        ...shade(x => x * x, 0, X, 2.1, FILL),
        { seg: [[X, 0], [X, X * X]], c: 'brand', w: 1.2, dash: true },
        { seg: [[X, 0], [Math.min(X + 0.08, 2.1), 0]], c: 'bad', w: 4 },
        { fn: x => x * x, c: 'brand', w: 2.4 },
        { fn: x => x * x * x / 3, c: 'warn', w: 2.2, dash: true },
        { pt: [X, X * X * X / 3], c: 'warn', label: `A = ${r2(X * X * X / 3)}`, pos: 'se' },
        { text: [2.05, 4.1], t: 'y = x²', c: 'brand', anchor: 'end' },
        { text: [2.05, 0.45], t: 'A(x) = x³/3', c: 'warn', anchor: 'end' }
      ],
      info: X => `x = ${X.toFixed(2)}: 칠한 넓이 A = ${X.toFixed(2)}³ ÷ 3 = <b>${r3(X * X * X / 3)}</b>. x를 조금(h) 늘리면 넓이는 높이 ${r2(X * X)}인 띠만큼 는다 → A′(x) = <b>${r2(X * X)}</b> = x²`,
      caption: '파랑: y = x², 칠한 부분: 0부터 x까지의 넓이, 주황 점선: 넓이 함수 A(x) = x³/3. 빨간 띠는 x를 조금 늘릴 때 더해지는 부분.'
    },
    {
      x: [0, 4.2], y: [0, 17], xt: [0, 1, 2, 3, 4], yt: [0, 4, 8, 12, 16], xl: 'x', yl: '',
      slider: { label: '위끝 b', min: 1, max: 4, step: 0.1, def: 3, fmt: v => v.toFixed(1) },
      items: b => [
        ...shade(x => 2 * x, 1, b, 4.2, FILL2),
        { fn: x => 2 * x, c: 'warn', w: 2.2 },
        { fn: x => x * x, c: 'brand', w: 2.4 },
        { seg: [[1, 1], [b, 1]], c: 'faint', w: 1, dash: true },
        { seg: [[b, 1], [b, b * b]], c: 'bad', w: 3 },
        { pt: [1, 1], c: 'brand', label: 'F(1) = 1', pos: 'se' },
        { pt: [b, b * b], c: 'bad', label: `F(b) = ${r2(b * b)}`, pos: 'nw' },
        { text: [4.15, 5.6], t: 'f = 2x', c: 'warn', anchor: 'end' },
        { text: [4.15, 15], t: 'F = x²', c: 'brand', anchor: 'end' }
      ],
      info: b => `∫₁^${b.toFixed(1)} 2x dx: 주황 칠한 넓이 = 사다리꼴 (2 + ${r2(2 * b)}) × ${r2(b - 1)} ÷ 2 = <b>${r2((2 + 2 * b) * (b - 1) / 2)}</b>, F(b) − F(1) = ${r2(b * b)} − 1 = <b>${r2(b * b - 1)}</b>`,
      caption: '주황: f(x) = 2x와 1부터 b까지 칠한 넓이, 파랑: 원시함수 F(x) = x². 빨간 세로 막대(F(b) − F(1))의 길이가 칠한 넓이와 같다.'
    }
  ];
  G.forEach((g, i) => { if (U.derivation[i]) U.derivation[i].graph = g; });
})(window.UNITS && window.UNITS['integral']);
