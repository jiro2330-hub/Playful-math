// 보강 2: 혼합 계산의 순서 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const G = {
    0: {
      x: [0, 4], y: [0, 25], xt: [], yt: [0, 5, 10, 15, 20], xl: '', yl: '',
      slider: { label: '단계', min: 0, max: 2, step: 1, def: 2, fmt: v => ['처음', '8명 내림', '3명 탐'][v] },
      items: s => { const v = [20, 12, 15], out = []; for (let k = 0; k <= s; k++) { out.push({ seg: [[1 + k, 0], [1 + k, v[k]]], c: k === s ? 'rgba(239,68,68,0.65)' : 'rgba(99,102,241,0.55)', w: 34 }); out.push({ text: [1 + k, v[k] + 0.8], t: `${v[k]}명`, c: 'ink', anchor: 'middle' }); out.push({ text: [1 + k, -1.2], t: ['처음', '− 8', '+ 3'][k], c: 'ink', anchor: 'middle' }); } return out; },
      info: s => s < 2 ? `20 − 8 = ${[20, 12][s]}${s ? '' : '명에서 시작'}` : '20 − 8 + 3: 앞에서부터 20 − 8 = 12, 12 + 3 = <b>15명</b>. 20 − (8 + 3) = 9로 하면 이야기와 맞지 않는다.',
      caption: '버스 승객 수. 일어난 순서대로(앞에서부터) 계산한다.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '3개씩 든 봉지 수', min: 1, max: 6, step: 1, def: 4, fmt: v => v + '봉지' },
      items: n => { const out = []; [[1, 8], [1.9, 8]].forEach(p => out.push({ pt: p, c: 'warn', label: '', pos: 'ne' })); for (let b = 0; b < n; b++) for (let k = 0; k < 3; k++) out.push({ pt: [3.6 + b * 2 + (k % 2) * 0.7, 8 - Math.floor(k / 2) * 0.8 - (k === 2 ? 0 : 0)], c: 'brand', label: '', pos: 'ne' }); for (let b = 0; b < n; b++) out.push({ seg: [[3.3 + b * 2, 6.6], [4.9 + b * 2, 6.6]], c: 'brand', w: 1.2 }); out.push({ text: [7.85, 4.2], t: `2 + 3 × ${n} = 2 + ${3 * n} = ${2 + 3 * n}`, c: 'good', anchor: 'middle' }, { text: [7.85, 2.6], t: `(2 + 3) × ${n} = ${5 * n}  ← 틀림`, c: 'bad', anchor: 'middle' }); return out; },
      info: n => `낱개 사과 2개(주황)와 3개씩 든 봉지 ${n}개(파랑): 봉지 속 3 × ${n} = ${3 * n}개를 먼저 세고 2를 더해 <b>${2 + 3 * n}개</b>. 곱셈을 먼저 하는 약속이 실제 개수와 맞는다.`,
      caption: '주황: 낱개 사과, 파랑: 봉지마다 3개. 2 + 3 × n은 실제 사과 수와 같다.'
    },
    2: {
      x: [0, 8], y: [-2000, 22000], xt: [], yt: [0, 6000, 12000, 18000], xl: '', yl: '',
      slider: { label: '함께 간 친구 수', min: 1, max: 5, step: 1, def: 2, fmt: v => v + '명' },
      items: k => { const n = k + 2, out = []; for (let p = 0; p < n; p++) { out.push({ seg: [[1 + p, 0], [1 + p, 3000]], c: p < k ? 'rgba(99,102,241,0.6)' : p === k ? 'rgba(239,68,68,0.6)' : 'rgba(245,158,11,0.65)', w: 24 }); out.push({ text: [1 + p, -1100], t: p < k ? '친구' : p === k ? '나' : '동생', c: 'ink', anchor: 'middle' }); } out.push({ seg: [[0.4, 3000 * n], [n + 0.6, 3000 * n]], c: 'bad', w: 1.4, dash: true }, { text: [0.5, 3000 * n + 900], t: `(${k} + 1 + 1) × 3000 = ${3000 * n}원`, c: 'bad', anchor: 'start' }); return out; },
      info: k => `친구 ${k}명 + 나 + 동생 = 괄호 안 (${k} + 1 + 1) = ${k + 2}명을 먼저 세고 × 3000 = <b>${3000 * (k + 2)}원</b>. 괄호가 없으면 ${k} + 1 + 1 × 3000 = ${k + 1 + 3000}원이 되어 버린다.`,
      caption: '한 사람이 3000원짜리 아이스크림 하나씩. 사람 수를 먼저 더해야 하니 괄호로 묶는다.'
    },
    3: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '계산 단계', min: 0, max: 3, step: 1, def: 3, fmt: v => v + '단계' },
      items: s => { const L = ['48 ÷ (2 + 6) − 1 × 3', '= 48 ÷ 8 − 1 × 3', '= 6 − 3', '= 3'], N = ['', '① 괄호', '② 곱셈·나눗셈 (앞에서부터)', '③ 뺄셈'], out = []; for (let k = 0; k <= s; k++) { out.push({ text: [1.2, 8.6 - k * 2], t: L[k], c: k === s ? 'bad' : 'ink', anchor: 'start' }); if (k) out.push({ text: [14.6, 8.6 - k * 2], t: N[k], c: 'brand', anchor: 'end' }); } return out; },
      info: s => ['괄호 → 곱셈·나눗셈 → 덧셈·뺄셈 순서로 한 단계씩 다시 써 내려간다.', '괄호 안 2 + 6 = 8을 가장 먼저.', '48 ÷ 8 = 6, 1 × 3 = 3 — 곱셈·나눗셈을 덧셈·뺄셈보다 먼저.', '마지막으로 6 − 3 = <b>3</b>.'][s],
      caption: '한 번에 한 가지씩 계산하고 줄을 바꿔 다시 쓴다. 오른쪽 파란 글씨는 그 줄에서 한 일.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['order-of-operations']);
