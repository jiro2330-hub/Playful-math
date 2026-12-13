// 보강 2: 운동량과 충격량 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r1 = v => Math.round(v * 10) / 10;
  const r2 = v => Math.round(v * 100) / 100;
  const SH = (x0, x1, f, col, span) => { const out = [], N = 40; for (let k = 0; k < N; k++) { const x = x0 + (x1 - x0) * (k + 0.5) / N; out.push({ seg: [[x, 0], [x, f(x)]], c: col, w: Math.max(1, 308 * (x1 - x0) / N / span) + 0.6 }); } return out; };
  const J = 6;   // 0.15 kg × 40 m/s
  const pulse = (T, t) => (t < 0 || t > T ? 0 : Math.PI * J / (2 * T) * Math.sin(Math.PI * t / T));
  // 1 kg(3 m/s)와 2 kg(−1 m/s)의 충돌, 반발 계수 e, t = 1초 근처 0.1초 동안
  const after = e => [(1 - 8 * e) / 3, (1 + 4 * e) / 3];
  const ramp = t => (t < 0.95 ? 0 : t > 1.05 ? 1 : (1 - Math.cos(Math.PI * (t - 0.95) / 0.1)) / 2);
  const G = [
    {
      x: [0, 110], y: [0, 2000], xt: [0, 20, 40, 60, 80, 100], yt: [0, 500, 1000, 1500, 2000], xl: '', yl: '',
      slider: { label: '멈추는 시간 Δt', min: 5, max: 100, step: 5, def: 10, fmt: v => v + ' ms' },
      items: ms => { const T = ms / 1000, f = x => pulse(T, x / 1000); return [
        ...SH(0, ms, f, 'rgba(99,102,241,0.30)', 110),
        { fn: f, c: 'brand', w: 2.4 },
        { fn: x => pulse(0.05, x / 1000), c: 'warn', w: 1.4, dash: true },
        { pt: [ms / 2, f(ms / 2)], c: 'bad', label: `최대 ${Math.round(f(ms / 2))} N`, pos: 'ne' }
      ]; },
      info: ms => { const T = ms / 1000; return `0.15 kg × 40 m/s = 6 N·s를 ${ms} ms에 멈춘다: 평균 힘 6 ÷ ${T} = <b>${Math.round(J / T)} N</b>, 최대 ${Math.round(pulse(T, T / 2))} N. 칠한 넓이(충격량)는 언제나 6 N·s.`; },
      caption: '가로축: 시간(ms), 세로축: 힘(N). 파랑: 공을 멈추는 힘의 모양, 주황 점선: 글러브로 50 ms에 멈출 때. 넓이는 같고 높이만 다르다.'
    },
    {
      x: [0, 2], y: [-3, 4], xt: [0, 0.5, 1, 1.5, 2], yt: [-2, 0, 2, 4], xl: '', yl: '',
      slider: { label: '반발 계수 e', min: 0, max: 1, step: 0.1, def: 1, fmt: v => v.toFixed(1) },
      items: e => { const [v1, v2] = after(e); const p1 = t => 3 + (v1 - 3) * ramp(t), p2 = t => -2 + (2 * v2 + 2) * ramp(t); return [
        { fn: p1, c: 'brand', w: 2.4 },
        { fn: p2, c: 'warn', w: 2.4 },
        { fn: t => p1(t) + p2(t), c: 'bad', w: 1.6, dash: true },
        { text: [0.05, 3.3], t: '1 kg', c: 'brand', anchor: 'start' },
        { text: [0.05, -1.6], t: '2 kg', c: 'warn', anchor: 'start' },
        { text: [0.05, 1.3], t: '합', c: 'bad', anchor: 'start' }
      ]; },
      info: e => { const [v1, v2] = after(e); return `충돌 전: 1 × 3 + 2 × (−1) = 1. 충돌 후(e = ${e.toFixed(1)}): 1 × ${r2(v1)} + 2 × ${r2(v2)} = <b>${r2(v1 + 2 * v2)}</b> kg·m/s — 합은 그대로. 운동 에너지는 ${r2(0.5 * 9 + 0.5 * 2 * 1)} → ${r2(0.5 * v1 * v1 + v2 * v2)} J`; },
      caption: '가로축: 시간(초, 1초 무렵 충돌), 세로축: 운동량(kg·m/s). 파랑: 1 kg 공, 주황: 2 kg 공, 빨강 점선: 둘의 합. 한쪽이 잃은 만큼 다른 쪽이 얻는다.'
    },
    {
      x: [0, 31], y: [0, 2.2], xt: [0, 5, 10, 15, 20, 25, 30], yt: [0, 0.5, 1, 1.5, 2], xl: '', yl: '',
      slider: { label: '서 있던 화물칸 질량', min: 0, max: 30, step: 1, def: 10, fmt: v => v + '톤' },
      items: m => [
        { fn: x => 20 / (10 + x), c: 'brand', w: 2.4 },
        { pt: [m, 20 / (10 + m)], c: 'bad', label: `${r2(20 / (10 + m))} m/s`, pos: 'ne' }
      ],
      info: m => `10톤 × 2 m/s + ${m}톤 × 0 = (10 + ${m})톤 × v → v = 20 ÷ ${10 + m} = <b>${r2(20 / (10 + m))} m/s</b>. 운동 에너지는 ${r1(0.5 * 10 * 4)} → ${r1(0.5 * (10 + m) * Math.pow(20 / (10 + m), 2))} kJ — 붙는 충돌은 에너지를 잃어도 운동량은 지킨다.`,
      caption: '가로축: 정지해 있던 화물칸 질량(톤), 세로축: 연결된 뒤 속도(m/s). 10톤 화물칸이 2 m/s로 와서 붙는다.'
    },
    {
      x: [0, 0.21], y: [0, 95], xt: [0, 0.05, 0.1, 0.15, 0.2], yt: [0, 20, 40, 60, 80], xl: '', yl: '',
      slider: { label: '멈추는 시간', min: 0.01, max: 0.2, step: 0.01, def: 0.02, fmt: v => v.toFixed(2) + ' 초' },
      items: T => [
        { fn: x => (x < 0.0095 ? NaN : 900 / x / 1000), c: 'brand', w: 2.4 },
        { seg: [[0.01, 0], [0.01, 90]], c: 'faint', w: 1, dash: true },
        { pt: [T, 0.9 / T], c: 'bad', label: `${r1(0.9 / T)} kN`, pos: 'ne' },
        { text: [0.2, 12], t: '에어백·안전띠', c: 'good', anchor: 'end' },
        { text: [0.013, 85], t: '단단한 핸들', c: 'bad', anchor: 'start' }
      ],
      info: T => `60 kg × 15 m/s(시속 54 km) = 900 kg·m/s를 ${T.toFixed(2)}초에 멈춘다: F = 900 ÷ ${T.toFixed(2)} = <b>${r1(0.9 / T)} kN</b> (몸무게의 약 ${Math.round(900 / T / 600)}배)`,
      caption: '가로축: 멈추는 데 걸린 시간(초), 세로축: 평균 힘(kN). 충격량은 같으니 시간을 늘릴수록 힘이 반비례로 준다.'
    }
  ];
  G.forEach((g, i) => { if (U.derivation[i]) U.derivation[i].graph = g; });
})(window.UNITS && window.UNITS['momentum']);
