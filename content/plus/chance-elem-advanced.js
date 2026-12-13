// 보강 2: 가능성(초등 확률) — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const R = d => d * Math.PI / 180;
  const words = p => p === 0 ? '불가능하다' : p < 0.35 ? '~아닐 것 같다' : p < 0.65 ? (p === 0.5 ? '반반이다' : '반반쯤') : p < 1 ? '~일 것 같다' : '확실하다';
  const FLIP = (() => { let s = 1213 >>> 0; const h = [0]; let c = 0; for (let i = 1; i <= 1000; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; if (s / 4294967296 < 0.5) c++; h.push(c); } return h; })();
  const G = {
    0: {
      x: [-0.1, 1.1], y: [-1, 1.6], xt: [0, 0.5, 1], yt: [], xl: '', yl: '',
      slider: { label: '가능성', min: 0, max: 1, step: 0.05, def: 0.5, fmt: v => v.toFixed(2) },
      items: p => [
        { seg: [[0, 0], [1, 0]], c: 'ink', w: 3 },
        ...[[0, '불가능'], [0.5, '반반'], [1, '확실']].map(([x, t]) => ({ text: [x, -0.45], t, c: 'ink', anchor: 'middle' })),
        { pt: [p, 0], c: 'bad', label: '', pos: 'ne' },
        { text: [p, 0.55], t: words(p), c: 'bad', anchor: 'middle' }
      ],
      info: p => `가능성 ${p.toFixed(2)} → "${words(p)}". 0은 절대 안 일어남, 1은 반드시 일어남, 1/2은 반반.`,
      caption: '말로 하는 가능성을 0부터 1까지의 수직선 위에 놓는다.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '빨간 구슬 수', min: 0, max: 10, step: 1, def: 3, fmt: v => v + '개' },
      items: r => { const out = [], n = r + 5; for (let k = 0; k < n; k++) { const col = k % 5, row = Math.floor(k / 5); out.push({ pt: [4.5 + col * 1.6, 7.5 - row * 1.6], c: k < r ? 'bad' : 'brand', label: '', pos: 'ne' }); } out.push({ text: [7.85, 1.5], t: `빨강을 꺼낼 가능성 ${r}/${n}`, c: 'bad', anchor: 'middle' }); return out; },
      info: r => `주머니에 빨강 ${r}개, 파랑 5개 → 모두 ${r + 5}개. 빨강일 가능성 = ${r} ÷ ${r + 5} = <b>${r}/${r + 5}</b> (약 ${Math.round(r / (r + 5) * 100)}%)`,
      caption: '분모 = 주머니 속 구슬 전체, 분자 = 그중 빨간 구슬.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '빨간 칸 수 (8칸 중)', min: 0, max: 8, step: 1, def: 2, fmt: v => v + '칸' },
      items: k => { const out = []; for (let d = 0; d < 360; d += 1.5) { const t = R(90 - d - 0.75), sec = Math.floor(d / 45); out.push({ seg: [[7.85, 5], [7.85 + 4.3 * Math.cos(t), 5 + 4.3 * Math.sin(t)]], c: sec < k ? 'rgba(239,68,68,0.7)' : 'rgba(148,163,184,0.35)', w: 3.4 }); } for (let s = 0; s < 8; s++) { const t = R(90 - 45 * s); out.push({ seg: [[7.85, 5], [7.85 + 4.3 * Math.cos(t), 5 + 4.3 * Math.sin(t)]], c: 'ink', w: 1.2 }); } return out; },
      info: k => `빨강 ${k}/8 = <b>${k / 8 * 100}%</b>, 빨강이 아닐 가능성 ${8 - k}/8 = <b>${(8 - k) / 8 * 100}%</b>. 둘을 더하면 언제나 1(100%).`,
      caption: '8칸 회전판. 빨간 칸이 많을수록 빨강에 멈출 가능성이 크다.'
    },
    3: {
      x: [0, 1000], y: [0, 1], xt: [0, 250, 500, 750, 1000], yt: [0, 0.25, 0.5, 0.75, 1], xl: '', yl: '',
      slider: { label: '던진 횟수', min: 10, max: 1000, step: 10, def: 10, fmt: v => v + '번' },
      items: n => [
        { fn: t => (t < 10 ? NaN : FLIP[Math.round(t)] / Math.round(t)), c: 'brand', w: 1.8 },
        { seg: [[0, 0.5], [1000, 0.5]], c: 'warn', w: 1.6, dash: true },
        { pt: [n, FLIP[n] / n], c: 'bad', label: `${Math.round(FLIP[n] / n * 100)}%`, pos: 'ne' }
      ],
      info: n => `${n}번 던져 앞면 <b>${FLIP[n]}번</b> → ${Math.round(FLIP[n] / n * 1000) / 10}%. 적게 던지면 들쭉날쭉, 많이 던질수록 50%에 가까워진다(같은 모의실험을 늘 다시 보여 줌).`,
      caption: '가로축: 던진 횟수, 세로축: 앞면이 나온 비율. 주황 점선 = 1/2.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['chance-elem']);
