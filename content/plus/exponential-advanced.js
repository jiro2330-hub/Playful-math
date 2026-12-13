// 보강 2: 지수 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r1 = v => Math.round(v * 10) / 10;
  const r2 = v => Math.round(v * 100) / 100;
  const dbl = r => Math.log(2) / Math.log(1 + r / 100);   // r은 %
  const G = [
    {
      x: [0, 3], y: [-16, 135], xt: [], yt: [0, 25, 50, 75, 100, 125], xl: '', yl: '',
      slider: { label: '연이율 r', min: 0, max: 30, step: 1, def: 5, fmt: v => v + '%' },
      items: r => [
        { seg: [[0.75, 0], [0.75, 100]], c: 'rgba(99,102,241,0.55)', w: 60 },
        { seg: [[0.75, 100], [0.75, 100 + r]], c: 'rgba(245,158,11,0.75)', w: 60 },
        { seg: [[2.15, 0], [2.15, 100 + r]], c: 'rgba(239,68,68,0.45)', w: 60 },
        { text: [0.75, -11], t: '원금 + 이자', c: 'ink', anchor: 'middle' },
        { text: [2.15, -11], t: `100 × ${r2(1 + r / 100)}`, c: 'ink', anchor: 'middle' },
        { text: [0.75, 50], t: '100', c: 'ink', anchor: 'middle' },
        { text: [0.75, 100 + r + 4], t: `+${r}`, c: 'warn', anchor: 'middle' },
        { text: [2.15, 100 + r + 4], t: `${100 + r}`, c: 'bad', anchor: 'middle' }
      ],
      info: r => `원금 100만 원, 연 ${r}%: 이자 100 × ${r2(r / 100)} = ${r}만 원, 합계 100 + ${r} = <b>${100 + r}만 원</b> = 100 × (1 + ${r2(r / 100)}) — 더하기가 곱하기 한 번이 된다`,
      caption: '왼쪽: 원금(파랑) 위에 이자(주황)를 쌓은 막대, 오른쪽: 원금에 (1 + r)을 한 번 곱한 막대. 높이가 언제나 같다.'
    },
    {
      x: [0, 30], y: [0, 1850], xt: [0, 5, 10, 15, 20, 25, 30], yt: [0, 400, 800, 1200, 1600], xl: '년', yl: '',
      slider: { label: '기간 n', min: 0, max: 30, step: 1, def: 10, fmt: v => v + '년' },
      items: n => [
        { fn: t => 100 * (1 + 0.1 * t), c: 'warn', w: 2, dash: true },
        { fn: t => 100 * Math.pow(1.1, t), c: 'brand', w: 2.4 },
        { pt: [n, 100 * Math.pow(1.1, n)], c: 'bad', label: `복리 ${Math.round(100 * Math.pow(1.1, n))}`, pos: 'nw' },
        { pt: [n, 100 * (1 + 0.1 * n)], c: 'warn', label: `단리 ${Math.round(100 * (1 + 0.1 * n))}`, pos: 'se' }
      ],
      info: n => `${n}년 뒤 (100만 원, 연 10%): 단리 100 + 10 × ${n} = <b>${Math.round(100 + 10 * n)}만 원</b>, 복리 100 × 1.1<sup>${n}</sup> = <b>${r1(100 * Math.pow(1.1, n))}만 원</b> — 차이 ${r1(100 * Math.pow(1.1, n) - 100 - 10 * n)}만 원`,
      caption: '세로축: 원리합계(만 원). 주황 점선: 단리(매년 10만 원씩 더하기, 직선), 파랑: 복리(매년 1.1배 곱하기, 점점 가팔라짐).'
    },
    {
      x: [0, 40], y: [0, 3.2], xt: [0, 10, 20, 30, 40], yt: [0, 1, 2, 3], xl: '년', yl: '',
      slider: { label: '연이율 r', min: 2, max: 20, step: 1, def: 10, fmt: v => v + '%' },
      items: r => { const n = dbl(r); return [
        { seg: [[0, 2], [40, 2]], c: 'faint', w: 1.2, dash: true },
        { fn: t => Math.pow(1 + r / 100, t), c: 'brand', w: 2.4 },
        { seg: [[n, 0], [n, 2]], c: 'bad', w: 1.4, dash: true },
        { pt: [n, 2], c: 'bad', label: `${r2(n)}년`, pos: 'nw' },
        { text: [39, 2.1], t: '2배', c: 'ink', anchor: 'end' }
      ]; },
      info: r => `연 ${r}%: (1 + ${r2(r / 100)})<sup>n</sup> = 2 → n = log 2 ÷ log ${r2(1 + r / 100)} = 0.3010 ÷ ${(Math.log10(1 + r / 100)).toFixed(4)} = <b>${r2(dbl(r))}년</b>`,
      caption: '세로축: 처음 금액의 몇 배인가. 파랑 곡선이 2배 선과 만나는 가로 좌표가 두 배가 되는 해 n = log 2 / log(1 + r).'
    },
    {
      x: [1, 20], y: [-10, 5], xt: [1, 5, 10, 15, 20], yt: [-10, -5, 0, 5], xl: '', yl: '',
      slider: { label: '연이율 r', min: 1, max: 20, step: 0.5, def: 8, fmt: v => v + '%' },
      items: r => [
        { fn: x => (72 / x - dbl(x)) / dbl(x) * 100, c: 'brand', w: 2.4 },
        { fn: x => (69.3 / x - dbl(x)) / dbl(x) * 100, c: 'warn', w: 2, dash: true },
        { pt: [r, (72 / r - dbl(r)) / dbl(r) * 100], c: 'bad', label: `72: ${r1((72 / r - dbl(r)) / dbl(r) * 100)}%`, pos: 'ne' },
        { text: [5.5, 3.5], t: '72의 법칙', c: 'brand', anchor: 'start' },
        { text: [19.5, -7.2], t: '69.3', c: 'warn', anchor: 'end' }
      ],
      info: r => `연 ${r}%: 정확한 값 <b>${r2(dbl(r))}년</b>, 72 ÷ ${r} = ${r2(72 / r)}년 (오차 ${r1((72 / r - dbl(r)) / dbl(r) * 100)}%), 69.3 ÷ ${r} = ${r2(69.3 / r)}년 (오차 ${r1((69.3 / r - dbl(r)) / dbl(r) * 100)}%)`,
      caption: '가로축: 연이율(%), 세로축: 어림값의 오차(%). 파랑: 72 ÷ r, 주황 점선: 69.3 ÷ r. 72는 6~10% 근처에서 오차가 거의 0이다.'
    }
  ];
  G.forEach((g, i) => { if (U.derivation[i]) U.derivation[i].graph = g; });
})(window.UNITS && window.UNITS['exponential']);
