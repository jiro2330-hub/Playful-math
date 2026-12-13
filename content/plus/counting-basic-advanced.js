// 보강 2: 경우의 수 — 빈 유도 단계에 슬라이더 그래프
(function (U) {
  if (!U) return;
  const G = {
    0: {
      x: [0, 7.6], y: [0, 7.3], xt: [1, 2, 3, 4, 5, 6], yt: [1, 2, 3, 4, 5, 6], xl: '첫째 눈', yl: '',
      slider: { label: '지금까지 적은 첫째 눈', min: 1, max: 6, step: 1, def: 2, fmt: v => v + '까지' },
      items: k => { const out = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) out.push({ pt: [a, b], c: a <= k ? (a === k ? 'bad' : 'brand') : 'faint', label: '', pos: 'ne' }); out.push({ text: [7.5, 6.9], t: `${6 * k}가지`, c: 'bad', anchor: 'end' }); return out; },
      info: k => `첫째 눈을 1부터 ${k}까지 고정하고 둘째를 1~6으로 바꿔 적으면 ${k} × 6 = <b>${6 * k}가지</b>. 끝까지 적으면 6 × 6 = 36가지 — 빠짐도 겹침도 없다.`,
      caption: '가로: 첫째 주사위 눈, 세로: 둘째 주사위 눈. 점 하나가 (첫째, 둘째) 한 경우. 한 줄씩 차례로 채운다.'
    },
    1: {
      x: [0, 61], y: [0, 3.2], xt: [0, 10, 20, 30, 40, 50, 60], yt: [], xl: '', yl: '',
      slider: { label: '1부터 N까지', min: 10, max: 60, step: 1, def: 20, fmt: v => 'N = ' + v },
      items: N => { const out = []; for (let n = 1; n <= 60; n++) { const a = n % 4 === 0, b = n % 5 === 0; if (!a && !b) continue; const y = a && b ? 1.6 : a ? 2.4 : 0.8; out.push({ pt: [n, y], c: n > N ? 'faint' : a && b ? 'bad' : a ? 'brand' : 'warn', label: '', pos: 'ne' }); } out.push({ seg: [[N + 0.5, 0], [N + 0.5, 3.2]], c: 'ink', w: 1, dash: true }); out.push({ text: [60.5, 2.75], t: '4의 배수만', c: 'brand', anchor: 'end' }, { text: [60.5, 1.95], t: '둘 다', c: 'bad', anchor: 'end' }, { text: [60.5, 1.15], t: '5의 배수만', c: 'warn', anchor: 'end' }); return out; },
      info: N => { const a = Math.floor(N / 4), b = Math.floor(N / 5), c = Math.floor(N / 20); return `1~${N}: 4의 배수 ${a}개 + 5의 배수 ${b}개 − 겹친 20의 배수 ${c}개 = <b>${a + b - c}개</b>`; },
      caption: '파랑: 4의 배수만, 주황: 5의 배수만, 빨강: 둘 다(20의 배수). 겹치는 것이 있으면 더한 뒤 한 번 뺀다.'
    },
    3: {
      x: [1.5, 12.5], y: [0, 140], xt: [2, 4, 6, 8, 10, 12], yt: [0, 30, 60, 90, 120], xl: '사람 수 n', yl: '',
      slider: { label: '사람 수 n', min: 2, max: 12, step: 1, def: 5, fmt: v => v + '명' },
      items: n => [
        { fn: t => t * (t - 1), c: 'brand', w: 2.4 },
        { fn: t => t * (t - 1) / 2, c: 'warn', w: 2.4, dash: true },
        { pt: [n, n * (n - 1)], c: 'brand', label: `${n * (n - 1)}`, pos: 'nw' },
        { pt: [n, n * (n - 1) / 2], c: 'warn', label: `${n * (n - 1) / 2}`, pos: 'ne' }
      ],
      info: n => `${n}명: 회장·부회장(순서 있음) ${n} × ${n - 1} = <b>${n * (n - 1)}가지</b>, 대표 2명(순서 없음) ${n * (n - 1)} ÷ 2 = <b>${n * (n - 1) / 2}가지</b> = 악수 횟수`,
      caption: '세로축: 경우의 수. 파랑: 순서를 따질 때 n(n − 1), 주황 점선: 순서가 없을 때 그 절반.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['counting-basic']);
