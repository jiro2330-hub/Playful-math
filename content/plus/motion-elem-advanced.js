// 보강 2: 물체의 운동 — 빈 유도 단계에 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r1 = v => Math.round(v * 10) / 10;
  const G = {
    0: {
      x: [-40, 680], y: [-1.5, 2.5], xt: [0, 100, 200, 300, 400, 500, 600], yt: [], xl: '', yl: '',
      slider: { label: '걸은 시간', min: 0, max: 10, step: 1, def: 4, fmt: v => v + '분' },
      items: t => [
        { seg: [[0, 0], [600, 0]], c: 'ink', w: 3 },
        { pt: [0, 0], c: 'brand', label: '집', pos: 's' }, { pt: [600, 0], c: 'good', label: '학교', pos: 's' },
        { seg: [[0, 0.8], [60 * t, 0.8]], c: 'warn', w: 6 },
        { pt: [60 * t, 0.8], c: 'bad', label: `${60 * t} m`, pos: 'ne' }
      ],
      info: t => `${t}분 걸어 ${60 * t} m 이동(1분에 60 m씩). 운동을 말하려면 <b>거리(${60 * t} m)와 시간(${t}분)</b>을 함께 말한다.`,
      caption: '집에서 학교까지 600 m 길(가로축: m). 주황 막대가 지금까지 간 거리.'
    },
    1: {
      x: [0, 10.5], y: [0, 56], xt: [0, 2, 4, 6, 8, 10], yt: [0, 10, 20, 30, 40, 50], xl: '', yl: '',
      slider: { label: '시간', min: 0, max: 10, step: 0.5, def: 8, fmt: v => v + '초' },
      items: t => [
        { fn: x => Math.min(50, 50 / 9 * x), c: 'brand', w: 2.2 }, { fn: x => Math.min(50, 50 / 8 * x), c: 'warn', w: 2.2 },
        { seg: [[0, 50], [10.5, 50]], c: 'faint', w: 1, dash: true },
        { pt: [t, Math.min(50, 50 / 9 * t)], c: 'brand', label: `민수 ${r1(Math.min(50, 50 / 9 * t))} m`, pos: 'se' },
        { pt: [t, Math.min(50, 50 / 8 * t)], c: 'warn', label: `지아 ${r1(Math.min(50, 50 / 8 * t))} m`, pos: 'nw' }
      ],
      info: t => `${t}초에 민수 ${r1(Math.min(50, 50 / 9 * t))} m, 지아 ${r1(Math.min(50, 50 / 8 * t))} m. 같은 시간이면 멀리 간 지아가 빠르고, 50 m 도착은 지아 8초 < 민수 9초 — 같은 거리면 시간이 짧은 쪽이 빠르다.`,
      caption: '가로축: 시간(초), 세로축: 간 거리(m). 주황(지아)이 더 가파르다 = 더 빠르다. 점선 = 50 m 결승선.'
    },
    3: {
      x: [0, 105], y: [0, 31], xt: [0, 20, 40, 60, 80, 100], yt: [0, 5, 10, 15, 20, 25, 30], xl: '', yl: '',
      slider: { label: '자동차 빠르기', min: 10, max: 100, step: 5, def: 30, fmt: v => '시속 ' + v + ' km' },
      items: k => [
        { fn: x => x / 3.6, c: 'brand', w: 2.4 },
        { seg: [[30, 0], [30, 30 / 3.6]], c: 'good', w: 1.2, dash: true }, { text: [32, 2.5], t: '← 어린이 보호구역 30', c: 'good', anchor: 'start' },
        { pt: [k, k / 3.6], c: 'bad', label: `${r1(k / 3.6)} m/s`, pos: 'nw' }
      ],
      info: k => `시속 ${k} km ÷ 3.6 = <b>${r1(k / 3.6)} m/s</b> — 1초에 ${r1(k / 3.6)} m. 위험을 보고 브레이크를 밟기까지 1초 동안 그만큼 더 간다.`,
      caption: '가로축: km/h, 세로축: m/s. 3.6으로 나누면 1초에 가는 거리가 된다(1시간 = 3600초, 1 km = 1000 m).'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['motion-elem']);
