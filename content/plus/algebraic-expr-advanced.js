// 보강 2: 문자와 식 — 빈 유도 단계에 슬라이더 그래프
(function (U) {
  if (!U) return;
  const W = 15.7, PX = 308 / W;
  const box = (x0, y0, x1, y1, col) => { const out = []; const n = Math.max(2, Math.round((x1 - x0) * 3)); for (let k = 0; k < n; k++) { const x = x0 + (x1 - x0) * (k + 0.5) / n; out.push({ seg: [[x, y0], [x, y1]], c: col, w: PX * (x1 - x0) / n + 0.6 }); } out.push({ seg: [[x0, y0], [x1, y0]], c: 'ink', w: 1.2 }, { seg: [[x1, y0], [x1, y1]], c: 'ink', w: 1.2 }, { seg: [[x1, y1], [x0, y1]], c: 'ink', w: 1.2 }, { seg: [[x0, y1], [x0, y0]], c: 'ink', w: 1.2 }); return out; };
  const G = {
    0: {
      x: [0, 2100], y: [0, 11000], xt: [0, 500, 1000, 1500, 2000], yt: [0, 2500, 5000, 7500, 10000], xl: '', yl: '',
      slider: { label: '사과 한 개 값 x', min: 100, max: 2000, step: 100, def: 800, fmt: v => v + '원' },
      items: x => [
        { fn: t => 5 * t + 300, c: 'brand', w: 2.4 },
        { pt: [x, 5 * x + 300], c: 'bad', label: `${(5 * x + 300).toLocaleString('ko-KR')}원`, pos: 'nw' }
      ],
      info: x => `x = ${x}: 5 × ${x} + 300 = <b>${(5 * x + 300).toLocaleString('ko-KR')}원</b>. 사과 값이 바뀌어도 식은 5x + 300 하나로 충분하다.`,
      caption: '가로축: 사과 한 개 값 x(원), 세로축: 낼 돈(원). 식 5x + 300 하나가 모든 경우를 나타낸다.'
    },
    2: {
      x: [-4, 4], y: [-30, 32], xt: [-4, -2, 0, 2, 4], yt: [-30, -15, 0, 15, 30], xl: '', yl: '',
      slider: { label: 'x', min: -4, max: 4, step: 0.5, def: 2, fmt: v => String(v) },
      items: x => [
        { fn: t => 2 * t + 3, c: 'faint', w: 1.4, dash: true },
        { fn: t => 5 * t - 1, c: 'faint', w: 1.4, dash: true },
        { fn: t => 2 * t + 3 + 5 * t - 1, c: 'brand', w: 4 },
        { fn: t => 7 * t + 2, c: 'warn', w: 1.6, dash: true },
        { pt: [x, 7 * x + 2], c: 'bad', label: `${7 * x + 2}`, pos: 'nw' }
      ],
      info: x => `x = ${x}: (2x + 3) + (5x − 1) = ${2 * x + 3} + ${5 * x - 1} = <b>${7 * x + 2}</b>, 7x + 2 = 7 × ${x} + 2 = <b>${7 * x + 2}</b> — 어떤 x에서도 같다.`,
      caption: '회색 점선: 2x + 3과 5x − 1, 파랑 굵은 선: 둘을 더한 식, 주황 점선: 정리한 7x + 2. 두 선이 완전히 겹친다 — 정리해도 같은 식.'
    },
    3: {
      x: [0, W], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: 'x', min: 1, max: 8, step: 1, def: 5, fmt: v => String(v) },
      items: x => { const X0 = 1, Y0 = 2, h = 3; return [
        ...box(X0, Y0, X0 + x, Y0 + h, 'rgba(99,102,241,0.30)'),
        ...box(X0 + x, Y0, X0 + x + 4, Y0 + h, 'rgba(245,158,11,0.35)'),
        { text: [X0 + x / 2, Y0 + h / 2 - 0.2], t: `3 × ${x} = ${3 * x}`, c: 'ink', anchor: 'middle' },
        { text: [X0 + x + 2, Y0 + h / 2 - 0.2], t: '3 × 4 = 12', c: 'ink', anchor: 'middle' },
        { text: [X0 + x / 2, Y0 + h + 0.5], t: 'x', c: 'brand', anchor: 'middle' },
        { text: [X0 + x + 2, Y0 + h + 0.5], t: '4', c: 'warn', anchor: 'middle' },
        { text: [X0 - 0.3, Y0 + h / 2 - 0.2], t: '3', c: 'ink', anchor: 'end' }
      ]; },
      info: x => `세로 3, 가로 (x + 4)인 직사각형: 통째로 3 × ${x + 4} = <b>${3 * (x + 4)}</b>, 두 조각으로 3 × ${x} + 3 × 4 = ${3 * x} + 12 = <b>${3 * x + 12}</b>. 그래서 3(x + 4) = 3x + 12.`,
      caption: '분배법칙을 넓이로: 괄호 앞의 수(세로)가 괄호 안 모든 항(가로 조각)에 곱해진다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['algebraic-expr']);
