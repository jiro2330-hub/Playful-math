// 보강 2: 에너지의 형태와 전환 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const box = (x, y, w, h, c, lw) => [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]].map(([a, b, cc, d]) => ({ seg: [[a, b], [cc, d]], c, w: lw }));
  const FORMS = [['운동', '달리는 자동차'], ['위치', '댐에 가둔 물'], ['열', '뜨거운 물'], ['빛', '햇빛'], ['전기', '콘센트'], ['화학', '음식·연료·건전지'], ['소리', '북소리']];
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '에너지 형태', min: 0, max: 6, step: 1, def: 0, fmt: v => FORMS[v][0] },
      items: k => { const out = []; FORMS.forEach(([n], i) => { const x = 0.8 + (i % 4) * 3.6, y = i < 4 ? 6 : 3; out.push(...box(x, y, 3, 2, i === k ? 'bad' : 'faint', i === k ? 3 : 1.4)); out.push({ text: [x + 1.5, y + 0.85], t: n, c: i === k ? 'bad' : 'ink', anchor: 'middle' }); }); out.push({ text: [7.85, 1.2], t: `예: ${FORMS[k][1]}`, c: 'bad', anchor: 'middle' }); return out; },
      info: k => `${FORMS[k][0]} 에너지 — ${FORMS[k][1]}. 형태는 달라도 모두 무언가를 움직이거나 바꿀 수 있다(일을 할 수 있다).`,
      caption: '에너지의 일곱 가지 형태. 슬라이더로 하나씩 골라 예를 본다.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '단계', min: 1, max: 4, step: 1, def: 4, fmt: v => v + '단계' },
      items: s => { const L = ['연료\n(화학)', '불\n(열)', '터빈\n(운동)', '발전기\n(전기)'], out = []; L.forEach((t, i) => { const x = 0.6 + i * 3.8, on = i < s; out.push(...box(x, 5, 3, 2.2, on ? 'brand' : 'faint', on ? 2.6 : 1.2)); t.split('\n').forEach((line, j) => out.push({ text: [x + 1.5, 6.4 - j * 0.8], t: line, c: on ? 'ink' : 'faint', anchor: 'middle' })); if (i < 3) out.push({ seg: [[x + 3.05, 6.1], [x + 3.75, 6.1]], c: i + 1 < s ? 'warn' : 'faint', w: 2.4 }); if (i > 0 && on) out.push({ seg: [[x + 1.5, 4.9], [x + 1.5, 3.3]], c: 'bad', w: 2, dash: true }, { text: [x + 1.5, 2.6], t: '열 손실', c: 'bad', anchor: 'middle' }); }); return out; },
      info: s => `화력 발전소: ${['연료의 화학 에너지', '→ 태워서 열', '→ 증기가 터빈을 돌려 운동', '→ 발전기가 전기'].slice(0, s).join(' ')}. 바뀔 때마다 일부는 열로 흩어진다(빨간 점선).`,
      caption: '에너지가 형태를 바꾸며 전달되는 과정. 각 단계에서 쓸모없는 열이 조금씩 빠져나간다.'
    },
    2: {
      x: [0, 105], y: [0, 4], xt: [0, 20, 40, 60, 80, 100], yt: [], xl: '', yl: '',
      slider: { label: '효율', min: 5, max: 90, step: 5, def: 10, fmt: v => v + '%' },
      items: e => [
        { seg: [[0, 2], [e, 2]], c: 'rgba(250,204,21,0.9)', w: 36 }, { seg: [[e, 2], [100, 2]], c: 'rgba(239,68,68,0.55)', w: 36 },
        { text: [e / 2, 1.85], t: e >= 10 ? `빛 ${e}` : '', c: 'ink', anchor: 'middle' }, { text: [(e + 100) / 2, 1.85], t: `열 ${100 - e}`, c: 'ink', anchor: 'middle' },
        ...[[5, '백열전구'], [40, 'LED(예시)']].map(([x, t]) => ({ seg: [[x, 2.8], [x, 3.2]], c: 'ink', w: 1.4 })),
        { text: [5, 3.45], t: '백열전구', c: 'ink', anchor: 'middle' }, { text: [40, 3.45], t: 'LED(예시)', c: 'ink', anchor: 'middle' }
      ],
      info: e => `전기 100이 들어가 빛 ${e}, 열 ${100 - e} → 효율 <b>${e}%</b>. 같은 밝기(빛 10)를 내려면 전기가 ${Math.round(1000 / e)}만큼 필요하다.`,
      caption: '막대 전체 = 들어간 전기 에너지 100. 노랑: 원하는 빛, 빨강: 흩어지는 열.'
    },
    3: {
      x: [0, 31], y: [0, 10000], xt: [0, 5, 10, 15, 20, 25, 30], yt: [0, 2500, 5000, 7500, 10000], xl: '', yl: '',
      slider: { label: '켠 날 수', min: 1, max: 30, step: 1, def: 30, fmt: v => v + '일' },
      items: d => [
        { fn: x => 60 * 5 * x, c: 'bad', w: 2.4 }, { fn: x => 10 * 5 * x, c: 'good', w: 2.4 },
        { seg: [[d, 50 * d], [d, 300 * d]], c: 'warn', w: 3 },
        { text: [d - 0.5, 175 * d], t: `${(250 * d / 1000).toFixed(2)} kWh 절약`, c: 'warn', anchor: 'end' },
        { text: [30.5, 9350], t: '60 W', c: 'bad', anchor: 'end' }, { text: [30.5, 2000], t: '10 W LED', c: 'good', anchor: 'end' }
      ],
      info: d => `하루 5시간, ${d}일: 60 W 전구 ${60 * 5 * d} Wh, 10 W LED ${10 * 5 * d} Wh → 차이 (60 − 10) × 5 × ${d} = <b>${250 * d} Wh = ${(250 * d / 1000).toFixed(2)} kWh</b>`,
      caption: '가로축: 날 수, 세로축: 쓴 전기(Wh). 같은 밝기라도 효율 높은 LED가 훨씬 덜 쓴다. 주황 막대가 아낀 양.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['energy-forms']);
