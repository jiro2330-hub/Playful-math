// 보강 2: 소인수분해 — 빈 유도 단계에 슬라이더 그래프
(function (U) {
  if (!U) return;
  const PR = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
  const fac = n => { const m = {}; let k = n; for (let p = 2; p * p <= k; p++) while (k % p === 0) { m[p] = (m[p] || 0) + 1; k /= p; } if (k > 1) m[k] = (m[k] || 0) + 1; return m; };
  const str = m => Object.keys(m).map(Number).sort((a, b) => a - b).map(p => m[p] > 1 ? `${p}<sup>${m[p]}</sup>` : `${p}`).join(' × ');
  const NUMS = [60, 91, 97, 221, 360, 1001, 323, 899];
  const G = {
    0: {
      x: [0, 32], y: [0, 1.5], xt: [2, 5, 10, 15, 20, 25, 30], yt: [], xl: '', yl: '',
      slider: { label: '수 n', min: 0, max: 7, step: 1, def: 1, fmt: v => String(NUMS[v]) },
      items: k => { const n = NUMS[k], r = Math.sqrt(n), out = []; PR.filter(p => p <= 31).forEach(p => { const d = n % p === 0; out.push({ seg: [[p, 0], [p, d ? 1 : 0.25]], c: p > r ? 'faint' : d ? 'good' : 'brand', w: 8 }); }); out.push({ seg: [[Math.min(r, 31.8), 0], [Math.min(r, 31.8), 1.4]], c: 'bad', w: 1.4, dash: true }); out.push({ text: [Math.min(r, 31) + 0.3, 1.3], t: `√${n} ≈ ${Math.round(r * 10) / 10}`, c: 'bad', anchor: 'start' }); return out; },
      info: k => { const n = NUMS[k], m = fac(n), ps = Object.keys(m).length; return `${n} = <b>${str(m)}</b>${ps === 1 && m[n] === 1 ? ' — 소수' : ''}. √${n} ≈ ${Math.round(Math.sqrt(n) * 10) / 10}보다 작은 소수까지만 나눠 보면 된다(빨간 점선 오른쪽 회색은 확인할 필요 없음).`; },
      caption: '가로축: 나눠 볼 소수. 막대: 각 소수로 나누어떨어지면 길게(초록), 아니면 짧게(파랑). √n 안에서 하나도 안 나누어떨어지면 n은 소수.'
    },
    1: {
      x: [0, 6.2], y: [0, 7.5], xt: [], yt: [0, 1, 2, 3, 4, 5, 6], xl: '', yl: '',
      slider: { label: '수 n', min: 2, max: 200, step: 1, def: 72, fmt: v => String(v) },
      items: n => { const m = fac(n), out = []; [2, 3, 5, 7].forEach((p, i) => { out.push({ seg: [[i + 1, 0], [i + 1, m[p] || 0]], c: 'rgba(99,102,241,0.6)', w: 36 }); out.push({ text: [i + 1, -0.45], t: String(p), c: 'ink', anchor: 'middle' }); if (m[p]) out.push({ text: [i + 1, m[p] + 0.25], t: String(m[p]), c: 'brand', anchor: 'middle' }); }); const rest = Object.keys(m).map(Number).filter(p => p > 7); out.push({ seg: [[5.3, 0], [5.3, rest.length]], c: 'rgba(245,158,11,0.6)', w: 36 }); out.push({ text: [5.3, -0.45], t: '그 밖', c: 'ink', anchor: 'middle' }); if (rest.length) out.push({ text: [5.3, rest.length + 0.25], t: rest.join(', '), c: 'warn', anchor: 'middle' }); return out; },
      info: n => `${n} = <b>${str(fac(n))}</b>. 막대 높이는 각 소인수의 지수 — 어떤 순서로 쪼개도 이 막대 모양은 하나뿐이다.`,
      caption: '가로: 소수 2, 3, 5, 7과 그보다 큰 소인수, 세로: 지수(몇 번 곱했는지). 자연수마다 고유한 "지문".'
    },
    3: {
      x: [0, 12.5], y: [-0.9, 5], xt: [], yt: [0, 1, 2, 3, 4], xl: '', yl: '',
      slider: { label: '두 번째 수 b', min: 2, max: 120, step: 1, def: 18, fmt: v => String(v) },
      items: b => { const A = fac(12), B = fac(b), out = []; [2, 3, 5, 7].forEach((p, i) => { const a = A[p] || 0, bb = B[p] || 0, x0 = 0.8 + i * 3; [[a, 'rgba(99,102,241,0.6)'], [bb, 'rgba(245,158,11,0.6)'], [Math.min(a, bb), 'rgba(34,197,94,0.65)'], [Math.max(a, bb), 'rgba(239,68,68,0.55)']].forEach(([h, c], j) => out.push({ seg: [[x0 + j * 0.6, 0], [x0 + j * 0.6, h]], c, w: 10 })); out.push({ text: [x0 + 0.9, -0.6], t: `소수 ${p}`, c: 'ink', anchor: 'middle' }); }); return out; },
      info: b => { const g = (x, y) => (y ? g(y, x % y) : x), G2 = g(12, b), L = 12 * b / G2; return `12 = 2² × 3, ${b} = ${str(fac(b))}. 최대공약수(초록, 작은 지수) = <b>${G2}</b>, 최소공배수(빨강, 큰 지수) = <b>${L}</b>. 확인: ${G2} × ${L} = ${G2 * L} = 12 × ${b}`; },
      caption: '소수마다 막대 네 개: 파랑 12의 지수, 주황 b의 지수, 초록 둘 중 작은 것(최대공약수), 빨강 큰 것(최소공배수). 7보다 큰 소인수는 생략.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['prime-factorization']);
