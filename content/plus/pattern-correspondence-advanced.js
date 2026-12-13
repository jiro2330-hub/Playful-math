// 보강 2: 규칙과 대응 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const PX = 308 / 15.7;
  const G = {
    0: {
      x: [0, 10.8], y: [0, 44], xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], yt: [0, 10, 20, 30, 40], xl: '', yl: '',
      slider: { label: '몇 번째 수까지', min: 1, max: 10, step: 1, def: 5, fmt: v => v + '번째' },
      items: n => { const out = []; for (let k = 1; k <= n; k++) { const v = 4 * k - 1; out.push({ pt: [k, v], c: k === n ? 'bad' : 'brand', label: String(v), pos: 'nw' }); if (k > 1) out.push({ seg: [[k - 1, v - 4], [k, v - 4]], c: 'faint', w: 1, dash: true }, { seg: [[k, v - 4], [k, v]], c: 'warn', w: 2.2 }); } return out; },
      info: n => `3, 7, 11, 15, …: 이웃한 수의 차가 늘 4(주황 계단). ${n}번째 수 = <b>${4 * n - 1}</b>. 100번째를 알려면 99번 더해야 해서 다음 단계에서 식을 만든다.`,
      caption: '가로축: 몇 번째, 세로축: 그 수. 한 칸 갈 때마다 4씩 올라간다.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '탁자 수', min: 1, max: 6, step: 1, def: 3, fmt: v => v + '개' },
      items: n => { const s = 2, x0 = 7.85 - n * s / 2, y0 = 4, out = []; for (let k = 0; k < n; k++) { out.push({ seg: [[x0 + k * s + s / 2, y0 + 0.05], [x0 + k * s + s / 2, y0 + s - 0.05]], c: 'rgba(180,120,60,0.55)', w: PX * s - 3 }); out.push({ pt: [x0 + k * s + s / 2, y0 + s + 0.6], c: 'brand', label: '', pos: 'ne' }, { pt: [x0 + k * s + s / 2, y0 - 0.6], c: 'brand', label: '', pos: 'ne' }); } out.push({ pt: [x0 - 0.6, y0 + s / 2], c: 'bad', label: '', pos: 'ne' }, { pt: [x0 + n * s + 0.6, y0 + s / 2], c: 'bad', label: '', pos: 'ne' }); out.push({ text: [7.85, 1.3], t: `탁자 ${n}개 → 의자 ${2 * n + 2}개`, c: 'ink', anchor: 'middle' }); return out; },
      info: n => `탁자 ${n}개: 위아래 의자 ${2 * n}개(파랑) + 양 끝 2개(빨강) = <b>${2 * n + 2}개</b>. 탁자가 1개 늘 때마다 의자 2개가 는다.`,
      caption: '위에서 본 탁자(갈색)와 의자(점). 양 끝 의자 2개는 탁자를 몇 개 붙이든 그대로.'
    },
    2: {
      x: [0, 24], y: [0, 66], xt: [0, 5, 10, 15, 20], yt: [0, 15, 30, 45, 60], xl: '', yl: '',
      slider: { label: '□ (탁자 수)', min: 1, max: 20, step: 1, def: 20, fmt: v => String(v) },
      items: n => [
        { fn: x => 2 * x + 2, c: 'brand', w: 2.4 },
        { fn: x => 3 * x + 1, c: 'warn', w: 1.8, dash: true },
        { pt: [n, 2 * n + 2], c: 'bad', label: `△ = ${2 * n + 2}`, pos: 'se' },
        { pt: [n, 3 * n + 1], c: 'warn', label: `${3 * n + 1}`, pos: 'nw' }
      ],
      info: n => `□ = ${n}: 의자 △ = ${n} × 2 + 2 = <b>${2 * n + 2}</b>. 성냥개비 정사각형(주황 점선)은 △ = ${n} × 3 + 1 = ${3 * n + 1}. 식이 있으면 100번째도 바로 계산한다.`,
      caption: '가로축: □(탁자 수 / 정사각형 수), 세로축: △. 파랑: △ = □ × 2 + 2(의자), 주황 점선: △ = □ × 3 + 1(성냥개비).'
    },
    3: {
      x: [0, 26], y: [0, 55], xt: [0, 5, 10, 15, 20, 25], yt: [0, 10, 20, 30, 40, 50], xl: '', yl: '',
      slider: { label: '가진 의자 수 △', min: 4, max: 52, step: 2, def: 50, fmt: v => v + '개' },
      items: c => { const n = (c - 2) / 2; return [
        { fn: x => 2 * x + 2, c: 'brand', w: 2.4 },
        { seg: [[0, c], [n, c]], c: 'warn', w: 1.6, dash: true }, { seg: [[n, c], [n, 0]], c: 'bad', w: 1.6, dash: true },
        { pt: [n, c], c: 'bad', label: `□ = ${n}`, pos: 'nw' }
      ]; },
      info: c => `△ = ${c}: □ × 2 + 2 = ${c} → 거꾸로 빼고(${c} − 2 = ${c - 2}) 나누면(÷ 2) □ = <b>${(c - 2) / 2}개</b>. 그래프에서는 세로축 ${c}에서 직선까지 가로로 간 뒤 아래로 내려온다.`,
      caption: '같은 직선 △ = □ × 2 + 2를 거꾸로 읽는다. 주황 점선(△에서 출발) → 빨간 점선(□를 읽음).'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['pattern-correspondence']);
