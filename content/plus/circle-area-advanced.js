// 보강 2: 원주율과 원의 넓이 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r2 = v => Math.round(v * 100) / 100;
  const circ = (cx, cy, r, c, w) => { const o = []; for (let k = 0; k < 60; k++) { const a = 2 * Math.PI * k / 60, b = 2 * Math.PI * (k + 1) / 60; o.push({ seg: [[cx + r * Math.cos(a), cy + r * Math.sin(a)], [cx + r * Math.cos(b), cy + r * Math.sin(b)]], c, w }); } return o; };
  const G = {
    0: {
      x: [0, 32], y: [0, 100], xt: [0, 10, 20, 30], yt: [0, 25, 50, 75, 100], xl: '지름 (cm)', yl: '',
      slider: { label: '지름', min: 1, max: 30, step: 1, def: 10, fmt: v => v + ' cm' },
      items: d => [
        { fn: x => 3.14 * x, c: 'brand', w: 2.4 },
        { fn: x => 3 * x, c: 'faint', w: 1, dash: true },
        { pt: [d, 3.14 * d], c: 'bad', label: `둘레 ${r2(3.14 * d)}`, pos: 'nw' }
      ],
      info: d => `지름 ${d} cm인 원의 둘레 ≈ ${r2(3.14 * d)} cm → 둘레 ÷ 지름 = ${r2(3.14 * d)} ÷ ${d} = <b>3.14</b>. 원이 크든 작든 같은 값.`,
      caption: '세로축: 둘레(cm). 모든 원이 기울기 3.14인 한 직선 위에 있다. 회색 점선은 "지름의 3배"(조금 모자람).'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '굴린 바퀴', min: 0, max: 1, step: 0.05, def: 0.5, fmt: v => Math.round(v * 100) + '%' },
      items: t => { const r = 2, L = 2 * Math.PI * r, x0 = 1.5, cx = x0 + L * t, cy = 2 + r, a = -2 * Math.PI * t - Math.PI / 2; return [
        { seg: [[0.5, 2], [15.2, 2]], c: 'ink', w: 2 },
        { seg: [[x0, 2], [cx, 2]], c: 'bad', w: 5 },
        { seg: [[cx, 2], [x0 + L, 2]], c: 'faint', w: 1, dash: true },
        ...circ(cx, cy, r, 'brand', 2.4),
        { seg: [[cx, cy], [cx + r * Math.cos(a), cy + r * Math.sin(a)]], c: 'bad', w: 2 },
        { text: [x0 + L / 2, 1.1], t: '한 바퀴 = 지름 4 × 3.14 = 12.56', c: 'ink', anchor: 'middle' }
      ]; },
      info: t => `지름 4칸 굴렁쇠를 ${Math.round(t * 100)}% 굴리면 ${r2(4 * 3.14 * t)}칸 앞으로 간다. 한 바퀴면 4 × 3.14 = <b>12.56칸</b> — 원주 = 지름 × 3.14.`,
      caption: '바퀴가 한 바퀴 구르면 둘레만큼 앞으로 간다. 빨간 선분이 지금까지 간 거리.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '조각 수', min: 2, max: 6, step: 1, def: 3, fmt: v => Math.pow(2, v) + '조각' },
      items: k => { const n = Math.pow(2, k), r = 3, w = 2 * Math.PI * r / n, x0 = 3.2, y0 = 2.5, out = []; for (let i = 0; i < n; i++) { const up = i % 2 === 0, xl = x0 + (i * w) / 2, xm = xl + w / 2, xr = xl + w; const tip = up ? [xm, y0 + r] : [xm, y0]; const base = up ? y0 : y0 + r; if (up) out.push({ seg: [[xl, base], tip], c: 'brand', w: 1.4 }, { seg: [tip, [xr, base]], c: 'brand', w: 1.4 }, { seg: [[xl, base], [xr, base]], c: 'warn', w: 2.2 }); else out.push({ seg: [[xl, base], tip], c: 'brand', w: 1.4 }, { seg: [tip, [xr, base]], c: 'brand', w: 1.4 }, { seg: [[xl, base], [xr, base]], c: 'warn', w: 2.2 }); } out.push({ text: [x0 + Math.PI * r / 2, y0 - 0.8], t: `가로 ≈ 반지름 × 3.14 = ${r2(3 * 3.14)}`, c: 'warn', anchor: 'middle' }); out.push({ text: [x0 - 0.3, y0 + r / 2], t: '세로 3', c: 'ink', anchor: 'end' }); return out; },
      info: k => `반지름 3인 원을 ${Math.pow(2, k)}조각으로 잘라 엇갈려 붙였다. 조각이 많을수록 가장자리(주황)가 펴져 가로 3 × 3.14 = ${r2(9.42)}, 세로 3인 직사각형에 가까워진다.`,
      caption: '피자 조각을 위아래로 엇갈려 붙인 모습(조각은 삼각형으로 그렸다). 주황: 원래 둥근 테두리 — 위아래에 반씩.'
    },
    3: {
      x: [0, 21], y: [0, 1300], xt: [0, 5, 10, 15, 20], yt: [0, 300, 600, 900, 1200], xl: '반지름 (cm)', yl: '',
      slider: { label: '반지름', min: 1, max: 20, step: 1, def: 5, fmt: v => v + ' cm' },
      items: r => [
        { fn: x => 3.14 * x * x, c: 'brand', w: 2.4 },
        { pt: [r, 3.14 * r * r], c: 'bad', label: `${r2(3.14 * r * r)}`, pos: 'nw' },
        ...(2 * r <= 20 ? [{ pt: [2 * r, 3.14 * 4 * r * r], c: 'warn', label: `${r2(3.14 * 4 * r * r)} (4배)`, pos: 'nw' }] : [])
      ],
      info: r => `반지름 ${r} cm: ${r} × ${r} × 3.14 = <b>${r2(3.14 * r * r)} cm²</b>.${2 * r <= 20 ? ` 반지름을 2배(${2 * r} cm)로 하면 ${r2(3.14 * 4 * r * r)} cm² — 4배.` : ''}`,
      caption: '세로축: 넓이(cm²). 반지름 × 반지름이라 직선이 아니라 점점 가파르게 커진다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['circle-area']);
