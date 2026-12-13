// 보강 2: 각도 — 유도 단계 슬라이더 그래프 (x 15.7 · y 10 실제 비율)
(function (U) {
  if (!U) return;
  const R = d => d * Math.PI / 180, D = r => r * 180 / Math.PI;
  const arc = (cx, cy, r, a0, a1, c, w) => { const out = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 6)); for (let k = 0; k < n; k++) { const t1 = R(a0 + (a1 - a0) * k / n), t2 = R(a0 + (a1 - a0) * (k + 1) / n); out.push({ seg: [[cx + r * Math.cos(t1), cy + r * Math.sin(t1)], [cx + r * Math.cos(t2), cy + r * Math.sin(t2)]], c, w }); } return out; };
  const ang = (P, Q, S) => { const a = Math.atan2(Q[1] - P[1], Q[0] - P[0]), b = Math.atan2(S[1] - P[1], S[0] - P[0]); let d = Math.abs(D(a - b)); if (d > 180) d = 360 - d; return d; };
  const dir = (P, Q) => D(Math.atan2(Q[1] - P[1], Q[0] - P[0]));
  const corner = (P, Q, S, c) => { let a = dir(P, Q), b = dir(P, S); let d = b - a; while (d > 180) d -= 360; while (d < -180) d += 360; return arc(P[0], P[1], 0.8, a, a + d, c, 2); };
  const poly = (P, c, w) => P.map((p, i) => ({ seg: [p, P[(i + 1) % P.length]], c, w }));
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '돌아간 각', min: 0, max: 360, step: 15, def: 90, fmt: v => v + '°' },
      items: a => { const cx = 7.85, cy = 5, r = 3.6; return [
        { seg: [[cx, cy], [cx + r, cy]], c: 'ink', w: 2.4 },
        { seg: [[cx, cy], [cx + r * Math.cos(R(a)), cy + r * Math.sin(R(a))]], c: 'bad', w: 2.6 },
        ...(a > 0 ? arc(cx, cy, 1.2, 0, a, 'warn', 2.4) : []),
        { pt: [cx, cy], c: 'ink', label: '', pos: 'ne' },
        { text: [cx + 2.1 * Math.cos(R(a / 2)), cy + 2.1 * Math.sin(R(a / 2)) - 0.2], t: `${a}°`, c: 'warn', anchor: 'middle' }
      ]; },
      info: a => `${a}° = ${a === 90 ? '직각(4분의 1바퀴)' : a === 180 ? '일직선(반 바퀴)' : a === 360 ? '한 바퀴' : `한 바퀴의 ${Math.round(a / 360 * 1000) / 10}%`}. 시계 숫자 한 칸은 30°라서 ${a}°는 ${a / 30}칸.`,
      caption: '검정 변을 기준으로 빨간 변이 돌아간 정도가 각의 크기. 한 바퀴 = 360°.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '꼭짓점 위치', min: 2, max: 13.5, step: 0.5, def: 6, fmt: v => String(v) },
      items: t => { const A = [2.5, 1.5], B = [13, 1.5], C = [t, 8.2]; const a = ang(A, B, C), b = ang(B, A, C), c = 180 - a - b; return [
        ...poly([A, B, C], 'brand', 2.4),
        ...corner(A, B, C, 'bad'), ...corner(B, C, A, 'good'), ...corner(C, A, B, 'warn'),
        { text: [A[0] + 1.3, A[1] + 0.3], t: `${Math.round(a)}°`, c: 'bad', anchor: 'start' },
        { text: [B[0] - 1.3, B[1] + 0.3], t: `${Math.round(b)}°`, c: 'good', anchor: 'end' },
        { text: [C[0], C[1] - 1.6], t: `${Math.round(c)}°`, c: 'warn', anchor: 'middle' }
      ]; },
      info: t => { const A = [2.5, 1.5], B = [13, 1.5], C = [t, 8.2]; const a = Math.round(ang(A, B, C)), b = Math.round(ang(B, A, C)); return `${a}° + ${b}° + ${180 - a - b}° = <b>180°</b>. 꼭짓점을 어디로 옮겨도 세 각의 합은 그대로다.`; },
      caption: '맨 위 꼭짓점을 좌우로 움직여 삼각형 모양을 바꿔 본다. 세 각의 크기는 바뀌어도 합은 늘 180°.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '오른쪽 위 꼭짓점', min: 8, max: 14, step: 0.5, def: 11, fmt: v => String(v) },
      items: t => { const P = [[2, 1.5], [13, 1.5], [t, 8.5], [4, 7]]; const s = P.map((p, i) => ang(p, P[(i + 1) % 4], P[(i + 3) % 4])); return [
        ...poly(P, 'brand', 2.4),
        { seg: [P[0], P[2]], c: 'warn', w: 1.6, dash: true },
        ...P.map((p, i) => ({ text: [p[0] + (i === 1 || i === 2 ? -0.5 : 0.5), p[1] + (i < 2 ? 0.5 : -0.9)], t: `${Math.round(s[i])}°`, c: 'bad', anchor: i === 1 || i === 2 ? 'end' : 'start' }))
      ]; },
      info: t => { const P = [[2, 1.5], [13, 1.5], [t, 8.5], [4, 7]]; const s = P.map((p, i) => Math.round(ang(p, P[(i + 1) % 4], P[(i + 3) % 4]))); return `${s.join('° + ')}° = <b>${s.reduce((a, b) => a + b, 0)}°</b> (반올림 때문에 1° 차이가 날 수 있음) — 대각선(점선)이 삼각형 2개로 나눠 180° × 2 = 360°.`; },
      caption: '꼭짓점을 움직여도 네 각의 합은 360°. 주황 점선 대각선이 사각형을 삼각형 두 개로 나눈다.'
    },
    3: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '변의 수 n', min: 3, max: 10, step: 1, def: 5, fmt: v => v + '각형' },
      items: n => { const cx = 7.85, cy = 5, r = 4.2, P = []; for (let k = 0; k < n; k++) { const t = R(-90 - 180 / n + 360 * k / n); P.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } const out = [...poly(P, 'brand', 2.4)]; for (let k = 2; k < n - 1; k++) out.push({ seg: [P[0], P[k]], c: 'warn', w: 1.6, dash: true }); out.push({ pt: P[0], c: 'bad', label: '', pos: 'ne' }); return out; },
      info: n => `${n}각형: 한 꼭짓점(빨강)에서 대각선 ${n - 3}개 → 삼각형 <b>${n - 2}개</b> → 각의 합 180° × ${n - 2} = <b>${180 * (n - 2)}°</b>. 정${n}각형의 한 각은 ${Math.round(180 * (n - 2) / n * 10) / 10}°.`,
      caption: '빨간 꼭짓점에서 그은 대각선(주황 점선)이 다각형을 삼각형 (n − 2)개로 나눈다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['angles']);
