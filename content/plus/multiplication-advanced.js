// 보강 2: 곱셈 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const PX = 308 / 15.7;
  const cellv = (x, y, w, h, col) => ({ seg: [[x + w / 2, y + 0.04], [x + w / 2, y + h - 0.04]], c: col, w: Math.max(1, PX * w - 2) });
  const G = {
    0: {
      x: [-1, 26], y: [-1.5, 3], xt: [0, 3, 6, 9, 12, 15, 18, 21, 24], yt: [], xl: '', yl: '',
      slider: { label: '봉지 수', min: 1, max: 8, step: 1, def: 4, fmt: v => v + '봉지' },
      items: n => { const out = [{ seg: [[0, 0], [25, 0]], c: 'ink', w: 1.6 }]; for (let k = 0; k < n; k++) { out.push({ seg: [[3 * k + 0.1, 0.9 + (k % 2) * 0.6], [3 * k + 2.9, 0.9 + (k % 2) * 0.6]], c: k % 2 ? 'warn' : 'brand', w: 8 }); } out.push({ pt: [3 * n, 0], c: 'bad', label: `${3 * n}`, pos: 'se' }); return out; },
      info: n => `3개씩 ${n}봉지: ${Array(n).fill(3).join(' + ')} = <b>${3 * n}</b> = 3 × ${n}. 같은 수를 여러 번 더하는 것을 곱셈으로 짧게 쓴다.`,
      caption: '수직선 위에 3칸짜리 막대(봉지 하나)를 이어 붙인다. 끝이 가리키는 수가 곱.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '줄 수', min: 1, max: 7, step: 1, def: 4, fmt: v => v + '줄' },
      items: r => { const out = []; for (let i = 0; i < r; i++) for (let j = 0; j < 3; j++) out.push({ pt: [1 + j * 1.1, 8.8 - i * 1.15], c: 'brand', label: '', pos: 'ne' }); for (let i = 0; i < 3; i++) for (let j = 0; j < r; j++) out.push({ pt: [7.5 + j * 1.1, 8.8 - i * 1.15], c: 'warn', label: '', pos: 'ne' }); out.push({ text: [2.1, 8.2 - r * 1.15], t: `3 × ${r}`, c: 'brand', anchor: 'middle' }, { text: [7.5 + (r - 1) * 0.55, 4.6], t: `${r} × 3`, c: 'warn', anchor: 'middle' }); return out; },
      info: r => `가로 3개씩 ${r}줄(파랑) = 3 × ${r} = ${3 * r}, 돌려서 가로 ${r}개씩 3줄(주황) = ${r} × 3 = ${3 * r}. 개수가 같으니 <b>3 × ${r} = ${r} × 3</b>.`,
      caption: '같은 바둑돌 배열을 90° 돌려 놓았다. 곱하는 순서를 바꿔도 개수는 그대로.'
    },
    2: {
      x: [0, 10], y: [0, 88], xt: [1, 2, 3, 4, 5, 6, 7, 8, 9], yt: [0, 20, 40, 60, 80], xl: '', yl: '',
      slider: { label: '단', min: 2, max: 9, step: 1, def: 7, fmt: v => v + '단' },
      items: k => { const out = []; for (let m = 1; m <= 9; m++) { out.push({ seg: [[m, 0], [m, k * m]], c: 'rgba(99,102,241,0.5)', w: 14 }); out.push({ text: [m, k * m + 2], t: String(k * m), c: 'ink', anchor: 'middle' }); } out.push({ seg: [[7, k * 7], [8, k * 7]], c: 'bad', w: 1.4, dash: true }, { seg: [[8, k * 7], [8, k * 8]], c: 'bad', w: 2.4 }, { text: [8.3, k * 7.5], t: `+${k}`, c: 'bad', anchor: 'start' }); return out; },
      info: k => `${k}단: ${k}, ${2 * k}, ${3 * k}, …, ${9 * k} — 막대가 ${k}씩 높아진다. ${k} × 8이 생각 안 나면 ${k} × 7 = ${7 * k}에 ${k}를 더해 <b>${8 * k}</b>.${k === 9 ? ' 9단은 10배 하고 빼기: 9 × 6 = 60 − 6.' : ''}`,
      caption: '가로축: 곱하는 수 1~9, 막대: 곱. 계단처럼 일정하게 올라간다(빨강: 7번째에서 8번째로 +단).'
    },
    3: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '곱하는 수', min: 1, max: 9, step: 1, def: 4, fmt: v => '× ' + v },
      items: n => { const s = 0.5, x0 = 1.5, y0 = 1, h = n * s * 1.6; return [
        cellv(x0, y0, 20 * s, h, 'rgba(99,102,241,0.45)'), cellv(x0 + 20 * s, y0, 3 * s, h, 'rgba(245,158,11,0.55)'),
        { text: [x0 + 10 * s, y0 + h + 0.5], t: '20', c: 'brand', anchor: 'middle' }, { text: [x0 + 21.5 * s, y0 + h + 0.5], t: '3', c: 'warn', anchor: 'middle' },
        { text: [x0 - 0.2, y0 + h / 2 - 0.2], t: String(n), c: 'ink', anchor: 'end' },
        { text: [x0 + 10 * s, y0 + h / 2 - 0.2], t: `20 × ${n} = ${20 * n}`, c: 'ink', anchor: 'middle' },
        { text: [x0 + 21.5 * s, y0 + h + 1.4], t: `3 × ${n} = ${3 * n}`, c: 'warn', anchor: 'middle' }
      ]; },
      info: n => `23 × ${n}: 가로를 20과 3으로 나눠 20 × ${n} = ${20 * n}, 3 × ${n} = ${3 * n} → 더해서 <b>${23 * n}</b>. (자리끼리 이어 붙인 "${2 * n}${3 * n}"은 틀린 답)`,
      caption: '가로 23, 세로(곱하는 수)인 직사각형을 20과 3으로 나눴다. 두 조각의 넓이를 더하면 곱.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['multiplication']);
