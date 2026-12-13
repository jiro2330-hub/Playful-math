// 보강 2: 만유인력 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r1 = v => Math.round(v * 10) / 10;
  const r2 = v => Math.round(v * 100) / 100;
  const lg = v => Math.log(v) / Math.LN10;
  const GM = 3.986e14, RE = 6.371e6;
  // 뉴턴의 대포: 지구 반지름 = 1, 원궤도 속력(지표) = 1 ↔ 7.9 km/s. 그림 중심 (3, 2)
  const CX = 3, CY = 2, S = 0.6;
  const cannon = vk => { const v0 = vk / 7.9; let x = 0, y = 1.25, vx = v0, vy = 0; const pts = [[x, y]]; const dt = 0.01; for (let k = 0; k < 4000; k++) { const r = Math.hypot(x, y), a = -1 / (r * r * r); vx += a * x * dt; vy += a * y * dt; x += vx * dt; y += vy * dt; pts.push([x, y]); if (Math.hypot(x, y) < 1) break; if (k > 50 && Math.hypot(x - pts[0][0], y - pts[0][1]) < 0.02) break; if (Math.hypot(x, y) > 2.4) break; } return pts; };
  const circ = (r, c, w, dash) => { const out = []; for (let k = 0; k < 60; k++) { const a1 = 2 * Math.PI * k / 60, a2 = 2 * Math.PI * (k + 1) / 60; out.push({ seg: [[CX + S * r * Math.cos(a1), CY + S * r * Math.sin(a1)], [CX + S * r * Math.cos(a2), CY + S * r * Math.sin(a2)]], c, w, dash }); } return out; };
  const G = [
    {
      x: [0.64, 5.36], y: [0.5, 3.5], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '쏘는 속력', min: 3, max: 9.5, step: 0.5, def: 6, fmt: v => v + ' km/s' },
      items: vk => { const p = cannon(vk); const out = [...circ(1, 'brand', 2)]; for (let k = 0; k + 1 < p.length; k += 3) { const q = p[Math.min(k + 3, p.length - 1)]; out.push({ seg: [[CX + S * p[k][0], CY + S * p[k][1]], [CX + S * q[0], CY + S * q[1]]], c: 'bad', w: 2 }); } out.push({ seg: [[CX - 0.12, CY + S * 0.98], [CX, CY + S * 1.25]], c: 'ink', w: 1.6 }, { seg: [[CX + 0.12, CY + S * 0.98], [CX, CY + S * 1.25]], c: 'ink', w: 1.6 }, { pt: [CX, CY + S * 1.25], c: 'warn', label: '', pos: 'ne' }); out.push({ text: [CX, CY - 0.1], t: '지구', c: 'brand', anchor: 'middle' }); return out; },
      info: vk => `${vk} km/s로 수평으로 쏘면 ${vk < 6.8 ? '떨어지다가 지면에 닿는다 — 빠를수록 더 멀리' : vk < 7.4 ? '떨어지는 만큼 지면도 둥글게 휘어 나가 <b>계속 떨어지면서 원을 그린다</b>(궤도)' : '지구를 도는 길쭉한 타원 궤도가 된다'}. 이 높이(지구 반지름의 1.25배)에서 원궤도 속력은 7.9 ÷ √1.25 ≈ <b>7.07 km/s</b>.`,
      caption: '뉴턴의 대포(아주 높은 산에서 수평으로 쏨, 공기 저항 없음, 산 높이는 지구 반지름의 1/4로 크게 과장). 달도 이렇게 "떨어지면서 빗나가는" 중이다.'
    },
    {
      x: [-0.1, 1.95], y: [-3.55, 1.4], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '지구 중심에서 거리', min: 1, max: 60, step: 1, def: 60, fmt: v => '지구 반지름의 ' + v + '배' },
      items: d => [
        { fn: x => lg(9.8) - 2 * x, c: 'brand', w: 2.4 },
        ...[1, 2, 5, 10, 20, 60].map(v => ({ text: [lg(v), -3.4], t: String(v), c: 'ink', anchor: 'middle' })),
        ...[[10, '10'], [1, '1'], [0.1, '0.1'], [0.01, '0.01'], [0.001, '0.001']].map(([v, t]) => ({ text: [-0.03, lg(v) - 0.05], t, c: 'ink', anchor: 'end' })),
        ...[10, 1, 0.1, 0.01, 0.001].map(v => ({ seg: [[0, lg(v)], [1.95, lg(v)]], c: 'faint', w: 0.6, dash: true })),
        { pt: [lg(d), lg(9.8 / (d * d))], c: 'bad', label: `${9.8 / (d * d) >= 0.1 ? r2(9.8 / (d * d)) : (9.8 / (d * d)).toFixed(4)} m/s²`, pos: d > 15 ? 'sw' : 'ne' }
      ],
      info: d => `거리 ${d}배 → 중력 가속도 9.8 ÷ ${d}² = 9.8 ÷ ${d * d} = <b>${(9.8 / (d * d)).toFixed(4)} m/s²</b>${d === 60 ? ' — 달의 공전에서 구한 0.0027 m/s²와 맞는다' : ''}`,
      caption: '가로·세로 모두 로그 눈금(10배마다 같은 간격). 가로: 지구 반지름의 몇 배, 세로: 중력 가속도(m/s²). 역제곱 법칙이라 기울기 −2인 직선.'
    },
    {
      x: [0, 3.1], y: [0, 2.6], xt: [0, 0.5, 1, 1.5, 2, 2.5, 3], yt: [0, 0.5, 1, 1.5, 2, 2.5], xl: '', yl: '',
      slider: { label: '두 사람 사이 거리 r', min: 0.4, max: 3, step: 0.1, def: 1, fmt: v => v.toFixed(1) + ' m' },
      items: r => [
        { fn: x => (x < 0.38 ? NaN : 6.67e-11 * 3600 / (x * x) * 1e7), c: 'brand', w: 2.4 },
        { fn: x => (x < 0.38 ? NaN : 6.67e-11 * 7200 / (x * x) * 1e7), c: 'warn', w: 1.8, dash: true },
        { pt: [r, 6.67e-11 * 3600 / (r * r) * 1e7], c: 'bad', label: `${r2(6.67e-11 * 3600 / (r * r) * 1e7)}`, pos: 'ne' }
      ],
      info: r => `60 kg 두 사람, ${r.toFixed(1)} m: F = 6.67 × 10⁻¹¹ × 60 × 60 ÷ ${r.toFixed(1)}² = <b>${r2(6.67e-11 * 3600 / (r * r) * 1e7)} × 10⁻⁷ N</b>. 거리 2배 → 1/4, 한쪽 질량 2배(주황 점선) → 2배.`,
      caption: '가로축: 거리(m), 세로축: 인력(× 10⁻⁷ N). 파랑: 60 kg과 60 kg, 주황 점선: 120 kg과 60 kg. 먼지 한 톨 무게보다 작다.'
    },
    {
      x: [0, 38], y: [0, 8.6], xt: [0, 10, 20, 30], yt: [0, 2, 4, 6, 8], xl: '', yl: '',
      slider: { label: '고도 h', min: 200, max: 36000, step: 100, def: 400, fmt: v => v.toLocaleString('ko-KR') + ' km' },
      items: h => { const v = x => Math.sqrt(GM / (RE + x * 1e6)) / 1000; return [
        { fn: v, c: 'brand', w: 2.4 },
        { pt: [0.4, v(0.4)], c: 'faint', label: '', pos: 'ne' },
        { pt: [20.2, v(20.2)], c: 'faint', label: 'GPS', pos: 'ne' },
        { pt: [35.786, v(35.786)], c: 'faint', label: '정지', pos: 'n' },
        { pt: [h / 1000, v(h / 1000)], c: 'bad', label: `${r2(v(h / 1000))} km/s`, pos: 'ne' }
      ]; },
      info: h => { const r = RE + h * 1000, v = Math.sqrt(GM / r), T = 2 * Math.PI * r / v; return `고도 ${h.toLocaleString('ko-KR')} km: r = ${Math.round(r / 1000).toLocaleString('ko-KR')} km, v = √(GM/r) = <b>${r2(v / 1000)} km/s</b>, 한 바퀴 <b>${T < 7200 ? Math.round(T / 60) + '분' : r1(T / 3600) + '시간'}</b>`; },
      caption: '가로축: 고도(천 km), 세로축: 원궤도 속력(km/s). 회색 점: 우주정거장(400 km), GPS(20,200 km), 정지 궤도(35,786 km, 24시간 주기).'
    }
  ];
  G.forEach((g, i) => { if (U.derivation[i]) U.derivation[i].graph = g; });
})(window.UNITS && window.UNITS['gravitation']);
