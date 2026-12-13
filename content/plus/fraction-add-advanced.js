// 보강 2: 분수의 덧셈과 뺄셈 — 유도 단계 슬라이더 그래프 (막대 전체 = 1)
(function (U) {
  if (!U) return;
  const W = 12, X0 = 1.8;
  const g = (a, b) => (b ? g(b, a % b) : a);
  const bar = (y, d, fills, lab) => { const out = []; for (let k = 0; k < d; k++) { const a = X0 + W * k / d, b = X0 + W * (k + 1) / d; out.push({ seg: [[a, y], [b, y]], c: fills[k] || 'rgba(148,163,184,0.18)', w: 26 }); out.push({ seg: [[a, y - 0.55], [a, y + 0.55]], c: 'ink', w: 1.2 }); } out.push({ seg: [[X0 + W, y - 0.55], [X0 + W, y + 0.55]], c: 'ink', w: 1.2 }); if (lab) out.push({ text: [X0 - 0.2, y - 0.15], t: lab, c: 'ink', anchor: 'end' }); return out; };
  const BL = 'rgba(99,102,241,0.65)', OR = 'rgba(245,158,11,0.75)', GR = 'rgba(34,197,94,0.65)';
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '더하는 조각 수', min: 0, max: 4, step: 1, def: 2, fmt: v => v + '/5' },
      items: k => [...bar(6, 5, [BL, ...Array(k).fill(OR)], ''), { text: [7.8, 8], t: `1/5 + ${k}/5 = ${1 + k}/5`, c: 'bad', anchor: 'middle' }],
      info: k => `5등분한 조각 1개(파랑) + 같은 조각 ${k}개(주황) = <b>${1 + k}/5</b>. 조각 크기(분모 5)는 그대로, 개수(분자)만 더한다.`,
      caption: '막대 전체가 1. 같은 크기 조각끼리라 개수만 세면 된다.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '한 조각을 몇 개로 더 자를까', min: 1, max: 4, step: 1, def: 2, fmt: v => v + '개' },
      items: n => [...bar(7.2, 3, [BL], '1/3'), ...bar(4, 3 * n, Array(n).fill(OR), `${n}/${3 * n}`), { seg: [[X0 + W / 3, 2.6], [X0 + W / 3, 8.4]], c: 'bad', w: 1.4, dash: true }],
      info: n => `1/3의 조각을 각각 ${n}개로 자르면 ${3 * n}조각 중 ${n}개 → <b>1/3 = ${n}/${3 * n}</b>. 빨간 점선까지의 길이(양)는 똑같다.`,
      caption: '위: 3등분 중 1조각, 아래: 같은 막대를 더 잘게 자른 것. 분모·분자에 같은 수를 곱해도 크기는 그대로.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '1/2에 더할 분수의 분모', min: 2, max: 8, step: 1, def: 3, fmt: v => '1/' + v },
      items: d => { const L = 2 * d / g(2, d), a = L / 2, b = L / d; return [...bar(8.4, 2, [BL], '1/2'), ...bar(6.2, d, [OR], `1/${d}`), ...bar(3.2, L, [...Array(a).fill(BL), ...Array(b).fill(OR)], `${a + b}/${L}`), { seg: [[X0 + W / 2, 1.8], [X0 + W / 2, 9.4]], c: 'faint', w: 1, dash: true }]; },
      info: d => { const L = 2 * d / g(2, d), a = L / 2, b = L / d, s = a + b, k = g(s, L); return `분모 2와 ${d}의 최소공배수 ${L}로 자르면 1/2 = ${a}/${L}, 1/${d} = ${b}/${L} → 합 <b>${s}/${L}${k > 1 ? ` = ${s / k}/${L / k}` : ''}</b>. 분모끼리 더한 1 + 1 / (2 + ${d}) = 2/${2 + d}은 ${2 / (2 + d) < 0.5 ? '반(점선)보다도 작아 말이 안 된다' : '틀린 값'}.`; },
      caption: '위 두 막대를 같은 크기 조각(아래)으로 다시 자르면 개수를 더할 수 있다. 회색 점선은 1/2 위치.'
    },
    3: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '12조각 중 칠한 수', min: 1, max: 12, step: 1, def: 6, fmt: v => v + '/12' },
      items: k => { const c = g(k, 12), d = 12 / c, n = k / c; return [...bar(7, 12, Array(k).fill(BL), `${k}/12`), ...bar(3.5, d, Array(n).fill(GR), `${n}/${d}`)]; },
      info: k => { const c = g(k, 12); return `${k}/12: 분모·분자의 최대공약수 ${c}로 나누면 <b>${k / c}/${12 / c}</b>${c === 1 ? ' — 더 줄일 수 없다(기약분수)' : ` — 작은 조각 ${c}개씩 한 조각으로 묶었다`}.`; },
      caption: '위: 12조각 중 칠한 만큼, 아래: 같은 양을 가장 큰 조각으로 묶은 것(약분).'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['fraction-add']);
