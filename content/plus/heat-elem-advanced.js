// 보강 2: 온도와 열 — 빈 유도 단계에 슬라이더 그래프
(function (U) {
  if (!U) return;
  const R = d => d * Math.PI / 180;
  const box = (x, y, w, h, c, lw) => [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]].map(([a, b, cc, d]) => ({ seg: [[a, b], [cc, d]], c, w: lw }));
  const G = {
    0: {
      x: [0, 15.7], y: [-14, 24], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '아침 기온', min: -10, max: 15, step: 1, def: -3, fmt: v => v + ' °C' },
      items: t => { const out = [{ seg: [[7.85, -12], [7.85, 22]], c: 'rgba(148,163,184,0.5)', w: 18 }]; for (let v = -10; v <= 20; v += 5) out.push({ seg: [[7.2, v], [8.5, v]], c: 'ink', w: 1.4 }, { text: [6.9, v - 0.6], t: `${v}`, c: v === 0 ? 'brand' : 'ink', anchor: 'end' }); out.push({ seg: [[7.85, -12], [7.85, 17]], c: 'rgba(239,68,68,0.55)', w: 8 }); out.push({ pt: [9.6, t], c: 'brand', label: `아침 ${t}`, pos: 'e' }, { pt: [9.6, 17], c: 'bad', label: '낮 17', pos: 'e' }, { seg: [[11.2, t], [11.2, 17]], c: 'warn', w: 3 }, { text: [11.6, (t + 17) / 2 - 0.6], t: `${17 - t}도 차이`, c: 'warn', anchor: 'start' }); return out; },
      info: t => `아침 ${t} °C → 낮 17 °C: 기온 차 17 − (${t}) = <b>${17 - t} °C</b>${t < 0 ? ` (0 °C까지 ${-t}도 + 그 위로 17도)` : ''}.`,
      caption: '온도계 눈금. 0 °C(파랑 숫자)보다 낮으면 영하. 두 온도 사이의 칸 수가 온도 차.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '열이 옮겨 가는 길', min: 0, max: 2, step: 1, def: 1, fmt: v => ['전도', '대류', '복사'][v] },
      items: k => { const out = []; [0, 1, 2].forEach(i => out.push(...box(0.6 + i * 5.1, 2.2, 4.5, 6.2, i === k ? 'bad' : 'faint', i === k ? 2.6 : 1.2))); out.push({ seg: [[1.3, 3.4], [4.4, 3.4]], c: 'ink', w: 2 }, { seg: [[1.3, 3.4], [1.6, 5.2]], c: 'ink', w: 2 }, { seg: [[4.4, 3.4], [4.1, 5.2]], c: 'ink', w: 2 }, { seg: [[2.4, 4.2], [4.6, 7.6]], c: 'rgba(239,68,68,0.6)', w: 5 }, { seg: [[3.5, 5.9], [4.6, 7.6]], c: 'rgba(245,158,11,0.7)', w: 5 }); out.push({ seg: [[6.3, 3.3], [9.5, 3.3]], c: 'ink', w: 2 }, { seg: [[6.3, 3.3], [6.3, 7.3]], c: 'ink', w: 2 }, { seg: [[9.5, 3.3], [9.5, 7.3]], c: 'ink', w: 2 }); [[7.1, 4, 7.1, 6.6], [7.1, 6.6, 8.7, 6.6], [8.7, 6.6, 8.7, 4], [8.7, 4, 7.1, 4]].forEach(([a, b, c, d], j) => out.push({ seg: [[a, b], [c, d]], c: j === 0 ? 'bad' : 'warn', w: 2.2 })); out.push({ seg: [[7.4, 2.6], [8.4, 2.6]], c: 'bad', w: 6 }); out.push({ seg: [[11.6, 3], [12.2, 4.6]], c: 'warn', w: 6 }, { seg: [[12.8, 3], [12.2, 4.6]], c: 'bad', w: 6 }); for (let j = 0; j < 3; j++) { let d = `M`; const y = 4.6 + j * 0.9; out.push({ fn: null }); } [5.4, 6.3, 7.2].forEach(y => { for (let s = 0; s < 4; s++) out.push({ seg: [[12.6 + s * 0.6, y + (s % 2 ? 0.15 : -0.15)], [12.9 + s * 0.6, y + (s % 2 ? -0.15 : 0.15)]], c: 'bad', w: 1.6 }); }); out.push({ text: [2.85, 1.3], t: '전도', c: k === 0 ? 'bad' : 'ink', anchor: 'middle' }, { text: [7.95, 1.3], t: '대류', c: k === 1 ? 'bad' : 'ink', anchor: 'middle' }, { text: [13.05, 1.3], t: '복사', c: k === 2 ? 'bad' : 'ink', anchor: 'middle' }); return out.filter(o => !('fn' in o) || o.fn); },
      info: k => ['<b>전도</b>: 뜨거운 국에 담근 숟가락 손잡이가 뜨거워진다 — 고체를 따라 열이 전해진다.', '<b>대류</b>: 아래에서 데워진 물·공기가 위로 올라가고 찬 것이 내려와 빙글빙글 돈다. 그래서 난로는 아래에 둔다.', '<b>복사</b>: 모닥불 앞에서 얼굴이 뜨겁다 — 열이 빛처럼 곧바로 건너온다.'][k],
      caption: '왼쪽: 국그릇과 숟가락, 가운데: 아래에서 데우는 냄비(물이 돈다), 오른쪽: 모닥불과 건너가는 열.'
    },
    3: {
      x: [0, 310], y: [15, 85], xt: [0, 50, 100, 150, 200, 250, 300], yt: [20, 40, 60, 80], xl: '', yl: '',
      slider: { label: '80 °C 물의 양', min: 0, max: 300, step: 25, def: 100, fmt: v => v + ' g' },
      items: m => [
        { fn: x => (x * 80 + 100 * 20) / (x + 100), c: 'brand', w: 2.4 },
        { seg: [[0, 80], [310, 80]], c: 'bad', w: 1, dash: true }, { seg: [[0, 20], [310, 20]], c: 'brand', w: 1, dash: true },
        { pt: [m, (m * 80 + 2000) / (m + 100)], c: 'bad', label: `${Math.round((m * 80 + 2000) / (m + 100) * 10) / 10} °C`, pos: 'se' }
      ],
      info: m => `80 °C 물 ${m} g + 20 °C 물 100 g: (${m} × 80 + 100 × 20) ÷ ${m + 100} = <b>${Math.round((m * 80 + 2000) / (m + 100) * 10) / 10} °C</b>. ${m === 100 ? '양이 같으면 평균 50 °C.' : '양이 많은 쪽 온도에 더 가깝다.'}`,
      caption: '가로축: 섞는 뜨거운 물의 양(g), 세로축: 섞은 뒤 온도(°C). 찬물(20 °C) 100 g은 그대로.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['heat-elem']);
