// 보강 2: 분수의 뜻 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const PX = 308 / 15.7;
  const g = (a, b) => (b ? g(b, a % b) : a);
  const cellv = (x, y, w, h, col) => ({ seg: [[x + w / 2, y + 0.05], [x + w / 2, y + h - 0.05]], c: col, w: PX * w - 3 });
  const BL = 'rgba(99,102,241,0.65)', OR = 'rgba(245,158,11,0.75)', GY = 'rgba(148,163,184,0.2)';
  const COL = ['rgba(239,68,68,0.6)', 'rgba(99,102,241,0.6)', 'rgba(34,197,94,0.6)', 'rgba(245,158,11,0.7)', 'rgba(168,85,247,0.6)', 'rgba(20,184,166,0.6)'];
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '먹은 칸', min: 0, max: 12, step: 1, def: 5, fmt: v => v + '칸' },
      items: k => { const out = []; for (let i = 0; i < 12; i++) { const c = i % 4, r = Math.floor(i / 4); out.push(cellv(3.85 + c * 2, 6.2 - r * 2, 2, 2, i < k ? OR : 'rgba(120,72,40,0.55)')); } out.push({ text: [7.85, 0.9], t: `먹은 양 ${k}/12, 남은 양 ${12 - k}/12`, c: 'bad', anchor: 'middle' }); return out; },
      info: k => `똑같은 12칸 중 ${k}칸 → <b>${k}/12</b>${g(k, 12) > 1 && k ? ` (= ${k / g(k, 12)}/${12 / g(k, 12)})` : ''}. 남은 것 ${12 - k}/12.`,
      caption: '초콜릿 한 판 = 똑같은 크기 12칸. 주황이 먹은 칸.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '나눠 먹는 사람', min: 2, max: 6, step: 1, def: 5, fmt: v => v + '명' },
      items: n => { const out = [], W = 11, x0 = 2.6; [6.8, 3.8].forEach((y, b) => { for (let k = 0; k < n; k++) { const a = x0 + W * k / n; out.push({ seg: [[a + 0.03, y], [a + W / n - 0.03, y]], c: COL[k], w: 30 }); } out.push({ text: [x0 - 0.2, y - 0.15], t: `빵 ${b + 1}`, c: 'ink', anchor: 'end' }); }); out.push({ text: [7.85, 1.3], t: `한 사람 몫: 2 ÷ ${n} = 2/${n}개`, c: 'bad', anchor: 'middle' }); return out; },
      info: n => `빵 2개를 각각 ${n}조각으로 자르면, 한 사람은 빵마다 1조각씩 같은 색 2조각 → <b>2/${n}개</b> = 2 ÷ ${n}.`,
      caption: '같은 색 조각이 한 사람 몫. 나눗셈 2 ÷ n의 답이 분수 2/n.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '분모', min: 2, max: 10, step: 1, def: 3, fmt: v => '1/' + v },
      items: n => { const out = [], W = 11, x0 = 3.2; [2, 3, 4, 5, 6, 8, 10].forEach((d, i) => { const y = 9 - i * 1.25; out.push({ seg: [[x0, y], [x0 + W, y]], c: GY, w: 18 }); out.push({ seg: [[x0, y], [x0 + W / d, y]], c: d === n ? 'rgba(239,68,68,0.7)' : BL, w: 18 }); out.push({ text: [x0 - 0.2, y - 0.15], t: `1/${d}`, c: d === n ? 'bad' : 'ink', anchor: 'end' }); }); if (![2, 3, 4, 5, 6, 8, 10].includes(n)) { const y = 0.4; out.push({ seg: [[x0, y], [x0 + W / n, y]], c: 'rgba(239,68,68,0.7)', w: 18 }); out.push({ text: [x0 - 0.2, y - 0.15], t: `1/${n}`, c: 'bad', anchor: 'end' }); } return out; },
      info: n => `분자가 1로 같을 때: 분모가 클수록 더 잘게 자른 조각이라 작다. 1/${n}은 1/${n - 1 || 1}보다 작고 1/${n + 1}보다 크다. 그래서 1/3 > 1/5.`,
      caption: '막대 전체가 1. 1/2부터 1/10까지 한 조각의 길이. 빨강이 지금 고른 분수.'
    },
    3: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '1/4 조각 수', min: 1, max: 15, step: 1, def: 7, fmt: v => v + '/4' },
      items: k => { const out = [], W = 3, x0 = 1.2; for (let b = 0; b < 4; b++) for (let q = 0; q < 4; q++) { const i = b * 4 + q, x = x0 + b * (W + 0.5) + q * W / 4; out.push(cellv(x, 4, W / 4, 2.5, i < k ? (Math.floor(i / 4) < Math.floor(k / 4) ? BL : OR) : GY)); } const w = Math.floor(k / 4), r = k % 4; out.push({ text: [7.85, 8], t: `${k}/4 = ${w ? w + (r ? `과 ${r}/4` : '') : `${r}/4`}`, c: 'bad', anchor: 'middle' }); return out; },
      info: k => { const w = Math.floor(k / 4), r = k % 4; return `1/4 조각 ${k}개 = <b>${k}/4</b>(가분수). 4조각씩 묶으면 ${w}판(파랑)${r ? `과 ${r}조각(주황)` : ''} → <b>${w ? w + (r ? `과 ${r}/4` : '') : `${r}/4`}</b>(대분수). ${k} ÷ 4 = ${w} … ${r}.`; },
      caption: '사각형 하나가 1판(4조각). 꽉 찬 판은 파랑, 남은 조각은 주황.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['fraction-basic']);
