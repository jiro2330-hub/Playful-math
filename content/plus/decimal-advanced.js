// 보강 2: 소수 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const PX = 308 / 15.7;
  const cell = (x, y, s, col) => ({ seg: [[x + s / 2, y + 0.04], [x + s / 2, y + s - 0.04]], c: col, w: PX * s - 2 });
  const fr = (n, d) => { const g = (a, b) => (b ? g(b, a % b) : a); const k = g(n, d); return `${n / k}/${d / k}`; };
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: 'mm 칸 수', min: 0, max: 10, step: 1, def: 7, fmt: v => v + ' mm' },
      items: m => { const x0 = 2.35, L = 11, y = 5, out = [{ seg: [[x0, y], [x0 + L, y]], c: 'ink', w: 2 }]; for (let k = 0; k <= 10; k++) out.push({ seg: [[x0 + L * k / 10, y], [x0 + L * k / 10, y + (k % 10 === 0 ? 1.4 : k === 5 ? 1 : 0.7)]], c: 'ink', w: 1.6 }); if (m > 0) out.push({ seg: [[x0, y - 0.6], [x0 + L * m / 10, y - 0.6]], c: 'bad', w: 8 }); out.push({ text: [x0, y + 2], t: '0 cm', c: 'ink', anchor: 'middle' }, { text: [x0 + L, y + 2], t: '1 cm', c: 'ink', anchor: 'middle' }, { text: [x0 + L * m / 20 + 0.01, y - 1.8], t: `${m} mm = ${m / 10} cm`, c: 'bad', anchor: 'middle' }); return out; },
      info: m => `1 cm를 10칸으로 나눈 한 칸 = 1 mm = 0.1 cm. ${m}칸이면 <b>${m / 10} cm</b>${m === 10 ? ' — 10칸이면 다시 1 cm' : ''}.`,
      caption: '자의 1 cm를 확대한 그림. 빨간 막대가 mm 칸 수만큼 늘어난다.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '0.01 칸 수', min: 0, max: 100, step: 1, def: 47, fmt: v => (v / 100).toFixed(2) },
      items: n => { const s = 0.82, x0 = 3.75, y0 = 0.9, out = []; for (let k = 0; k < 100; k++) { const col = Math.floor(k / 10), row = k % 10; out.push(cell(x0 + col * s, y0 + row * s, s, k < n ? (col < Math.floor(n / 10) ? 'rgba(99,102,241,0.65)' : 'rgba(245,158,11,0.75)') : 'rgba(148,163,184,0.18)')); } return out; },
      info: n => `큰 정사각형 전체 = 1. 세로줄 하나 = 0.1, 작은 칸 하나 = 0.01. 0.1이 <b>${Math.floor(n / 10)}개</b>(파랑), 0.01이 <b>${n % 10}개</b>(주황) → <b>${(n / 100).toFixed(2)}</b>`,
      caption: '1을 100칸으로 나눈 판. 꽉 찬 세로줄(0.1)과 남은 낱칸(0.01)을 센다.'
    },
    2: {
      x: [-0.05, 1.05], y: [-1, 2], xt: [0, 0.25, 0.5, 0.75, 1], yt: [], xl: '', yl: '',
      slider: { label: '분수', min: 0, max: 7, step: 1, def: 1, fmt: v => ['1/2', '1/4', '3/4', '1/5', '2/5', '1/8', '3/8', '7/8'][v] },
      items: k => { const [n, d] = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [1, 8], [3, 8], [7, 8]][k], v = n / d, out = [{ seg: [[0, 0], [1, 0]], c: 'ink', w: 2.4 }]; for (let i = 0; i <= d; i++) out.push({ seg: [[i / d, -0.15], [i / d, 0.15]], c: 'brand', w: 1.6 }); out.push({ seg: [[0, 0.5], [v, 0.5]], c: 'bad', w: 8 }); out.push({ text: [v, 1.1], t: `${n}/${d} = ${v}`, c: 'bad', anchor: 'middle' }); return out; },
      info: k => { const [n, d] = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [1, 8], [3, 8], [7, 8]][k], v = n / d, m = Math.round(v * 1000); return `${n}/${d}: 분모를 10, 100, 1000으로 만들면 ${m % 10 ? `${m}/1000` : m % 100 ? `${m / 10}/100` : `${m / 100}/10`} → <b>${v}</b>. 같은 자리에 있는 같은 수다.`; },
      caption: '0부터 1까지 수직선. 파란 눈금은 분모만큼 똑같이 나눈 자리, 빨간 막대는 그 분수 = 소수의 크기.'
    },
    3: {
      x: [0, 4.3], y: [-0.5, 3], xt: [0, 1, 2, 3, 4], yt: [], xl: '', yl: '',
      slider: { label: '더하는 수', min: 0.05, max: 2.5, step: 0.05, def: 0.25, fmt: v => v.toFixed(2) },
      items: b => [
        { seg: [[0, 2], [1.5, 2]], c: 'rgba(99,102,241,0.7)', w: 16 }, { text: [0.75, 2.5], t: '1.5', c: 'brand', anchor: 'middle' },
        { seg: [[1.5, 1], [1.5 + b, 1]], c: 'rgba(245,158,11,0.8)', w: 16 }, { text: [1.5 + b / 2, 0.35], t: b.toFixed(2), c: 'warn', anchor: 'middle' },
        { seg: [[1.5 + b, 0.6], [1.5 + b, 2.4]], c: 'bad', w: 1.4, dash: true },
        { pt: [1.5 + b, 0], c: 'bad', label: (1.5 + b).toFixed(2), pos: 'ne' }
      ],
      info: b => `1.50 + ${b.toFixed(2)} = <b>${(1.5 + b).toFixed(2)}</b>. 소수점을 맞춰 1.50으로 쓰면 0.1의 자리끼리, 0.01의 자리끼리 더해진다. (끝자리를 맞추면 1.5 + 0.${Math.round(b * 100) % 100 < 10 ? '0' + Math.round(b * 100) % 100 : Math.round(b * 100) % 100}을 잘못 더하게 된다.)`,
      caption: '수직선에서 1.5(파랑) 뒤에 더하는 수(주황)를 이어 붙인다. 끝이 가리키는 곳이 합.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['decimal']);
