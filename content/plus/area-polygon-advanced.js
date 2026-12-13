// 보강 2: 다각형의 넓이 — 유도 단계 슬라이더 그래프 (x 15.7 · y 10, 한 칸 = 1 cm)
(function (U) {
  if (!U) return;
  const PX = 308 / 15.7;
  const poly = (P, c, w, dash) => P.map((p, i) => ({ seg: [p, P[(i + 1) % P.length]], c, w, dash }));
  // 다각형 칠하기: 세로 띠로 y 범위 계산
  const fill = (P, col, x0, x1) => { const out = [], N = Math.max(8, Math.round((x1 - x0) * 4)); for (let k = 0; k < N; k++) { const x = x0 + (x1 - x0) * (k + 0.5) / N, ys = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if ((p[0] - x) * (q[0] - x) <= 0 && p[0] !== q[0]) ys.push(p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0])); }); if (ys.length >= 2) out.push({ seg: [[x, Math.min(...ys)], [x, Math.max(...ys)]], c: col, w: PX * (x1 - x0) / N + 0.6 }); } return out; };
  const grid = () => { const o = []; for (let x = 1; x <= 15; x++) o.push({ seg: [[x, 0.5], [x, 9.5]], c: 'rgba(148,163,184,0.25)', w: 0.8 }); for (let y = 1; y <= 9; y++) o.push({ seg: [[0.5, y], [15.2, y]], c: 'rgba(148,163,184,0.25)', w: 0.8 }); return o; };
  const BL = 'rgba(99,102,241,0.30)', OR = 'rgba(245,158,11,0.40)';
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '가로', min: 1, max: 12, step: 1, def: 6, fmt: v => v + ' cm' },
      items: a => { const out = [...grid(), ...fill([[2, 2], [2 + a, 2], [2 + a, 6], [2, 6]], BL, 2, 2 + a), ...poly([[2, 2], [2 + a, 2], [2 + a, 6], [2, 6]], 'brand', 2.4)]; for (let x = 3; x < 2 + a; x++) out.push({ seg: [[x, 2], [x, 6]], c: 'brand', w: 0.8 }); for (let y = 3; y < 6; y++) out.push({ seg: [[2, y], [2 + a, y]], c: 'brand', w: 0.8 }); out.push({ text: [2 + a / 2, 1.2], t: `가로 ${a}`, c: 'ink', anchor: 'middle' }, { text: [1.6, 4], t: '세로 4', c: 'ink', anchor: 'end' }); return out; },
      info: a => `한 줄에 ${a}칸씩 4줄 → ${a} × 4 = <b>${4 * a} cm²</b>. 둘레는 (${a} + 4) × 2 = ${2 * (a + 4)} cm — 넓이와 다른 값.`,
      caption: '1 cm × 1 cm 칸(1 cm²)이 몇 개 들어가는지 세면 넓이. "몇 개씩 몇 줄"이라 곱셈.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '기울기(위쪽이 밀린 칸)', min: 0, max: 5, step: 0.5, def: 3, fmt: v => v + '칸' },
      items: s => { const x0 = 1.5, b = 8, h = 5, y0 = 2; const P = [[x0, y0], [x0 + b, y0], [x0 + b + s, y0 + h], [x0 + s, y0 + h]]; const tri = [[x0, y0], [x0 + s, y0], [x0 + s, y0 + h]]; const moved = tri.map(p => [p[0] + b, p[1]]); return [
        ...grid(), ...fill(P, BL, x0, x0 + b + s), ...poly(P, 'brand', 2.4),
        ...(s > 0 ? [...fill(tri, 'rgba(239,68,68,0.35)', x0, x0 + s), { seg: [[x0 + s, y0], [x0 + s, y0 + h]], c: 'bad', w: 1.6, dash: true }, ...poly(moved, 'bad', 1.6, true)] : []),
        { text: [x0 + b / 2 + s / 2, 1.2], t: '밑변 8', c: 'ink', anchor: 'middle' }, { text: [x0 + b + s + 0.4, y0 + h / 2], t: '높이 5', c: 'ink', anchor: 'start' }
      ]; },
      info: s => `빨간 삼각형을 잘라 오른쪽 점선 자리로 옮기면 가로 8, 세로 5인 직사각형 → <b>40 cm²</b>. 기울기(${s}칸)와 상관없이 밑변 × 높이.`,
      caption: '왼쪽 빨간 삼각형을 오른쪽 끝(점선)에 붙이면 직사각형이 된다. 비스듬한 변의 길이는 필요 없다.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '꼭대기 위치', min: 0, max: 10, step: 1, def: 3, fmt: v => v + '칸' },
      items: t => { const x0 = 1.5, b = 10, h = 6, y0 = 2; const T = [[x0, y0], [x0 + b, y0], [x0 + t, y0 + h]]; const T2 = [[x0 + b, y0], [x0 + t + b, y0 + h], [x0 + t, y0 + h]]; return [
        ...grid(), ...fill(T, BL, x0, Math.max(x0 + b, x0 + t)), ...poly(T, 'brand', 2.4), ...poly(T2, 'warn', 1.6, true),
        { text: [x0 + b / 2, 1.2], t: '밑변 10', c: 'ink', anchor: 'middle' }
      ]; },
      info: t => `파랑 삼각형(밑변 10, 높이 6)과 뒤집은 주황 점선 삼각형을 합치면 평행사변형 10 × 6 = 60 cm². 삼각형은 그 절반 → 10 × 6 ÷ 2 = <b>30 cm²</b>. 꼭대기를 옮겨도 같다.`,
      caption: '똑같은 삼각형을 뒤집어 붙이면(주황 점선) 평행사변형. 그래서 ÷ 2.'
    },
    3: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '윗변', min: 1, max: 7, step: 1, def: 4, fmt: v => v + ' cm' },
      items: a => { const x0 = 0.8, y0 = 2.5, h = 5, b = 7, s = 1.5; const T = [[x0, y0], [x0 + b, y0], [x0 + s + a, y0 + h], [x0 + s, y0 + h]]; const T2 = [[x0 + b, y0], [x0 + b + a, y0], [x0 + s + a + b, y0 + h], [x0 + s + a, y0 + h]]; return [
        ...grid(), ...fill(T, BL, x0, x0 + b), ...poly(T, 'brand', 2.4), ...fill(T2, OR, Math.min(x0 + b, x0 + s + a), x0 + s + a + b), ...poly(T2, 'warn', 1.8, true),
        { text: [x0 + b / 2, 1.7], t: '아랫변 7', c: 'brand', anchor: 'middle' }, { text: [x0 + s + a / 2, y0 + h + 0.5], t: `윗변 ${a}`, c: 'brand', anchor: 'middle' },
        { text: [x0 + (a + b + s) / 2 + 2, 9.3], t: `합친 밑변 ${a} + 7 = ${a + 7}`, c: 'warn', anchor: 'middle' }
      ]; },
      info: a => `사다리꼴(윗변 ${a}, 아랫변 7, 높이 5) 두 개 = 밑변 ${a + 7}인 평행사변형 ${(a + 7) * 5} cm² → 하나는 (${a} + 7) × 5 ÷ 2 = <b>${(a + 7) * 5 / 2} cm²</b>`,
      caption: '파랑 사다리꼴 옆에 똑같은 것을 거꾸로(주황) 붙이면 밑변이 (윗변 + 아랫변)인 평행사변형이 된다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['area-polygon']);
