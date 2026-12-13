// 보강 2: 나눗셈 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '나눠 가질 사람 수', min: 1, max: 6, step: 1, def: 3, fmt: v => v + '명' },
      items: n => { const q = Math.floor(12 / n), r = 12 % n, out = []; for (let p = 0; p < n; p++) { const x = 1.5 + p * 2.3; out.push({ text: [x, 0.8], t: `${p + 1}번`, c: 'ink', anchor: 'middle' }); for (let k = 0; k < q; k++) out.push({ pt: [x, 1.8 + k * 0.7], c: 'brand', label: '', pos: 'ne' }); } for (let k = 0; k < r; k++) out.push({ pt: [14.6, 1.8 + k * 0.7], c: 'bad', label: '', pos: 'ne' }); if (r) out.push({ text: [14.6, 0.8], t: '남음', c: 'bad', anchor: 'middle' }); return out; },
      info: n => { const q = Math.floor(12 / n), r = 12 % n; return `사탕 12개를 ${n}명에게: 한 명에 <b>${q}개</b>${r ? `, ${r}개 남음` : ''}. ${n} × ${q} ${r ? `+ ${r} ` : ''}= 12 — 구구단 ${n}단에서 12 이하인 가장 큰 수를 찾는다.`; },
      caption: '세로 줄 하나가 한 사람 몫. 똑같이 나누고 남는 것은 빨간 점.'
    },
    1: {
      x: [-1, 31], y: [-1.5, 3], xt: [0, 5, 10, 15, 20, 25, 30], yt: [], xl: '', yl: '',
      slider: { label: '한 번에 덜어 내는 수', min: 2, max: 10, step: 1, def: 6, fmt: v => v + ' cm' },
      items: g => { const n = Math.floor(30 / g), out = [{ seg: [[0, 0], [30, 0]], c: 'ink', w: 2 }]; for (let k = 0; k < n; k++) { const a = 30 - k * g, b = a - g; out.push({ seg: [[a, 0.2 + (k % 2) * 0.5], [b, 0.2 + (k % 2) * 0.5]], c: k % 2 ? 'warn' : 'brand', w: 6 }); } if (30 % g) out.push({ seg: [[0, 0.2], [30 % g, 0.2]], c: 'bad', w: 6 }); out.push({ text: [15, 2.2], t: `${n}번${30 % g ? `, ${30 % g} cm 남음` : ''}`, c: 'bad', anchor: 'middle' }); return out; },
      info: g => `리본 30 cm에서 ${g} cm씩 덜어 내면 <b>${Math.floor(30 / g)}번</b>${30 % g ? `, ${30 % g} cm 남음` : ''} → 30 ÷ ${g} = ${Math.floor(30 / g)}${30 % g ? ` … ${30 % g}` : ''}. 나눗셈 = 같은 수를 몇 번 뺄 수 있나.`,
      caption: '30 cm 리본(수직선)을 오른쪽부터 같은 길이로 잘라 낸다. 조각 하나가 막대 하나.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '사탕 수', min: 5, max: 34, step: 1, def: 17, fmt: v => v + '개' },
      items: n => { const q = Math.floor(n / 5), r = n % 5, out = []; for (let k = 0; k < n; k++) { const row = Math.floor(k / 5), col = k % 5; out.push({ pt: [2.5 + col * 1.2, 8.6 - row * 1.15], c: row < q ? 'brand' : 'bad', label: '', pos: 'ne' }); } out.push({ text: [12, 6], t: `${q}줄`, c: 'brand', anchor: 'middle' }, { text: [12, 4.8], t: r ? `남은 ${r}개` : '남은 것 없음', c: 'bad', anchor: 'middle' }); return out; },
      info: n => { const q = Math.floor(n / 5), r = n % 5; return `${n} ÷ 5 = <b>${q} … ${r}</b>: 5명이 한 줄씩 가져가면 ${q}줄(한 명에 ${q}개), 남은 ${r}개는 5보다 적어 더 나눌 수 없다.`; },
      caption: '한 줄 = 5명에게 1개씩 한 바퀴. 끝까지 못 채운 빨간 줄이 나머지 — 언제나 5보다 작다.'
    },
    3: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '며칠 뒤', min: 1, max: 100, step: 1, def: 100, fmt: v => v + '일' },
      items: n => { const q = Math.floor(n / 7), r = n % 7, out = [], D = ['월', '화', '수', '목', '금', '토', '일']; for (let k = 0; k < 7; k++) out.push({ text: [2 + k * 1.8, 9.3], t: D[k], c: 'ink', anchor: 'middle' }); const rows = Math.min(q, 6); for (let w = 0; w < rows; w++) out.push({ seg: [[1.3, 8.2 - w * 0.95], [13.5, 8.2 - w * 0.95]], c: 'rgba(99,102,241,0.55)', w: 12 }); if (q > 6) out.push({ text: [7.4, 8.2 - 6 * 0.95 + 0.1], t: `… 모두 ${q}주`, c: 'brand', anchor: 'middle' }); const y = 8.2 - Math.min(q, 7) * 0.95 - 0.4; for (let k = 1; k <= r; k++) out.push({ pt: [2 + k * 1.8, y], c: 'bad', label: k === r ? D[(r) % 7] : '', pos: 'se' }); return out; },
      info: n => { const q = Math.floor(n / 7), r = n % 7, D = ['월', '화', '수', '목', '금', '토', '일']; return `월요일부터 ${n}일 뒤: ${n} ÷ 7 = ${q} … ${r}. ${q}주(파란 줄) 뒤는 다시 월요일, ${r}일 더 가면 <b>${D[r]}요일</b>. 검산 7 × ${q} + ${r} = ${n}.`; },
      caption: '파란 줄 하나 = 1주(7일). 몫만큼 주가 지나고, 나머지 날 수(빨간 점)만큼 요일이 밀린다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['division']);
