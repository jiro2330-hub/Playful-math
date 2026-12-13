// 보강 2: 일차방정식 — 빈 유도 단계에 슬라이더 그래프
(function (U) {
  if (!U) return;
  const G = {
    0: {
      x: [-1, 6], y: [-2, 14], xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 4, 8, 12], xl: '', yl: '',
      slider: { label: '넣어 볼 x', min: -1, max: 6, step: 0.5, def: 2, fmt: v => String(v) },
      items: x => [
        { fn: t => 2 * t + 1, c: 'brand', w: 2.4 },
        { seg: [[-1, 7], [6, 7]], c: 'warn', w: 1.6, dash: true },
        { seg: [[x, 0], [x, 2 * x + 1]], c: 'faint', w: 1, dash: true },
        { pt: [x, 2 * x + 1], c: 2 * x + 1 === 7 ? 'good' : 'bad', label: `${2 * x + 1}`, pos: 'nw' },
        { pt: [3, 7], c: 'good', label: '', pos: 'ne' }
      ],
      info: x => `x = ${x}: 2 × ${x} + 1 = ${2 * x + 1} ${2 * x + 1 === 7 ? '= 7 <b>참 — 해</b>' : '≠ 7 거짓'}. 파랑 선이 7과 만나는 곳은 x = 3 하나뿐.`,
      caption: '파랑: 2x + 1, 주황 점선: 7. 두 선이 만나는 x가 방정식의 해.'
    },
    2: {
      x: [0, 8], y: [-8, 36], xt: [0, 2, 4, 6, 8], yt: [0, 10, 20, 30], xl: '', yl: '',
      slider: { label: 'x', min: 0, max: 8, step: 0.5, def: 3, fmt: v => String(v) },
      items: x => [
        { fn: t => 5 * t - 7, c: 'brand', w: 2.4 },
        { fn: t => 2 * t + 8, c: 'warn', w: 2.4 },
        { fn: t => 3 * t, c: 'brand', w: 1.4, dash: true },
        { seg: [[0, 15], [8, 15]], c: 'warn', w: 1.4, dash: true },
        { seg: [[5, -8], [5, 18]], c: 'faint', w: 1, dash: true },
        { pt: [5, 18], c: 'good', label: 'x = 5', pos: 'nw' },
        { seg: [[x, 5 * x - 7], [x, 2 * x + 8]], c: 'bad', w: 2.4 }
      ],
      info: x => `x = ${x}: 5x − 7 = ${5 * x - 7}, 2x + 8 = ${2 * x + 8} (차이 ${5 * x - 7 - (2 * x + 8)}). 이항한 3x = ${3 * x}과 15의 차이도 똑같이 ${3 * x - 15} — 같은 방정식이다.`,
      caption: '실선: 5x − 7(파랑)과 2x + 8(주황), 점선: 이항한 3x(파랑)와 15(주황). 두 쌍 모두 x = 5에서 만나고, 빨간 막대(차이)도 같다.'
    },
    3: {
      x: [0, 20], y: [0, 18], xt: [0, 4, 8, 12, 16, 20], yt: [0, 5, 10, 15], xl: '', yl: '',
      slider: { label: 'x', min: 0, max: 20, step: 1, def: 6, fmt: v => String(v) },
      items: x => [
        { fn: t => t / 2 + t / 3, c: 'brand', w: 2.4 },
        { seg: [[0, 10], [20, 10]], c: 'warn', w: 1.6, dash: true },
        { pt: [12, 10], c: 'good', label: 'x = 12', pos: 'nw' },
        { pt: [x, x / 2 + x / 3], c: 'bad', label: `${Math.round((x / 2 + x / 3) * 100) / 100}`, pos: 'se' }
      ],
      info: x => `x = ${x}: x/2 + x/3 = ${Math.round((x / 2 + x / 3) * 100) / 100}. 양변에 6을 곱하면 3x + 2x = 5x = ${5 * x} vs 60 — 분수 없이 같은 비교. 해 x = <b>12</b>`,
      caption: '파랑: x/2 + x/3, 주황 점선: 10. 양변에 6을 곱해도 만나는 x(12)는 그대로다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['linear-equation']);
