// 보강 2: 속력 — 빈 유도 단계에 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r1 = v => Math.round(v * 10) / 10;
  const G = {
    0: {
      x: [0, 4.2], y: [0, 400], xt: [0, 1, 2, 3, 4], yt: [0, 100, 200, 300, 400], xl: '시간 (h)', yl: '',
      slider: { label: '속력 v', min: 10, max: 100, step: 5, def: 60, fmt: v => v + ' km/h' },
      items: v => [
        { fn: t => 60 * t, c: 'faint', w: 1.2, dash: true },
        { fn: t => v * t, c: 'brand', w: 2.4 },
        { seg: [[2, v * 2], [3, v * 2]], c: 'warn', w: 1.4, dash: true },
        { seg: [[3, v * 2], [3, v * 3]], c: 'warn', w: 2.4 },
        { text: [3.08, v * 2.5], t: `1시간에 ${v} km`, c: 'warn', anchor: 'start' },
        { pt: [3, v * 3], c: 'bad', label: `${v * 3} km`, pos: 'nw' }
      ],
      info: v => `${v} km/h: 3시간에 ${v} × 3 = <b>${v * 3} km</b>. 거리–시간 그래프의 기울기(1시간마다 늘어나는 거리, 주황)가 곧 속력 s ÷ t = ${v}.`,
      caption: '세로축: 이동 거리(km). 파랑: 지금 속력, 회색 점선: 60 km/h 버스. 가파를수록 빠르다.'
    },
    2: {
      x: [0, 42], y: [0, 160], xt: [0, 10, 20, 30, 40], yt: [0, 36, 72, 108, 144], xl: 'm/s', yl: '',
      slider: { label: '속력', min: 0, max: 40, step: 0.5, def: 20, fmt: v => v + ' m/s' },
      items: v => [
        { fn: x => 3.6 * x, c: 'brand', w: 2.4 },
        { pt: [1.4, 5], c: 'faint', label: '걷기', pos: 'nw' },
        { pt: [10.4, 37.4], c: 'faint', label: '100 m 세계 기록', pos: 'se' },
        { pt: [33.3, 120], c: 'faint', label: '고속도로', pos: 'se' },
        { pt: [v, 3.6 * v], c: 'bad', label: `${r1(3.6 * v)} km/h`, pos: 'nw' }
      ],
      info: v => `${v} m/s × 3.6 = <b>${r1(3.6 * v)} km/h</b>. 거꾸로 ${r1(3.6 * v)} km/h ÷ 3.6 = ${v} m/s. (1초에 ${v} m → 3600초에 ${r1(v * 3600)} m = ${r1(v * 3.6)} km)`,
      caption: '가로축: m/s, 세로축: km/h. 기울기 3.6인 직선 — 1시간이 3600초, 1 km가 1000 m라서 3600 ÷ 1000 = 3.6.'
    },
    3: {
      x: [15, 105], y: [0, 105], xt: [20, 40, 60, 80, 100], yt: [0, 20, 40, 60, 80, 100], xl: '', yl: '',
      slider: { label: '올 때 속력', min: 20, max: 100, step: 5, def: 40, fmt: v => v + ' km/h' },
      items: v => [
        { fn: x => 120 / (1 + 60 / x), c: 'brand', w: 2.4 },
        { fn: x => (60 + x) / 2, c: 'warn', w: 1.6, dash: true },
        { pt: [v, 120 / (1 + 60 / v)], c: 'bad', label: `${r1(120 / (1 + 60 / v))}`, pos: 'se' },
        { pt: [v, (60 + v) / 2], c: 'warn', label: `${r1((60 + v) / 2)}`, pos: 'nw' }
      ],
      info: v => `갈 때 60 km를 60 km/h(1시간), 올 때 ${v} km/h(${r1(60 / v)}시간): 평균 = 120 ÷ ${r1(1 + 60 / v)} = <b>${r1(120 / (1 + 60 / v))} km/h</b>. 두 속력의 평균 ${r1((60 + v) / 2)}과 ${v === 60 ? '같다' : '다르다 — 느린 구간에서 시간을 더 오래 쓰기 때문'}.`,
      caption: '가로축: 올 때 속력(km/h), 세로축: 왕복 평균 속력(km/h). 파랑: 전체 거리 ÷ 전체 시간(정답), 주황 점선: 두 속력을 그냥 평균(틀린 값).'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['speed']);
