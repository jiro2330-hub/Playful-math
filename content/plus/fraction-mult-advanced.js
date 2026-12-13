// 보강 2: 분수의 곱셈과 나눗셈 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const PX = 308 / 15.7;
  const g = (a, b) => (b ? g(b, a % b) : a);
  const red = (n, d) => { const k = g(n, d); return d / k === 1 ? `${n / k}` : `${n / k}/${d / k}`; };
  const cellv = (x, y, w, h, col) => ({ seg: [[x + w / 2, y + 0.04], [x + w / 2, y + h - 0.04]], c: col, w: Math.max(1, PX * w - 2) });
  const BL = 'rgba(99,102,241,0.6)', OR = 'rgba(245,158,11,0.7)', RD = 'rgba(239,68,68,0.6)', GY = 'rgba(148,163,184,0.2)';
  const G = {
    0: {
      x: [-0.1, 3.1], y: [-1.2, 2.5], xt: [0, 1, 2, 3], yt: [], xl: '', yl: '',
      slider: { label: '몇 번', min: 1, max: 7, step: 1, def: 3, fmt: v => '× ' + v },
      items: n => { const out = [{ seg: [[0, 0], [3, 0]], c: 'ink', w: 2 }]; for (let k = 0; k <= 15; k++) out.push({ seg: [[k / 5, -0.15], [k / 5, 0.15]], c: k % 5 ? 'faint' : 'ink', w: k % 5 ? 1 : 2 }); for (let k = 0; k < n; k++) out.push({ seg: [[0.4 * k + 0.01, 0.6 + (k % 2) * 0.5], [0.4 * (k + 1) - 0.01, 0.6 + (k % 2) * 0.5]], c: k % 2 ? 'warn' : 'brand', w: 10 }); out.push({ pt: [0.4 * n, 0], c: 'bad', label: `${2 * n}/5`, pos: 'se' }); return out; },
      info: n => `2/5를 ${n}번 이어 붙이면 1/5 조각이 2 × ${n} = ${2 * n}개 → 2/5 × ${n} = <b>${2 * n}/5</b>${2 * n >= 5 ? ` = ${Math.floor(2 * n / 5)}${2 * n % 5 ? `과 ${2 * n % 5}/5` : ''}` : ''}. 조각 크기(분모)는 그대로.`,
      caption: '수직선 0~3, 작은 눈금 = 1/5. 막대 하나가 2/5.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '가로로 칠할 칸 (4칸 중)', min: 1, max: 4, step: 1, def: 3, fmt: v => v + '/4' },
      items: a => { const out = [], S = 8, x0 = 3.85, y0 = 1; for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) { const inA = c < a, inB = r < 2; out.push(cellv(x0 + c * S / 4, y0 + r * S / 3, S / 4, S / 3, inA && inB ? RD : inA ? BL : inB ? OR : GY)); } out.push({ text: [x0 + S / 2, y0 + S + 0.5], t: `가로 ${a}/4`, c: 'brand', anchor: 'middle' }, { text: [x0 - 0.3, y0 + S / 3], t: '세로 2/3', c: 'warn', anchor: 'end' }); return out; },
      info: a => `가로 4칸 중 ${a}칸(파랑), 세로 3칸 중 2칸(주황). 겹친 칸(빨강) ${a} × 2 = ${2 * a}칸 / 전체 4 × 3 = 12칸 → ${a}/4 × 2/3 = <b>${2 * a}/12 = ${red(2 * a, 12)}</b>`,
      caption: '정사각형 = 1. 분모끼리 곱한 것이 전체 칸 수, 분자끼리 곱한 것이 겹친 칸 수.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '나누는 분수', min: 2, max: 12, step: 2, def: 6, fmt: v => '1/' + v },
      items: d => { const out = [], W = 12, x0 = 1.85; out.push({ seg: [[x0, 7], [x0 + W, 7]], c: GY, w: 26 }, { seg: [[x0, 7], [x0 + W / 2, 7]], c: BL, w: 26 }, { text: [x0 + W / 4, 6.85], t: '1/2', c: 'ink', anchor: 'middle' }); for (let k = 0; k < d; k++) { const a = x0 + W * k / d; out.push({ seg: [[a + 0.03, 4], [a + W / d - 0.03, 4]], c: k < d / 2 ? (k % 2 ? OR : RD) : GY, w: 26 }); } out.push({ text: [x0 + W / 2, 1.8], t: `1/${d}이 ${d / 2}번`, c: 'bad', anchor: 'middle' }); return out; },
      info: d => `1/2 안에 1/${d}이 몇 번 들어가나: 1/2 = ${d / 2}/${d}이니 <b>${d / 2}번</b>. 1/2 ÷ 1/${d} = 1/2 × ${d} = ${d / 2} — 뒤집어 곱한 것과 같다.`,
      caption: '위: 1/2(파랑), 아래: 같은 막대를 1/d 조각으로 자른 것. 1/2 길이까지 몇 조각이 들어가는지 센다.'
    },
    3: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '가로 (0.1 단위)', min: 1, max: 10, step: 1, def: 3, fmt: v => (v / 10).toFixed(1) },
      items: a => { const out = [], s = 0.82, x0 = 3.75, y0 = 0.9; for (let c = 0; c < 10; c++) for (let r = 0; r < 10; r++) out.push(cellv(x0 + c * s, y0 + r * s, s, s, c < a && r < 2 ? RD : c < a ? 'rgba(99,102,241,0.25)' : r < 2 ? 'rgba(245,158,11,0.3)' : GY)); return out; },
      info: a => `가로 ${(a / 10).toFixed(1)} × 세로 0.2: 100칸 중 ${a} × 2 = ${2 * a}칸 → <b>${(a * 2 / 100).toFixed(2)}</b>. ${a} × 2 = ${2 * a}에서 소수 자릿수 1 + 1 = 2자리만큼 소수점을 옮긴다.`,
      caption: '큰 정사각형 = 1, 작은 칸 = 0.01. 빨간 칸이 가로 × 세로(곱).'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['fraction-mult']);
