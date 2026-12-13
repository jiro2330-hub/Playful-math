// 보강 2: 비와 비율, 백분율 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const PX = 308 / 15.7;
  const cellv = (x, y, s, col) => ({ seg: [[x + s / 2, y + 0.04], [x + s / 2, y + s - 0.04]], c: col, w: PX * s - 2 });
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '안경 쓴 학생', min: 0, max: 25, step: 1, def: 10, fmt: v => v + '명' },
      items: k => { const out = []; for (let i = 0; i < 25; i++) out.push({ pt: [3.85 + (i % 5) * 2, 8.6 - Math.floor(i / 5) * 1.6], c: i < k ? 'bad' : 'brand', label: '', pos: 'ne' }); out.push({ text: [7.85, 0.6], t: `${k} : 25`, c: 'bad', anchor: 'middle' }); return out; },
      info: k => `반 25명(기준량) 중 안경 쓴 학생 ${k}명(빨강) → 비 <b>${k} : 25</b>. 뒤의 25가 무엇과 견주는지 알려 준다.`,
      caption: '점 하나가 학생 한 명. 빨강이 안경 쓴 학생.'
    },
    1: {
      x: [0, 5], y: [-0.15, 1.1], xt: [], yt: [0, 0.25, 0.5, 0.75, 1], xl: '', yl: '',
      slider: { label: '옆 반(30명) 안경 쓴 학생', min: 0, max: 30, step: 1, def: 15, fmt: v => v + '명' },
      items: k => [
        { seg: [[1.5, 0], [1.5, 0.4]], c: 'rgba(99,102,241,0.65)', w: 40 }, { seg: [[3.5, 0], [3.5, k / 30]], c: 'rgba(245,158,11,0.7)', w: 40 },
        { text: [1.5, 0.45], t: '0.4', c: 'brand', anchor: 'middle' }, { text: [3.5, k / 30 + 0.05], t: (k / 30).toFixed(2), c: 'warn', anchor: 'middle' },
        { text: [1.5, -0.09], t: '우리 반 10/25', c: 'ink', anchor: 'middle' }, { text: [3.5, -0.09], t: `옆 반 ${k}/30`, c: 'ink', anchor: 'middle' }
      ],
      info: k => `우리 반 10 ÷ 25 = 0.4, 옆 반 ${k} ÷ 30 = ${(k / 30).toFixed(2)} → ${k / 30 > 0.4 ? '옆 반 비율이 더 높다' : k / 30 < 0.4 ? '우리 반 비율이 더 높다' : '같다'}. 사람 수(10명 vs ${k}명)만 보면 판단이 달라질 수 있다.`,
      caption: '세로축: 비율(비교하는 양 ÷ 기준량). 기준량이 달라도 비율로 바꾸면 견줄 수 있다.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '비율', min: 0, max: 1, step: 0.01, def: 0.35, fmt: v => v.toFixed(2) },
      items: r => { const n = Math.round(r * 100), s = 0.82, out = []; for (let k = 0; k < 100; k++) out.push(cellv(3.75 + (k % 10) * s, 8.28 - Math.floor(k / 10) * s, s, k < n ? 'rgba(239,68,68,0.6)' : 'rgba(148,163,184,0.2)')); return out; },
      info: r => `비율 ${r.toFixed(2)} × 100 = <b>${Math.round(r * 100)}%</b> — 100칸 중 ${Math.round(r * 100)}칸.`,
      caption: '100칸 판. 비율에 100을 곱하면 100칸 중 몇 칸인지(백분율)가 된다.'
    },
    3: {
      x: [0, 4], y: [-1500, 11500], xt: [], yt: [0, 2500, 5000, 7500, 10000], xl: '', yl: '',
      slider: { label: '추가 할인', min: 0, max: 50, step: 5, def: 20, fmt: v => v + '%' },
      items: q => { const a = 7000, b = 7000 * (1 - q / 100); return [
        { seg: [[0.8, 0], [0.8, 10000]], c: 'rgba(148,163,184,0.6)', w: 36 }, { seg: [[2, 0], [2, a]], c: 'rgba(99,102,241,0.6)', w: 36 }, { seg: [[3.2, 0], [3.2, b]], c: 'rgba(239,68,68,0.6)', w: 36 },
        { text: [0.8, 10300], t: '10000', c: 'ink', anchor: 'middle' }, { text: [2, a + 300], t: '7000', c: 'brand', anchor: 'middle' }, { text: [3.2, b + 300], t: String(Math.round(b)), c: 'bad', anchor: 'middle' },
        { text: [0.8, -900], t: '처음', c: 'ink', anchor: 'middle' }, { text: [2, -900], t: '30% 할인', c: 'ink', anchor: 'middle' }, { text: [3.2, -900], t: `${q}% 더`, c: 'ink', anchor: 'middle' },
        { seg: [[0.3, 10000 * (1 - (30 + q) / 100)], [3.7, 10000 * (1 - (30 + q) / 100)]], c: 'warn', w: 1.4, dash: true }
      ]; },
      info: q => { const b = 7000 * (1 - q / 100); return `10000 × 0.7 × ${(1 - q / 100).toFixed(2)} = <b>${Math.round(b)}원</b> → 모두 <b>${Math.round(100 - b / 100)}% 할인</b>. ${30 + q}% 할인이라면 ${10000 - 100 * (30 + q)}원(주황 점선)이어야 하지만, 두 번째 할인의 기준이 7000원이라 덜 깎인다.`; },
      caption: '세로축: 가격(원). 회색 처음 → 파랑 30% 할인 → 빨강 추가 할인. 주황 점선은 단순히 할인율을 더했을 때의 가격.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['ratio-percent']);
