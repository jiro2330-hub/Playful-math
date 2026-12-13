// 보강 2: 자석 — 빈 유도 단계에 슬라이더 그래프
(function (U) {
  if (!U) return;
  const box = (x, y, w, h, c, lw) => [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]].map(([a, b, cc, d]) => ({ seg: [[a, b], [cc, d]], c, w: lw }));
  const OBJ = [['철못', 1], ['클립', 1], ['가위 날', 1], ['알루미늄 캔', 0], ['10원 동전', 0], ['나무젓가락', 0], ['지우개', 0], ['니켈 동전', 1]];
  const bar = (x0, x1, y, flip) => { const m = (x0 + x1) / 2; return [{ seg: [[x0, y], [m, y]], c: flip ? 'rgba(59,130,246,0.75)' : 'rgba(239,68,68,0.75)', w: 26 }, { seg: [[m, y], [x1, y]], c: flip ? 'rgba(239,68,68,0.75)' : 'rgba(59,130,246,0.75)', w: 26 }, { text: [(x0 + m) / 2, y - 0.2], t: flip ? 'S' : 'N', c: 'ink', anchor: 'middle' }, { text: [(m + x1) / 2, y - 0.2], t: flip ? 'N' : 'S', c: 'ink', anchor: 'middle' }]; };
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '자석에 대 볼 물체', min: 0, max: 7, step: 1, def: 3, fmt: v => OBJ[v][0] },
      items: k => { const out = []; OBJ.forEach(([n, ok], i) => { const x = 0.6 + (i % 4) * 3.7, y = i < 4 ? 6.2 : 2.6; out.push(...box(x, y, 3.3, 2, i === k ? 'bad' : (ok ? 'good' : 'faint'), i === k ? 3 : 1.4)); out.push({ text: [x + 1.65, y + 1.05], t: n, c: 'ink', anchor: 'middle' }); out.push({ text: [x + 1.65, y + 0.35], t: ok ? '붙는다' : '안 붙는다', c: ok ? 'good' : 'faint', anchor: 'middle' }); }); return out; },
      info: k => `${OBJ[k][0]}: ${OBJ[k][1] ? '<b>붙는다</b> — 철·니켈·코발트가 들어 있다.' : '<b>안 붙는다</b>' + (k === 3 || k === 4 ? ' — 금속이지만 알루미늄·구리는 자석에 붙지 않는다.' : ' — 금속이 아니다.')}`,
      caption: '초록 테두리: 자석에 붙는 물체, 회색: 안 붙는 물체. "반짝이는 금속은 다 붙는다"는 틀린 생각.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '자른 조각 수', min: 1, max: 5, step: 1, def: 3, fmt: v => v + '조각' },
      items: n => { const out = [...bar(1.5, 14.2, 8, false)], L = 12.7, gap = 0.4, w = (L - gap * (n - 1)) / n; for (let k = 0; k < n; k++) out.push(...bar(1.5 + k * (w + gap), 1.5 + k * (w + gap) + w, 3.5, false)); out.push({ text: [7.85, 9.3], t: '처음 막대자석', c: 'ink', anchor: 'middle' }, { text: [7.85, 1.6], t: `${n}조각 → 극 ${2 * n}개`, c: 'bad', anchor: 'middle' }); return out; },
      info: n => `막대자석을 ${n}조각으로 자르면 조각마다 다시 N극(빨강)과 S극(파랑)이 생겨 극이 <b>${2 * n}개</b>. N극만 따로 떼어 낼 수는 없다.`,
      caption: '위: 처음 자석, 아래: 자른 조각들. 어떻게 잘라도 조각마다 N·S가 짝을 이룬다.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '마주 보는 극', min: 0, max: 2, step: 1, def: 1, fmt: v => ['N – N', 'N – S', 'S – S'][v] },
      items: k => { const pull = k === 1, out = [...bar(1, 6.5, 5, true), ...bar(9.2, 14.7, 5, k === 0)]; if (k === 2) { out.splice(0, 4, ...bar(1, 6.5, 5, false)); out.splice(4, 4, ...bar(9.2, 14.7, 5, true)); } const ax = pull ? [[6.9, 7.7], [8.8, 8.0]] : [[7.7, 6.9], [8.0, 8.8]]; out.push({ seg: [[ax[0][0], 7], [ax[0][1], 7]], c: pull ? 'good' : 'bad', w: 3 }, { seg: [[ax[1][0], 7], [ax[1][1], 7]], c: pull ? 'good' : 'bad', w: 3 }); out.push({ text: [7.85, 2.4], t: pull ? '끌어당긴다' : '밀어낸다', c: pull ? 'good' : 'bad', anchor: 'middle' }); return out; },
      info: k => k === 1 ? 'N극과 S극이 마주 보면 <b>끌어당긴다</b>. 나침반 바늘의 N극이 북쪽으로 끌려가는 것도 같은 규칙(지구 북쪽에 S극 같은 곳이 있다).' : `${k === 0 ? 'N극과 N극' : 'S극과 S극'}이 마주 보면 <b>밀어낸다</b> — 같은 극끼리.`,
      caption: '두 막대자석의 가운데 끝이 마주 본다. 화살표는 서로 미는지 당기는지.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['magnet']);
