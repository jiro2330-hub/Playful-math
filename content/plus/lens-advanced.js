// 보강 2: 빛의 굴절과 렌즈 — 유도 단계 슬라이더 그래프 (x 15.7 · y 10 실제 비율)
(function (U) {
  if (!U) return;
  const lensShape = (cx, cy, h, t) => { const out = []; for (let k = 0; k < 24; k++) { const a = -Math.PI / 2 + Math.PI * k / 24, b = -Math.PI / 2 + Math.PI * (k + 1) / 24; out.push({ seg: [[cx + t * Math.cos(a), cy + h * Math.sin(a)], [cx + t * Math.cos(b), cy + h * Math.sin(b)]], c: 'brand', w: 2 }, { seg: [[cx - t * Math.cos(a), cy + h * Math.sin(a)], [cx - t * Math.cos(b), cy + h * Math.sin(b)]], c: 'brand', w: 2 }); } return out; };
  const arrow = (x, y0, y1, c) => [{ seg: [[x, y0], [x, y1]], c, w: 3 }, { seg: [[x, y1], [x - 0.25, y1 - Math.sign(y1 - y0) * 0.4]], c, w: 3 }, { seg: [[x, y1], [x + 0.25, y1 - Math.sign(y1 - y0) * 0.4]], c, w: 3 }];
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '실제 깊이', min: 1, max: 4, step: 0.5, def: 2, fmt: v => v + ' m' },
      items: d => { const s = 2, top = 8.5, real = top - d * s, app = top - d * 0.75 * s; return [
        { seg: [[1, top], [14.7, top]], c: 'brand', w: 2 },
        { seg: [[1, real], [14.7, real]], c: 'ink', w: 3 },
        { seg: [[1, app], [14.7, app]], c: 'warn', w: 2, dash: true },
        { seg: [[3, top], [3, real]], c: 'ink', w: 1.2 }, { seg: [[12.7, top], [12.7, app]], c: 'warn', w: 1.2 },
        { text: [3.3, (top + real) / 2], t: `실제 ${d} m`, c: 'ink', anchor: 'start' },
        { text: [12.4, (top + app) / 2], t: `보이기에 ${d * 0.75} m`, c: 'warn', anchor: 'end' },
        { text: [14.6, top + 0.4], t: '물 표면', c: 'brand', anchor: 'end' }
      ]; },
      info: d => `실제 깊이 ${d} m인 물은 바로 위에서 보면 약 ${d} × 3/4 = <b>${d * 0.75} m</b>로 보인다. 빛이 물에서 공기로 나올 때 꺾여서, 바닥(검정)이 주황 점선 높이에 있는 것처럼 보인다.`,
      caption: '물 단면. 검정: 실제 바닥, 주황 점선: 눈에 보이는 바닥. 얕아 보여도 실제는 더 깊다.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '렌즈 두께', min: 1, max: 5, step: 1, def: 3, fmt: v => ['얇게', '조금', '보통', '두껍게', '아주 두껍게'][v - 1] },
      items: t => { const cx = 5, cy = 5, f = 12 / (t + 1), out = [...lensShape(cx, cy, 3.6, 0.15 + 0.12 * t)]; [-2.8, -1.4, 0, 1.4, 2.8].forEach(h => { out.push({ seg: [[0.4, cy + h], [cx, cy + h]], c: 'warn', w: 1.6 }); const fx = cx + f, sx = Math.min(15.4, fx + (fx - cx) * 0.5), sy = cy + h - h * (sx - cx) / f; out.push({ seg: [[cx, cy + h], [sx, sy]], c: 'warn', w: 1.6 }); }); out.push({ pt: [cx + f, cy], c: 'bad', label: '초점', pos: 'ne' }); return out; },
      info: t => `나란한 빛(주황)이 렌즈를 지나 한 점(초점)에 모인다. 초점거리 약 ${Math.round(12 / (t + 1) * 2)} cm(그림 1칸 = 2 cm). 두껍고 볼록할수록 빛을 세게 꺾어 초점이 가깝다.`,
      caption: '볼록렌즈(파랑)와 왼쪽에서 오는 햇빛. 가장자리 빛일수록 많이 꺾인다.'
    },
    2: {
      x: [-10, 10], y: [-6.4, 6.4], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '물체와 렌즈 거리 (초점거리의 몇 배)', min: 0.4, max: 3, step: 0.1, def: 2, fmt: v => v.toFixed(1) + '배' },
      items: k => { const f = 3, d = k * f, h = 1.6, out = [...lensShape(0, 0, 4.6, 0.35), { seg: [[-10, 0], [10, 0]], c: 'faint', w: 1 }, { pt: [f, 0], c: 'faint', label: 'F', pos: 's' }, { pt: [-f, 0], c: 'faint', label: 'F', pos: 's' }, ...arrow(-d, 0, h, 'ink')]; if (Math.abs(d - f) < 0.05) { out.push({ text: [0, -5.6], t: '초점 위: 상이 생기지 않음', c: 'bad', anchor: 'middle' }); return out; } const v = d * f / (d - f), H = -h * v / d; out.push({ seg: [[-d, h], [0, h]], c: 'warn', w: 1.4 }); if (v > 0) { out.push({ seg: [[0, h], [Math.min(v, 9.8), h - h / f * Math.min(v, 9.8)]], c: 'warn', w: 1.4 }, { seg: [[-d, h], [Math.min(v, 9.8), -h * Math.min(v, 9.8) / d]], c: 'good', w: 1.4 }); if (v < 9.8 && Math.abs(H) < 6) out.push(...arrow(v, 0, H, 'bad')); } else { out.push({ seg: [[0, h], [6, h - h / f * 6]], c: 'warn', w: 1.4 }, { seg: [[0, h], [v, H]], c: 'warn', w: 1, dash: true }, { seg: [[-d, h], [5, -h * 5 / d]], c: 'good', w: 1.4 }, { seg: [[-d, h], [v, H]], c: 'good', w: 1, dash: true }); if (v > -9.8 && Math.abs(H) < 6) out.push(...arrow(v, 0, H, 'bad')); } return out; },
      info: k => { const f = 3, d = k * f; if (Math.abs(d - f) < 0.05) return '물체가 초점에 있으면 빛이 나란히 나가 상이 생기지 않는다.'; const v = d * f / (d - f), m = Math.abs(v / d); return v > 0 ? `초점보다 멀리(${k.toFixed(1)}배) → 반대편에 <b>거꾸로 선 상</b>, 크기 ${Math.round(m * 10) / 10}배 (카메라·눈)` : `초점보다 가까이(${k.toFixed(1)}배) → 렌즈 너머로 <b>크고 똑바로 선 상</b>이 보인다, ${Math.round(m * 10) / 10}배 (돋보기)`; },
      caption: '검정 화살표: 물체, 빨간 화살표: 상. 주황: 렌즈와 나란히 들어와 초점을 지나는 빛, 초록: 렌즈 한가운데를 곧게 지나는 빛. 점선은 거꾸로 이은 선.'
    },
    3: {
      x: [0, 26], y: [0, 13], xt: [0, 5, 10, 15, 20, 25], yt: [0, 2, 4, 6, 8, 10, 12], xl: '', yl: '',
      slider: { label: '초점거리', min: 2.5, max: 25, step: 2.5, def: 5, fmt: v => v + ' cm' },
      items: f => [
        { fn: x => (x < 2 ? NaN : 25 / x), c: 'brand', w: 2.4 },
        { pt: [f, 25 / f], c: 'bad', label: `${Math.round(25 / f * 10) / 10}배`, pos: 'ne' }
      ],
      info: f => `배율 ≈ 25 ÷ ${f} = <b>${Math.round(25 / f * 10) / 10}배</b>. 2 mm 개미 다리가 ${Math.round(2 * 25 / f * 10) / 10} mm처럼 보인다. 초점거리가 짧을수록(볼록할수록) 크게 보인다.`,
      caption: '가로축: 돋보기의 초점거리(cm), 세로축: 대략의 배율. 반비례 곡선.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['lens']);
