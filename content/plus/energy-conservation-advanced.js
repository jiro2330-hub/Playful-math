// 보강 2: 역학적 에너지 보존 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r1 = v => Math.round(v * 10) / 10;
  // 롤러코스터 선로: 꼭짓점을 코사인으로 부드럽게 이음
  const KP = [[0, 45], [20, 5], [40, 35], [60, 10], [85, 50], [100, 50]];
  const track = x => { for (let i = 0; i + 1 < KP.length; i++) { const [x0, y0] = KP[i], [x1, y1] = KP[i + 1]; if (x <= x1) { const t = (x - x0) / (x1 - x0); return y0 + (y1 - y0) * (1 - Math.cos(Math.PI * t)) / 2; } } return KP[KP.length - 1][1]; };
  const H0 = 45.5;   // 출발할 때 거의 멈춘 상태
  const reach = (() => { for (let x = 60; x <= 100; x += 0.05) if (track(x) >= H0) return x; return 100; })();
  const G = [
    {
      x: [0, 21], y: [0, 17000], xt: [0, 5, 10, 15, 20], yt: [0, 4000, 8000, 12000, 16000], xl: '높이 h (m)', yl: '',
      slider: { label: '질량 m', min: 30, max: 80, step: 5, def: 50, fmt: v => v + ' kg' },
      items: m => [
        { fn: h => m * 10 * h, c: 'brand', w: 2.4 },
        { seg: [[10, 0], [10, m * 100]], c: 'faint', w: 1, dash: true },
        { pt: [10, m * 100], c: 'bad', label: `${m * 100} J`, pos: 'nw' }
      ],
      info: m => `${m} kg을 3층(10 m)까지: E<sub>p</sub> = ${m} × 10 × 10 = <b>${m * 100} J</b>. 기울기 mg = ${m * 10} N — 무거울수록 같은 높이에 더 많은 에너지가 저장된다.`,
      caption: '세로축: 위치 에너지(J). 들어 올린 일 mg × h가 그대로 저장된다. 계단으로 가든 엘리베이터로 가든 같은 값.'
    },
    {
      x: [0, 21], y: [0, 440], xt: [0, 5, 10, 15, 20], yt: [0, 100, 200, 300, 400], xl: '떨어진 높이 (m)', yl: '',
      slider: { label: '떨어뜨린 높이 h', min: 1, max: 20, step: 1, def: 5, fmt: v => v + ' m' },
      items: h => { const v = Math.sqrt(20 * h); return [
        { fn: x => 20 * x, c: 'brand', w: 2.4 },
        { pt: [h, 0.5 * 2 * v * v], c: 'warn', label: `½mv² = ${Math.round(v * v)} J`, pos: 'se' }
      ]; },
      info: h => { const v = Math.sqrt(20 * h); return `2 kg 공을 ${h} m에서: v² = 2 × 10 × ${h} = ${20 * h}, v = <b>${r1(v)} m/s</b>. ½ × 2 × ${20 * h} = <b>${20 * h} J</b> = mgh = 2 × 10 × ${h} = ${20 * h} J`; },
      caption: '세로축: 에너지(J). 파랑: 처음 위치 에너지 mgh, 주황 점: 바닥 직전 운동 에너지 ½mv²(등가속도 공식으로 구한 v). 언제나 같은 자리에 찍힌다.'
    },
    {
      x: [0, 21], y: [0, 440], xt: [0, 5, 10, 15, 20], yt: [0, 100, 200, 300, 400], xl: '', yl: '',
      slider: { label: '지금 높이', min: 0, max: 20, step: 1, def: 15, fmt: v => v + ' m' },
      items: h => [
        { fn: x => 20 * x, c: 'brand', w: 2.4 },
        { fn: x => 400 - 20 * x, c: 'warn', w: 2.4 },
        { seg: [[0, 400], [21, 400]], c: 'bad', w: 1.6, dash: true },
        { seg: [[h, 0], [h, 400]], c: 'faint', w: 1, dash: true },
        { pt: [h, 20 * h], c: 'brand', label: `위치 ${20 * h}`, pos: 'nw' },
        { pt: [h, 400 - 20 * h], c: 'warn', label: `운동 ${400 - 20 * h}`, pos: 'ne' },
        { text: [6, 415], t: '합 400 J', c: 'bad', anchor: 'middle' }
      ],
      info: h => `2 kg 공이 20 m에서 떨어져 ${h} m를 지날 때: 위치 에너지 2 × 10 × ${h} = ${20 * h} J, 운동 에너지 ${400 - 20 * h} J(v = ${r1(Math.sqrt(2 * 10 * (20 - h)))} m/s), 합 <b>400 J</b>`,
      caption: '가로축: 지금 높이(m), 세로축: 에너지(J). 파랑: 위치 에너지, 주황: 운동 에너지, 빨간 점선: 합. 한쪽이 줄어든 만큼 다른 쪽이 는다.'
    },
    {
      x: [0, 100], y: [0, 56], xt: [0, 20, 40, 60, 80, 100], yt: [0, 10, 20, 30, 40, 50], xl: '', yl: '',
      slider: { label: '선로 위치', min: 0, max: 100, step: 1, def: 20, fmt: v => v + ' m' },
      items: x => { const y = track(x), ok = y < H0 && x <= reach, v = ok ? Math.sqrt(20 * (H0 - y)) : NaN; const out = [
        { fn: track, c: 'brand', w: 2.6 },
        { seg: [[0, H0], [100, H0]], c: 'faint', w: 1, dash: true },
        { fn: t => (t > reach ? NaN : Math.sqrt(Math.max(0, 20 * (H0 - track(t))))), c: 'warn', w: 1.8, dash: true },
        { seg: [[reach, track(reach)], [reach, 0]], c: 'bad', w: 1.2, dash: true },
        { text: [55, H0 + 1.8], t: '출발 높이', c: 'ink', anchor: 'middle' }
      ]; if (ok) out.push({ pt: [x, y], c: 'bad', label: `${r1(v)} m/s`, pos: 'ne' }); else out.push({ pt: [Math.min(x, 100), y], c: 'faint', label: '못 감', pos: 'ne' }); return out; },
      info: x => { const y = track(x); return y < H0 && x <= reach ? `${x} m 지점(높이 ${r1(y)} m): v = √(2 × 10 × (${H0} − ${r1(y)})) = <b>${r1(Math.sqrt(20 * (H0 - y)))} m/s</b> (시속 ${Math.round(Math.sqrt(20 * (H0 - y)) * 3.6)} km)` : `${x} m 지점(높이 ${r1(y)} m)은 출발 높이 ${H0} m보다 높다 — 차는 ${r1(reach)} m 근처에서 멈췄다가 되돌아온다. <b>그래서 첫 언덕이 제일 높아야 한다.</b>`; },
      caption: '파랑: 선로 높이(m), 주황 점선: 그 지점의 속력(m/s, 같은 눈금 숫자). 마찰이 없으면 속력은 출발 높이와의 차이만으로 정해진다.'
    }
  ];
  G.forEach((g, i) => { if (U.derivation[i]) U.derivation[i].graph = g; });
})(window.UNITS && window.UNITS['energy-conservation']);
