// 보강 2: 정수와 유리수 — 빈 유도 단계에 슬라이더 그래프
(function (U) {
  if (!U) return;
  const ticks = () => { const o = []; for (let k = -9; k <= 9; k++) o.push({ seg: [[k, -0.12], [k, 0.12]], c: 'faint', w: 1.4 }); return o; };
  const G = {
    0: {
      x: [-9.5, 9.5], y: [-1.2, 1.6], xt: [-8, -6, -4, -2, 0, 2, 4, 6, 8], yt: [], xl: '', yl: '',
      slider: { label: '수 a', min: -8, max: 8, step: 1, def: -5, fmt: v => String(v) },
      items: a => [
        ...ticks(),
        { seg: [[0, 0.55], [a, 0.55]], c: 'warn', w: 4 },
        { text: [a / 2, 0.85], t: `거리 ${Math.abs(a)}`, c: 'warn', anchor: 'middle' },
        { pt: [a, 0], c: a < 0 ? 'bad' : a > 0 ? 'brand' : 'ink', label: String(a), pos: 'se' }
      ],
      info: a => `a = ${a}: ${a < 0 ? '0의 왼쪽(음수)' : a > 0 ? '0의 오른쪽(양수)' : '0'}, 절댓값 |${a}| = <b>${Math.abs(a)}</b> — 0까지의 거리(주황 막대)`,
      caption: '수직선 위의 점. 부호는 방향(왼쪽 −, 오른쪽 +), 절댓값은 0에서의 거리.'
    },
    1: {
      x: [-9.5, 9.5], y: [-1.2, 1.6], xt: [-8, -6, -4, -2, 0, 2, 4, 6, 8], yt: [], xl: '', yl: '',
      slider: { label: '더하는 수 b', min: -6, max: 9, step: 1, def: 5, fmt: v => (v > 0 ? '+' : '') + v },
      items: b => [
        ...ticks(),
        { seg: [[-3, 0.6], [-3 + b, 0.6]], c: b >= 0 ? 'brand' : 'bad', w: 3 },
        { seg: [[-3 + b, 0.6], [-3 + b - Math.sign(b) * 0.4, 0.85]], c: b >= 0 ? 'brand' : 'bad', w: 3 },
        { seg: [[-3 + b, 0.6], [-3 + b - Math.sign(b) * 0.4, 0.35]], c: b >= 0 ? 'brand' : 'bad', w: 3 },
        { pt: [-3, 0], c: 'ink', label: '−3', pos: 'sw' },
        { pt: [-3 + b, 0], c: 'bad', label: String(-3 + b), pos: 'se' }
      ],
      info: b => `(−3) + (${b}) = <b>${-3 + b}</b>: ${b >= 0 ? `오른쪽으로 ${b}칸` : `왼쪽으로 ${-b}칸`}. 같은 이동을 뺄셈으로 쓰면 (−3) − (${-b}) — 빼기는 반대 수를 더하기.`,
      caption: '−3에서 출발해 화살표만큼 이동. 양수를 더하면 오른쪽, 음수를 더하면(= 양수를 빼면) 왼쪽.'
    },
    3: {
      x: [-6.5, 6.5], y: [-7, 7], xt: [-6, -4, -2, 0, 2, 4, 6], yt: [-6, -3, 0, 3, 6], xl: '', yl: '',
      slider: { label: '나누는 수 b', min: -6, max: 6, step: 1, def: -2, fmt: v => String(v) },
      items: b => { const out = [{ fn: x => (Math.abs(x) < 0.85 ? NaN : -6 / x), c: 'brand', w: 2.4 }]; if (b !== 0) out.push({ pt: [b, -6 / b], c: -6 / b > 0 ? 'good' : 'bad', label: `${Math.round(-6 / b * 100) / 100}`, pos: b > 0 ? 'ne' : 'nw' }); else out.push({ text: [0.3, 5], t: '0으로는 못 나눈다', c: 'bad', anchor: 'start' }); return out; },
      info: b => b === 0 ? '(−6) ÷ 0은 정할 수 없다 — 유리수에서도 0으로 나누는 것만은 안 된다.' : `(−6) ÷ (${b}) = <b>${Math.round(-6 / b * 1000) / 1000}</b> — ${b < 0 ? '음수 ÷ 음수 = 양수' : '음수 ÷ 양수 = 음수'}${Number.isInteger(-6 / b) ? '' : ', 정수가 아닌 유리수'}`,
      caption: '가로축: 나누는 수 b, 세로축: (−6) ÷ b. 나눗셈의 부호 규칙은 곱셈과 같다. b = 0 근처는 끝없이 커진다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['integers']);
