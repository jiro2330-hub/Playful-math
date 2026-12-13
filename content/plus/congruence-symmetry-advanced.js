// 보강 2: 합동과 대칭 — 유도 단계 슬라이더 그래프 (x 15.7 · y 10 실제 비율)
(function (U) {
  if (!U) return;
  const R = d => d * Math.PI / 180;
  const poly = (P, c, w, dash) => P.map((p, i) => ({ seg: [p, P[(i + 1) % P.length]], c, w, dash }));
  const rot = (P, cx, cy, a) => P.map(([x, y]) => [cx + (x - cx) * Math.cos(R(a)) - (y - cy) * Math.sin(R(a)), cy + (x - cx) * Math.sin(R(a)) + (y - cy) * Math.cos(R(a))]);
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '돌린 각', min: 0, max: 180, step: 15, def: 120, fmt: v => v + '°' },
      items: a => { const cx = 7.85, cy = 5, T = [[3.85, 2.5], [11.85, 2.5], [3.85, 7.5]], T2 = [[11.85, 7.5], [3.85, 7.5], [11.85, 2.5]]; return [
        ...poly([[3.85, 2.5], [11.85, 2.5], [11.85, 7.5], [3.85, 7.5]], 'faint', 1),
        ...poly(T2, 'warn', 2, true), ...poly(rot(T, cx, cy, a), 'brand', 2.6),
        { pt: [cx, cy], c: 'ink', label: '', pos: 'ne' }
      ]; },
      info: a => a === 180 ? '180° 돌리자 파랑 삼각형이 주황 점선 삼각형에 <b>완전히 겹쳤다</b> — 두 삼각형은 합동.' : `${a}° 돌렸다. 180°까지 돌리면 다른 쪽 삼각형에 겹친다.`,
      caption: '직사각형을 대각선으로 자른 두 삼각형. 파랑을 가운데 점 중심으로 돌려 주황 점선에 포개 본다.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '대응 짝', min: 0, max: 2, step: 1, def: 1, fmt: v => ['A ↔ D', 'B ↔ E', 'C ↔ F'][v] },
      items: k => { const A = [[1, 2], [6.5, 2], [2.5, 7]], D = A.map(([x, y]) => [x + 8, y]); const L = ['A', 'B', 'C'], M = ['D', 'E', 'F'], off = [[-0.4, -0.55], [0.55, -0.55], [0, 0.45]]; const out = [...poly(A, 'brand', 2.4), ...poly(D, 'warn', 2.4)]; A.forEach((p, i) => { out.push({ text: [p[0] + off[i][0], p[1] + off[i][1]], t: L[i], c: i === k ? 'bad' : 'ink', anchor: 'middle' }); out.push({ text: [D[i][0] + off[i][0], D[i][1] + off[i][1]], t: M[i], c: i === k ? 'bad' : 'ink', anchor: 'middle' }); }); out.push({ pt: A[k], c: 'bad', label: '', pos: 'ne' }, { pt: D[k], c: 'bad', label: '', pos: 'ne' }); const j = (k + 1) % 3; out.push({ seg: [A[k], A[j]], c: 'bad', w: 4 }, { seg: [D[k], D[j]], c: 'bad', w: 4 }); return out; },
      info: k => { const n = [['A', 'D', 'AB', 'DE', '5 cm'], ['B', 'E', 'BC', 'EF', '6.4 cm'], ['C', 'F', 'CA', 'FD', '5.2 cm']][k]; return `점 ${n[0]} ↔ 점 ${n[1]}, 변 ${n[2]} ↔ 변 ${n[3]}(빨강, 길이가 같다). 포개면 겹치는 자리끼리 대응한다.`; },
      caption: '△ABC ≡ △DEF. 같은 자리의 꼭짓점·변·각이 서로 대응하고, 대응변의 길이와 대응각의 크기가 같다.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '접은 정도', min: 0, max: 180, step: 15, def: 120, fmt: v => v + '°' },
      items: a => { const ax = 7.85, half = [[ax, 1.5], [ax - 4, 1.5], [ax - 4, 5.5], [ax - 2.5, 5.5], [ax - 2.5, 7.5], [ax, 9]]; const mir = half.map(([x, y]) => [2 * ax - x, y]); const fold = half.map(([x, y]) => [ax + (ax - x) * -Math.cos(R(a)), y]); return [
        ...poly(mir, 'warn', 2, true), ...poly(fold, 'brand', 2.6),
        { seg: [[ax, 0.5], [ax, 9.6]], c: 'bad', w: 1.6, dash: true }
      ]; },
      info: a => a === 180 ? '다 접자 왼쪽 반이 오른쪽 반(주황 점선)에 <b>꼭 겹쳤다</b> — 빨간 점선이 대칭축. 대응점은 축에서 같은 거리에 마주 있다.' : `${a}° 접는 중. 180°까지 접으면 겹친다.`,
      caption: '집 모양의 왼쪽 반(파랑)을 빨간 대칭축을 따라 접어 오른쪽 반에 포개 본다(옆에서 본 모습을 납작하게 그림).'
    },
    3: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '돌린 각', min: 0, max: 360, step: 15, def: 90, fmt: v => v + '°' },
      items: a => { const cx = 7.85, cy = 5, P = [[3.5, 3], [10, 3], [12.2, 7], [5.7, 7]], Q = rot(P, cx, cy, a); return [...poly(P, 'warn', 2, true), ...poly(Q, 'brand', 2.6), { seg: [P[0], P[2]], c: 'faint', w: 1 }, { seg: [P[1], P[3]], c: 'faint', w: 1 }, { pt: [cx, cy], c: 'bad', label: '중심', pos: 'ne' }, { pt: Q[0], c: 'bad', label: '', pos: 'ne' }]; },
      info: a => (a % 180 === 0 ? `${a}° 돌리자 처음 모양과 <b>완전히 겹쳤다</b>. 평행사변형은 대각선이 만나는 점을 중심으로 180°마다 겹친다 — 점대칭.` : `${a}° 돌렸다 — 아직 겹치지 않는다.`),
      caption: '평행사변형(주황 점선)을 두 대각선이 만나는 빨간 점을 중심으로 돌린다. 빨간 꼭짓점이 반 바퀴 뒤 반대편 꼭짓점 자리로 간다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['congruence-symmetry']);
