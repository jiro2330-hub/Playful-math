// 보강 2: 나머지정리 — 빈 유도 단계에 슬라이더 그래프
(function (U) {
  if (!U) return;
  const f3 = x => x * x * x - 6 * x * x + 11 * x - 6;
  const CAND = [1, -1, 2, -2, 3, -3, 6, -6];
  const G = {
    0: {
      x: [-6, 3], y: [-10, 26], xt: [-6, -4, -2, 0, 2], yt: [-10, 0, 10, 20], xl: '', yl: '',
      slider: { label: 'x', min: -5.5, max: 2.5, step: 0.5, def: 1, fmt: v => v.toFixed(1) },
      items: x => [
        { fn: t => t * t + 3 * t + 5, c: 'brand', w: 2.4 },
        { fn: t => (t - 1) * (t + 4), c: 'warn', w: 2, dash: true },
        { seg: [[x, (x - 1) * (x + 4)], [x, x * x + 3 * x + 5]], c: 'bad', w: 3 },
        { text: [x + 0.15, (x - 1) * (x + 4) + 4.5], t: '9', c: 'bad', anchor: 'start' }
      ],
      info: x => `x = ${x.toFixed(1)}: x² + 3x + 5 = <b>${(x * x + 3 * x + 5).toFixed(2)}</b>, (x − 1)(x + 4) = ${((x - 1) * (x + 4)).toFixed(2)} — 차이는 어디서나 <b>9</b>. 나머지가 상수라서 두 곡선이 위아래로 9만큼 떨어진 같은 모양이다.`,
      caption: '파랑: f(x) = x² + 3x + 5, 주황 점선: (x − 1)(x + 4), 빨간 막대: 둘의 차이(나머지). x를 어디로 옮겨도 길이 9.'
    },
    2: {
      x: [-6.5, 6.5], y: [-30, 30], xt: [-6, -3, 0, 3, 6], yt: [-30, -15, 0, 15, 30], xl: '', yl: '',
      slider: { label: '정수근 후보 (상수항 −6의 약수)', min: 0, max: 7, step: 1, def: 0, fmt: v => (CAND[v] > 0 ? '+' : '') + CAND[v] },
      items: k => { const a = CAND[k], y = f3(a); return [
        { fn: t => { const v = f3(t); return Math.abs(v) > 30 ? NaN : v; }, c: 'brand', w: 2.4 },
        ...CAND.map(c => ({ seg: [[c, -1.2], [c, 1.2]], c: 'faint', w: 2 })),
        { pt: [a, Math.max(-29, Math.min(29, y))], c: y === 0 ? 'good' : 'bad', label: `f(${a}) = ${y}`, pos: a > 0 ? 'ne' : 'nw' }
      ]; },
      info: k => { const a = CAND[k], y = f3(a); return `f(${a}) = <b>${y}</b> → ${y === 0 ? `나머지 0, <b>x ${a > 0 ? '−' : '+'} ${Math.abs(a)}</b>는 인수다` : `x ${a > 0 ? '−' : '+'} ${Math.abs(a)}로 나누면 나머지 ${y} — 인수가 아니다`}. 후보 8개 중 1, 2, 3에서 0 → (x − 1)(x − 2)(x − 3).`; },
      caption: '파랑: f(x) = x³ − 6x² + 11x − 6. 회색 눈금: 정수근 후보 ±1, ±2, ±3, ±6. 넣어서 0이 되는 곳(초록)이 인수.'
    },
    3: {
      x: [0, 21], y: [0, 240], xt: [0, 5, 10, 15, 20], yt: [0, 50, 100, 150, 200], xl: '', yl: '',
      slider: { label: '다항식의 차수 n', min: 1, max: 20, step: 1, def: 10, fmt: v => v + '차' },
      items: n => [
        { fn: t => t * (t + 1) / 2, c: 'warn', w: 2, dash: true },
        { fn: t => t, c: 'brand', w: 2.4 },
        { pt: [n, n * (n + 1) / 2], c: 'warn', label: `${n * (n + 1) / 2}번`, pos: 'nw' },
        { pt: [n, n], c: 'bad', label: `${n}번`, pos: 'ne' }
      ],
      info: n => `${n}차 다항식의 값 구하기: 항마다 거듭제곱을 따로 계산하면 곱셈 1 + 2 + … + ${n} = <b>${n * (n + 1) / 2}번</b>, 조립제법(호너 방법)은 <b>${n}번</b>. 덧셈은 둘 다 ${n}번.`,
      caption: '가로축: 차수 n, 세로축: 곱셈 횟수. 주황 점선: 그대로 계산(n(n + 1)/2), 파랑: 조립제법(n). 컴퓨터와 계산기가 조립제법을 쓰는 이유.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['remainder-theorem']);
