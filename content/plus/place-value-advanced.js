// 보강 2: 큰 수와 자릿값 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const box = (x, y, w, h, c, lw) => [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]].map(([a, b, cc, d]) => ({ seg: [[a, b], [cc, d]], c, w: lw }));
  const NAMES = ['천', '백', '십', '일'], VAL = [1000, 100, 10, 1], COL = ['rgba(239,68,68,0.6)', 'rgba(245,158,11,0.65)', 'rgba(99,102,241,0.6)', 'rgba(34,197,94,0.6)'];
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '금액', min: 0, max: 9999, step: 1, def: 3405, fmt: v => v + '원' },
      items: n => { const d = [Math.floor(n / 1000), Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10], out = []; d.forEach((k, i) => { const x = 2 + i * 3.6; for (let j = 0; j < k; j++) out.push({ seg: [[x - 0.8, 1.6 + j * 0.75], [x + 0.8, 1.6 + j * 0.75]], c: COL[i], w: 10 }); out.push({ text: [x, 0.6], t: `${VAL[i]}원 × ${k}`, c: 'ink', anchor: 'middle' }); out.push({ text: [x, 9.3], t: NAMES[i] + '의 자리', c: 'ink', anchor: 'middle' }); }); return out; },
      info: n => { const d = [Math.floor(n / 1000), Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10]; return `${n}원 = 1000원 ${d[0]}장 + 100원 ${d[1]}개 + 10원 ${d[2]}개 + 1원 ${d[3]}개. 한 자리에 10개가 모이면 윗자리 하나로 바꾸므로 각 자리는 늘 0~9개.`; },
      caption: '자리마다 쌓인 돈의 개수. 어느 자리도 10개를 넘지 않는다.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '고른 숫자', min: 0, max: 4, step: 1, def: 1, fmt: v => '47382의 ' + '47382'[v] },
      items: k => { const D = '47382', P = ['만', '천', '백', '십', '일'], V = [10000, 1000, 100, 10, 1], out = []; for (let i = 0; i < 5; i++) { const x = 1.2 + i * 2.75; out.push(...box(x, 4.5, 2.4, 2.4, i === k ? 'bad' : 'faint', i === k ? 3 : 1.4)); out.push({ text: [x + 1.2, 5.45], t: D[i], c: i === k ? 'bad' : 'ink', anchor: 'middle' }); out.push({ text: [x + 1.2, 7.6], t: P[i], c: 'ink', anchor: 'middle' }); out.push({ text: [x + 1.2, 3.6], t: String(+D[i] * V[i]), c: i === k ? 'bad' : 'faint', anchor: 'middle' }); } return out; },
      info: k => { const D = '47382', V = [10000, 1000, 100, 10, 1]; return `47382에서 ${D[k]}는 ${['만', '천', '백', '십', '일'][k]}의 자리 → ${D[k]} × ${V[k]} = <b>${+D[k] * V[k]}</b>. 47382 = 40000 + 7000 + 300 + 80 + 2.`; },
      caption: '칸 위: 자리 이름, 칸 안: 숫자, 칸 아래: 그 숫자가 나타내는 값. 같은 숫자라도 자리에 따라 값이 다르다.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '수', min: 0, max: 3, step: 1, def: 1, fmt: v => ['12345', '520367000', '3000500000000', '70000000000000'][v] },
      items: k => { const S = ['12345', '520367000', '3000500000000', '70000000000000'][k], N = ['', '만', '억', '조'], out = []; const groups = []; for (let e = S.length; e > 0; e -= 4) groups.unshift(S.slice(Math.max(0, e - 4), e)); const n = groups.length; groups.forEach((g, i) => { const x = 7.85 - n * 1.9 + i * 3.8; out.push(...box(x, 5, 3.4, 2, 'brand', 1.6)); out.push({ text: [x + 1.7, 5.75], t: g, c: 'ink', anchor: 'middle' }); out.push({ text: [x + 1.7, 4], t: N[n - 1 - i] || '(일)', c: 'bad', anchor: 'middle' }); }); return out; },
      info: k => { const S = ['12345', '520367000', '3000500000000', '70000000000000'][k], N = ['', '만', '억', '조'], g = []; for (let e = S.length; e > 0; e -= 4) g.unshift(S.slice(Math.max(0, e - 4), e)); return `${S}: 오른쪽부터 네 자리씩 끊으면 ${g.join(' | ')} → <b>${g.map((x, i) => (+x ? `${+x}${N[g.length - 1 - i]}` : '')).filter(Boolean).join(' ')}</b>`; },
      caption: '오른쪽부터 네 자리씩 상자에 넣고 만·억·조 이름을 붙인다.'
    },
    3: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '곱하는 수', min: 0, max: 4, step: 1, def: 2, fmt: v => '× ' + Math.pow(10, v) },
      items: p => { const P = ['십만', '만', '천', '백', '십', '일'], s = String(347 * Math.pow(10, p)).padStart(6, ' '), out = []; for (let i = 0; i < 6; i++) { const x = 0.9 + i * 2.4; out.push(...box(x, 3.5, 2.1, 2, 'faint', 1.2)); out.push({ text: [x + 1.05, 6.2], t: P[i], c: 'ink', anchor: 'middle' }); if (s[i] !== ' ') out.push({ text: [x + 1.05, 4.25], t: s[i], c: i >= 6 - p ? 'bad' : 'brand', anchor: 'middle' }); } out.push({ text: [7.85, 1.6], t: `347 × ${Math.pow(10, p)} = ${347 * Math.pow(10, p)}`, c: 'bad', anchor: 'middle' }); return out; },
      info: p => `347 × ${Math.pow(10, p)}: 숫자 3, 4, 7이 왼쪽으로 <b>${p}칸</b> 옮겨 가고 빈 자리에 0(빨강)이 ${p}개 채워진다 → ${347 * Math.pow(10, p)}. 나누기 10은 오른쪽으로 한 칸.`,
      caption: '자리 칸에 숫자를 넣은 모습. 10을 곱할 때마다 모든 숫자가 한 칸씩 왼쪽으로 이사 간다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['place-value']);
