// 보강 2: 뉴턴 제2법칙 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r1 = v => Math.round(v * 10) / 10;
  const r2 = v => Math.round(v * 100) / 100;
  // 엘리베이터: 0~2초 위로 +1.5, 2~8초 등속, 8~10초 −1.5 (올라가다 멈춤)
  const acc = t => (t < 0 || t > 10 ? 0 : t < 2 ? 1.5 : t < 8 ? 0 : -1.5);
  const vel = t => (t <= 0 ? 0 : t < 2 ? 1.5 * t : t < 8 ? 3 : t < 10 ? 3 - 1.5 * (t - 8) : 0);
  const G = [
    {
      x: [0, 65], y: [0, 6.5], xt: [0, 10, 20, 30, 40, 50, 60], yt: [0, 1, 2, 3, 4, 5, 6], xl: '힘 F (N)', yl: '',
      slider: { label: '미는 사람 수', min: 1, max: 6, step: 1, def: 2, fmt: v => v + '명' },
      items: n => [
        { fn: F => F / 10, c: 'brand', w: 2.4 },
        ...[1, 2, 3, 4, 5, 6].map(k => ({ pt: [10 * k, k], c: k === n ? 'bad' : 'faint', label: k === n ? `${n} m/s²` : '', pos: 'nw' }))
      ],
      info: n => `한 사람이 10 N씩 ${n}명 → F = ${10 * n} N, 10 kg 수레의 가속도 a = ${10 * n} ÷ 10 = <b>${n} m/s²</b>. 힘이 ${n}배면 가속도도 ${n}배.`,
      caption: '세로축: 가속도(m/s²). 10 kg 수레를 미는 힘과 가속도는 원점을 지나는 직선 — a ∝ F.'
    },
    {
      x: [0, 42], y: [0, 10.5], xt: [0, 10, 20, 30, 40], yt: [0, 2, 4, 6, 8, 10], xl: '', yl: '',
      slider: { label: '수레 질량 m', min: 2, max: 40, step: 1, def: 10, fmt: v => v + ' kg' },
      items: m => [
        { fn: x => (x < 1.9 ? NaN : 20 / x), c: 'brand', w: 2.4 },
        { fn: x => (x < 5.7 ? NaN : 60 / x), c: 'warn', w: 1.8, dash: true },
        { pt: [m, 20 / m], c: 'bad', label: `${r2(20 / m)} m/s²`, pos: 'ne' },
        { text: [41, 2.1], t: '60 N', c: 'warn', anchor: 'end' },
        { text: [41, 0.95], t: '20 N', c: 'brand', anchor: 'end' }
      ],
      info: m => `20 N으로 ${m} kg을 밀면 a = 20 ÷ ${m} = <b>${r2(20 / m)} m/s²</b>. 질량 ${m * 3} kg을 60 N(3배 힘)으로 밀어도 60 ÷ ${m * 3} = ${r2(20 / m)} m/s² — 같다.`,
      caption: '가로축: 질량(kg), 세로축: 가속도(m/s²). 파랑: 20 N일 때 a = 20/m(반비례), 주황 점선: 60 N. 힘과 질량을 같은 비율로 늘리면 가속도는 그대로.'
    },
    {
      x: [0, 5.3], y: [0, 13.5], xt: [0, 1, 2, 3, 4, 5], yt: [0, 3, 6, 9, 12], xl: '가속도 a (m/s²)', yl: '',
      slider: { label: '자동차 질량 m', min: 500, max: 2500, step: 100, def: 1500, fmt: v => v + ' kg' },
      items: m => [
        { fn: a => m * a / 1000, c: 'brand', w: 2.4 },
        { fn: a => 1500 * a / 1000, c: 'faint', w: 1, dash: true },
        { seg: [[3, 0], [3, m * 3 / 1000]], c: 'faint', w: 1, dash: true },
        { pt: [3, m * 3 / 1000], c: 'bad', label: `${r2(m * 3 / 1000)} kN`, pos: 'nw' }
      ],
      info: m => `F = ma = ${m} kg × 3 m/s² = <b>${m * 3} N</b> = ${r2(m * 3 / 1000)} kN. 직선의 기울기가 질량이다(1 kg을 1 m/s²로 = 1 N).`,
      caption: '세로축: 필요한 힘(kN). 파랑: 지금 질량, 회색 점선: 1500 kg. 무거운 차일수록 같은 가속에 더 큰 힘(기울기 = 질량).'
    },
    {
      x: [0, 11], y: [44, 76], xt: [0, 2, 4, 6, 8, 10], yt: [45, 50, 55, 60, 65, 70, 75], xl: '', yl: '',
      slider: { label: '시각 t', min: 0, max: 10.5, step: 0.25, def: 1, fmt: v => v.toFixed(2) + ' 초' },
      items: t => [
        { seg: [[0, 60], [11, 60]], c: 'faint', w: 1, dash: true },
        { fn: x => 6 * (10 + acc(x)), c: 'brand', w: 2.4 },
        { fn: x => 46 + vel(x) * 3, c: 'warn', w: 1.6, dash: true },
        { pt: [t, 6 * (10 + acc(t))], c: 'bad', label: `${r1(6 * (10 + acc(t)))} kg`, pos: 'ne' },
        { text: [10.9, 56.4], t: '속도', c: 'warn', anchor: 'end' }
      ],
      info: t => { const a = acc(t); return `t = ${t.toFixed(2)}초: 가속도 ${a > 0 ? '+' : ''}${a} m/s², 속도 ${r1(vel(t))} m/s. N = 60 × (10 ${a >= 0 ? '+' : '−'} ${Math.abs(a)}) = ${r1(60 * (10 + a))} N → 체중계 <b>${r1(6 * (10 + a))} kg</b> ${a > 0 ? '(무거워짐)' : a < 0 ? '(가벼워짐)' : '(평소)'}`; },
      caption: '가로축: 시간(초). 60 kg 사람, 올라가는 엘리베이터. 파랑: 체중계 눈금(kg), 주황 점선: 엘리베이터 속도(모양만). 눈금은 속도가 아니라 가속도를 따라간다 — 일정한 속도로 갈 때는 평소 그대로.'
    }
  ];
  G.forEach((g, i) => { if (U.derivation[i]) U.derivation[i].graph = g; });
})(window.UNITS && window.UNITS['newton-second']);
