// 보강 2: 비례식과 비례배분 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const G = {
    0: {
      x: [0, 5.6], y: [0, 22], xt: [0, 1, 2, 3, 4, 5], yt: [0, 4, 8, 12, 16, 20], xl: '원액 (컵)', yl: '',
      slider: { label: '원액', min: 1, max: 5, step: 1, def: 2, fmt: v => v + '컵' },
      items: a => [
        { fn: x => 4 * x, c: 'brand', w: 2.2 },
        ...[1, 2, 3, 4, 5].map(k => ({ pt: [k, 4 * k], c: k === a ? 'bad' : 'faint', label: k === a ? `${a} : ${4 * a}` : '', pos: 'nw' }))
      ],
      info: a => `원액 ${a}컵 : 물 ${4 * a}컵 — 비율 ${a} ÷ ${4 * a} = <b>0.25</b>로 1 : 4와 같다. 같은 맛인 섞는 비는 모두 원점을 지나는 한 직선 위에 있다.`,
      caption: '세로축: 물(컵). 1 : 4, 2 : 8, 3 : 12 …는 전항·후항에 같은 수를 곱한 비.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '2 : 3 = 4 : □의 □', min: 4, max: 9, step: 1, def: 6, fmt: v => String(v) },
      items: d => { const ok = 2 * d === 12; return [
        { text: [7.85, 7], t: `2 : 3 = 4 : ${d}`, c: 'ink', anchor: 'middle' },
        { text: [4, 4], t: `외항 2 × ${d} = ${2 * d}`, c: 'brand', anchor: 'middle' },
        { text: [11.7, 4], t: '내항 3 × 4 = 12', c: 'warn', anchor: 'middle' },
        { text: [7.85, 1.5], t: ok ? '같다 → 비례식' : '다르다 → 비례식이 아니다', c: ok ? 'good' : 'bad', anchor: 'middle' },
        { seg: [[2, 5.2], [6, 5.2]], c: 'brand', w: 2 }, { seg: [[9.7, 5.2], [13.7, 5.2]], c: 'warn', w: 2 }
      ]; },
      info: d => `2 : 3과 4 : ${d}: 비율 ${Math.round(2 / 3 * 1000) / 1000}과 ${Math.round(4 / d * 1000) / 1000}. 바깥 곱 ${2 * d}, 안쪽 곱 12 → ${2 * d === 12 ? '<b>같아서 비례식</b>' : '달라서 비례식이 아니다'}. □ = 6일 때만 성립.`,
      caption: '바깥쪽 두 수(외항)의 곱과 안쪽 두 수(내항)의 곱을 비교한다.'
    },
    2: {
      x: [0, 6.5], y: [0, 8.5], xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 2, 4, 6, 8], xl: '그림자 (m)', yl: '',
      slider: { label: '그림자 길이', min: 0.5, max: 6, step: 0.5, def: 4, fmt: v => v + ' m' },
      items: s => [
        { fn: x => x / 0.8, c: 'brand', w: 2.4 },
        { pt: [0.8, 1], c: 'good', label: '막대 1 m', pos: 'se' },
        { seg: [[s, 0], [s, s / 0.8]], c: 'faint', w: 1, dash: true },
        { pt: [s, s / 0.8], c: 'bad', label: `높이 ${Math.round(s / 0.8 * 100) / 100} m`, pos: 'nw' }
      ],
      info: s => `1 : 0.8 = □ : ${s} → 0.8 × □ = ${s} → □ = <b>${Math.round(s / 0.8 * 100) / 100} m</b>. 같은 시각이면 높이와 그림자의 비가 모든 물체에서 같다.`,
      caption: '세로축: 높이(m). 막대(초록 점)와 같은 직선 위에 있으면 비가 같다.'
    },
    3: {
      x: [0, 62], y: [0, 3], xt: [0, 10, 20, 30, 40, 50, 60], yt: [], xl: '', yl: '',
      slider: { label: '전체 사탕', min: 10, max: 60, step: 5, def: 30, fmt: v => v + '개' },
      items: T => { const u = T / 5, out = []; for (let k = 0; k < 5; k++) out.push({ seg: [[k * u + 0.15, 1.5], [(k + 1) * u - 0.15, 1.5]], c: k < 2 ? 'rgba(99,102,241,0.65)' : 'rgba(245,158,11,0.7)', w: 30 }); out.push({ text: [u, 2.4], t: `형 ${2 * u}`, c: 'brand', anchor: 'middle' }, { text: [3.5 * u, 2.4], t: `동생 ${3 * u}`, c: 'warn', anchor: 'middle' }); return out; },
      info: T => `${T}개를 2 : 3으로: 5몫으로 나누면 한 몫 ${T / 5}개 → 형 2몫 <b>${2 * T / 5}개</b>, 동생 3몫 <b>${3 * T / 5}개</b>. 합 ${T}개 확인.`,
      caption: '사탕 전체를 똑같은 5몫으로 나눠 형에게 2몫(파랑), 동생에게 3몫(주황).'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['proportion-elem']);
