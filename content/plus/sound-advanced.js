// 보강 2: 소리 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const G = {
    0: {
      x: [0, 3], y: [-1.2, 1.2], xt: [0, 0.5, 1, 1.5, 2, 2.5, 3], yt: [], xl: '', yl: '',
      slider: { label: '손으로 잡는 때', min: 0.5, max: 3, step: 0.25, def: 1.5, fmt: v => v + '초' },
      items: T => [
        { fn: t => (t > T ? 0 : Math.exp(-0.6 * t) * Math.sin(2 * Math.PI * 6 * t)), c: 'brand', w: 1.8 },
        { seg: [[T, -1.1], [T, 1.1]], c: 'bad', w: 1.4, dash: true },
        { text: [T + 0.05, 0.95], t: '잡음', c: 'bad', anchor: 'start' }
      ],
      info: T => `심벌즈를 친 뒤 ${T}초에 손으로 잡자 떨림(파랑)이 멈췄고, 그 순간 소리도 멈췄다. 떨림이 있는 동안만 소리가 난다.`,
      caption: '가로축: 시간(초), 세로: 떨리는 정도. 천천히 약해지다가 잡는 순간(빨간 점선) 0이 된다. (그림은 실제보다 아주 느리게 그렸다)'
    },
    1: {
      x: [0, 10], y: [-1.3, 1.3], xt: [0, 2, 4, 6, 8, 10], yt: [], xl: '', yl: '',
      slider: { label: '진동수', min: 220, max: 880, step: 110, def: 440, fmt: v => v + ' Hz' },
      items: f => [
        { fn: t => Math.sin(2 * Math.PI * f * t / 1000), c: 'brand', w: 1.8 },
        { fn: t => 0.45 * Math.sin(2 * Math.PI * 440 * t / 1000), c: 'faint', w: 1, dash: true }
      ],
      info: f => `${f} Hz: 1초에 ${f}번 떤다 — 10 ms 동안 ${f / 100}번(파랑 물결 수). ${f > 440 ? '440 Hz(라)보다 높은 소리' : f < 440 ? '440 Hz보다 낮은 소리' : '피아노 "라" 음'}. 회색 점선은 같은 440 Hz를 작게(약하게) 튕긴 것 — 높이는 같고 크기만 작다.`,
      caption: '가로축: 시간(1000분의 1초), 세로: 떨림. 물결이 촘촘할수록 높은 소리, 위아래로 클수록 큰 소리.'
    },
    2: {
      x: [0, 10.5], y: [0, 3700], xt: [0, 2, 4, 6, 8, 10], yt: [0, 1000, 2000, 3000], xl: '', yl: '',
      slider: { label: '번개 뒤 천둥까지', min: 1, max: 10, step: 1, def: 3, fmt: v => v + '초' },
      items: t => [
        { fn: x => 340 * x, c: 'brand', w: 2.4 },
        { pt: [t, 340 * t], c: 'bad', label: `${340 * t} m`, pos: 'nw' }
      ],
      info: t => `340 m/s × ${t}초 = <b>${340 * t} m</b>(약 ${Math.round(340 * t / 100) / 10} km). "3초에 약 1 km"로 어림할 수 있다.`,
      caption: '가로축: 번개를 보고 천둥이 들리기까지의 시간(초), 세로축: 번개까지 거리(m).'
    },
    3: {
      x: [0, 6.3], y: [0, 2150], xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 500, 1000, 1500, 2000], xl: '', yl: '',
      slider: { label: '메아리가 돌아온 시간', min: 0.5, max: 6, step: 0.5, def: 2, fmt: v => v + '초' },
      items: t => [
        { fn: x => 340 * x, c: 'faint', w: 1.4, dash: true },
        { fn: x => 170 * x, c: 'brand', w: 2.4 },
        { pt: [t, 340 * t], c: 'faint', label: `왕복 ${340 * t} m`, pos: 'nw' },
        { pt: [t, 170 * t], c: 'bad', label: `산까지 ${170 * t} m`, pos: 'se' }
      ],
      info: t => `${t}초 동안 소리가 간 거리 340 × ${t} = ${340 * t} m는 갔다가 돌아온 거리. 산까지는 절반 <b>${170 * t} m</b>.`,
      caption: '가로축: 메아리 시간(초). 회색 점선: 소리가 이동한 거리(왕복), 파랑: 산까지 거리(그 절반).'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['sound']);
