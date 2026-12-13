// 보강 2: 평균 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r1 = v => Math.round(v * 10) / 10;
  const bars = (vals, x0, gap, col, lab) => vals.map((v, i) => [{ seg: [[x0 + i * gap, 0], [x0 + i * gap, v]], c: col(i), w: 26 }, lab ? { text: [x0 + i * gap, v + lab], t: String(Math.round(v * 10) / 10), c: 'ink', anchor: 'middle' } : null]).flat().filter(Boolean);
  const BL = 'rgba(99,102,241,0.65)', OR = 'rgba(245,158,11,0.7)', RD = 'rgba(239,68,68,0.6)';
  const G = {
    0: {
      x: [0, 4], y: [0, 8.5], xt: [], yt: [0, 2, 4, 6, 8], xl: '', yl: '',
      slider: { label: '고르게 맞추기', min: 0, max: 100, step: 10, def: 0, fmt: v => v + '%' },
      items: t => { const v = [3, 5, 7].map(x => x + (5 - x) * t / 100); return [...bars(v, 1, 1, i => (i === 2 ? OR : i === 0 ? BL : 'rgba(148,163,184,0.7)'), 0.35), { seg: [[0.3, 5], [3.7, 5]], c: 'bad', w: 1.4, dash: true }, { text: [3.75, 5.2], t: '5', c: 'bad', anchor: 'end' }]; },
      info: t => { const v = [3, 5, 7].map(x => r1(x + (5 - x) * t / 100)); return `딱지 ${v.join(', ')}장 — 합은 언제나 ${3 + 5 + 7}장. ${t === 100 ? '모두 <b>5장</b>: 이것이 평균.' : '7장인 친구(주황)가 3장인 친구(파랑)에게 넘겨주는 중.'}`; },
      caption: '막대 높이 = 딱지 수. 높은 막대를 깎아 낮은 막대를 채우면 모두 빨간 점선(평균) 높이가 된다.'
    },
    1: {
      x: [0, 8], y: [0, 48], xt: [], yt: [0, 10, 20, 30, 40], xl: '', yl: '',
      slider: { label: '며칠까지', min: 1, max: 7, step: 1, def: 7, fmt: v => v + '일' },
      items: n => { const d = [20, 35, 15, 30, 25, 40, 31].slice(0, n), m = d.reduce((a, b) => a + b, 0) / n; return [...bars(d, 1, 1, () => BL, 1.8), { seg: [[0.4, m], [n + 0.6, m]], c: 'bad', w: 1.8, dash: true }, { text: [0.45, m + 1.5], t: `평균 ${r1(m)}`, c: 'bad', anchor: 'start' }]; },
      info: n => { const d = [20, 35, 15, 30, 25, 40, 31].slice(0, n), s = d.reduce((a, b) => a + b, 0); return `${n}일 동안 읽은 쪽수 합 ${d.join(' + ')} = ${s}, 평균 ${s} ÷ ${n} = <b>${r1(s / n)}쪽</b>`; },
      caption: '하루씩 늘려 가며 합 ÷ 개수로 평균(빨간 점선)을 다시 계산한다.'
    },
    2: {
      x: [0, 5], y: [0, 125], xt: [], yt: [0, 20, 40, 60, 80, 100, 120], xl: '', yl: '',
      slider: { label: '네 과목 목표 평균', min: 80, max: 95, step: 1, def: 85, fmt: v => v + '점' },
      items: T => { const need = 4 * T - 240; return [...bars([80, 80, 80], 1, 1, () => BL, 0), { seg: [[4, 0], [4, Math.min(need, 124)]], c: need > 100 ? RD : OR, w: 26 }, { text: [4, Math.min(need, 118) + 4], t: `${need}점`, c: need > 100 ? 'bad' : 'warn', anchor: 'middle' }, { seg: [[0.4, 100], [4.6, 100]], c: 'faint', w: 1, dash: true }, { seg: [[0.4, T], [4.6, T]], c: 'bad', w: 1.4, dash: true }, ...['국어', '수학', '영어', '과학'].map((t, i) => ({ text: [i + 1, -7], t, c: 'ink', anchor: 'middle' }))]; },
      info: T => { const need = 4 * T - 240; return `네 과목 합 = ${T} × 4 = ${4 * T}점. 이미 240점 → 과학 <b>${need}점</b>${need > 100 ? ' — 100점을 넘어 불가능!' : ''}`; },
      caption: '세 과목은 평균 80점(합 240). 목표 평균(빨간 점선)을 올리면 필요한 과학 점수(주황)가 4배씩 올라간다. 회색 점선은 만점 100.'
    },
    3: {
      x: [0, 6], y: [0, 105], xt: [], yt: [0, 20, 40, 60, 80, 100], xl: '', yl: '',
      slider: { label: '마지막 값', min: 5, max: 100, step: 5, def: 100, fmt: v => String(v) },
      items: x => { const d = [1, 2, 3, 4, x], m = d.reduce((a, b) => a + b, 0) / 5; return [...bars(d, 1, 1, i => (i === 4 ? OR : BL), 3), { seg: [[0.4, m], [5.6, m]], c: 'bad', w: 1.8, dash: true }, { seg: [[0.4, 3], [5.6, 3]], c: 'good', w: 1.8, dash: true }, { text: [0.45, m + 3], t: `평균 ${r1(m)}`, c: 'bad', anchor: 'start' }, { text: [0.45, 8], t: '가운데 값 3', c: 'good', anchor: 'start' }]; },
      info: x => { const m = (10 + x) / 5; return `1, 2, 3, 4, ${x}: 평균 <b>${r1(m)}</b>, 가운데 값 <b>3</b>. 평균보다 큰 값은 ${[1, 2, 3, 4, x].filter(v => v > m).length}개뿐 — 튀는 값이 평균을 끌어올린다.`; },
      caption: '빨간 점선: 평균, 초록 점선: 크기 순서로 가운데 값. 주황 막대 하나만 커져도 평균은 따라 올라가지만 가운데 값은 그대로.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['average']);
