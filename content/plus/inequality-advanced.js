// 보강 2: 일차부등식 — 빈 유도 단계에 슬라이더 그래프
(function (U) {
  if (!U) return;
  const G = {
    0: {
      x: [-1, 7], y: [-2, 15], xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 5, 10, 15], xl: '', yl: '',
      slider: { label: 'x', min: -1, max: 7, step: 0.5, def: 4, fmt: v => String(v) },
      items: x => [
        { seg: [[3, 0], [7, 0]], c: 'good', w: 6 },
        { fn: t => 2 * t + 1, c: 'brand', w: 2.4 },
        { seg: [[-1, 7], [7, 7]], c: 'warn', w: 1.6, dash: true },
        { pt: [3, 0], c: 'good', label: '3 제외', pos: 'sw' },
        { pt: [x, 2 * x + 1], c: 2 * x + 1 > 7 ? 'good' : 'bad', label: `${2 * x + 1}`, pos: 'nw' }
      ],
      info: x => `x = ${x}: 2 × ${x} + 1 = ${2 * x + 1} ${2 * x + 1 > 7 ? '> 7 <b>참</b>' : '> 7 <b>거짓</b>'}. 파랑 선이 주황 점선(7)보다 위에 있는 x 전체 — x > 3(3은 포함 안 함)이 해.`,
      caption: '파랑: y = 2x + 1, 주황 점선: y = 7. 초록 띠(x축 위): 해 x > 3.'
    },
    1: {
      x: [0, 16], y: [-6, 16], xt: [0, 5, 10, 15], yt: [-5, 0, 5, 10, 15], xl: '', yl: '',
      slider: { label: '양변에 더하는 수 c', min: -5, max: 8, step: 1, def: 0, fmt: v => (v >= 0 ? '+' : '') + v },
      items: c => [
        { fn: t => t - 4 + c, c: 'brand', w: 2.4 },
        { seg: [[0, 6 + c], [16, 6 + c]], c: 'warn', w: 2, dash: true },
        { seg: [[0, -6], [10, -6]], c: 'good', w: 6 },
        { seg: [[10, -6], [10, 6 + c]], c: 'faint', w: 1, dash: true },
        { pt: [10, 6 + c], c: 'bad', label: 'x = 10', pos: 'nw' }
      ],
      info: c => `(x − 4) ${c >= 0 ? '+' : '−'} ${Math.abs(c)} ≤ 6 ${c >= 0 ? '+' : '−'} ${Math.abs(c)}: 두 선이 함께 ${Math.abs(c)}만큼 ${c >= 0 ? '올라가도' : '내려가도'} 만나는 곳은 그대로 x = 10 → 해 <b>x ≤ 10</b>`,
      caption: '파랑: 왼쪽 x − 4 + c, 주황 점선: 오른쪽 6 + c. 양변에 같은 수를 더하면 둘 다 같이 움직여 해(초록 띠)가 바뀌지 않는다.'
    },
    3: {
      x: [-2, 8], y: [-14, 12], xt: [-2, 0, 2, 4, 6, 8], yt: [-10, -5, 0, 5, 10], xl: '', yl: '',
      slider: { label: '검산할 x', min: -2, max: 8, step: 0.5, def: 1, fmt: v => String(v) },
      items: x => [
        { fn: t => 5 - 3 * t, c: 'brand', w: 2.4 },
        { fn: t => 2 * t - 10, c: 'warn', w: 2.4 },
        { seg: [[-2, -12.5], [3, -12.5]], c: 'good', w: 6 },
        { pt: [3, -12.5], c: 'good', label: '3 포함', pos: 'ne' },
        { seg: [[x, 5 - 3 * x], [x, 2 * x - 10]], c: 5 - 3 * x >= 2 * x - 10 ? 'good' : 'bad', w: 2.4 }
      ],
      info: x => `x = ${x}: 5 − 3x = ${5 - 3 * x}, 2x − 10 = ${2 * x - 10} → ${5 - 3 * x} ≥ ${2 * x - 10} <b>${5 - 3 * x >= 2 * x - 10 ? '참' : '거짓'}</b>. 파랑이 주황보다 위(또는 같은)인 곳: x ≤ 3.`,
      caption: '파랑: 5 − 3x, 주황: 2x − 10. 만나는 x = 3을 포함(●)하고 그 왼쪽(초록 띠)이 해. 세로 막대: 고른 x에서 두 값의 차이.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['inequality']);
