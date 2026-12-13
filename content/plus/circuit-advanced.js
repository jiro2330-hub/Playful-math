// 보강 2: 전기 회로 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const circ = (cx, cy, r, c, w) => { const o = []; for (let k = 0; k < 30; k++) { const a = 2 * Math.PI * k / 30, b = 2 * Math.PI * (k + 1) / 30; o.push({ seg: [[cx + r * Math.cos(a), cy + r * Math.sin(a)], [cx + r * Math.cos(b), cy + r * Math.sin(b)]], c, w }); } return o; };
  const bulb = (x, y, on, gone) => gone ? circ(x, y, 0.55, 'faint', 1.2) : [...(on ? [{ seg: [[x, y - 0.3], [x, y + 0.3]], c: 'rgba(250,204,21,0.9)', w: 22 }] : []), ...circ(x, y, 0.55, on ? 'warn' : 'ink', 2)];
  const cell = (x, y) => [{ seg: [[x, y - 0.7], [x, y + 0.7]], c: 'ink', w: 2.4 }, { seg: [[x + 0.35, y - 0.35], [x + 0.35, y + 0.35]], c: 'ink', w: 4 }];
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '스위치', min: 0, max: 1, step: 1, def: 1, fmt: v => (v ? '닫음' : '열음') },
      items: s => [
        { seg: [[3, 2], [3, 4.3]], c: 'ink', w: 2 }, { seg: [[3, 5.7], [3, 8]], c: 'ink', w: 2 }, ...cell(2.85, 5),
        { seg: [[3, 8], [7, 8]], c: s ? 'bad' : 'ink', w: 2 }, { seg: [[9, 8], [13, 8]], c: s ? 'bad' : 'ink', w: 2 },
        ...bulb(8, 8, s === 1, false),
        { seg: [[13, 8], [13, 2]], c: s ? 'bad' : 'ink', w: 2 },
        { seg: [[13, 2], [9.5, 2]], c: s ? 'bad' : 'ink', w: 2 }, { seg: [[7.5, 2], [3, 2]], c: s ? 'bad' : 'ink', w: 2 },
        { seg: [[7.5, 2], s ? [9.5, 2] : [9.2, 3.2]], c: 'ink', w: 2.6 },
        { text: [8.5, 0.9], t: '스위치', c: 'ink', anchor: 'middle' }, { text: [2.2, 6.4], t: '+', c: 'ink', anchor: 'end' }, { text: [2.2, 3.4], t: '−', c: 'ink', anchor: 'end' }
      ],
      info: s => s ? '스위치를 닫으면 (+)극 → 전구 → (−)극으로 길이 한 바퀴 이어져(빨강) <b>불이 켜진다</b>.' : '스위치를 열면 길이 끊겨 전기가 흐르지 못한다 — <b>불이 꺼진다</b>.',
      caption: '전지(왼쪽), 전구(위), 스위치(아래). 끊김 없이 한 바퀴 이어져야 전기가 흐른다.'
    },
    1: {
      x: [0, 5], y: [-0.9, 7], xt: [], yt: [0, 1.5, 3, 4.5, 6], xl: '', yl: '',
      slider: { label: '전지 수', min: 1, max: 4, step: 1, def: 2, fmt: v => v + '개' },
      items: n => [
        { seg: [[1.5, 0], [1.5, 1.5 * n]], c: 'rgba(239,68,68,0.65)', w: 40 }, { seg: [[3.5, 0], [3.5, 1.5]], c: 'rgba(99,102,241,0.65)', w: 40 },
        { text: [1.5, 1.5 * n + 0.3], t: `${1.5 * n} V`, c: 'bad', anchor: 'middle' }, { text: [3.5, 1.8], t: '1.5 V', c: 'brand', anchor: 'middle' },
        { text: [1.5, -0.55], t: '직렬(한 줄)', c: 'ink', anchor: 'middle' }, { text: [3.5, -0.55], t: '병렬(나란히)', c: 'ink', anchor: 'middle' }
      ],
      info: n => `1.5 V 전지 ${n}개: 직렬이면 1.5 × ${n} = <b>${1.5 * n} V</b>, 병렬이면 그대로 <b>1.5 V</b>(대신 ${n}배 오래간다).`,
      caption: '세로축: 전압(V). 직렬은 전압이 더해지고, 병렬은 전압이 그대로다.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '빼낸 전구', min: 0, max: 3, step: 1, def: 2, fmt: v => (v ? v + '번' : '없음') },
      items: g => { const out = [], ser = g === 0; out.push({ seg: [[1.2, 8], [14.5, 8]], c: 'ink', w: 1.6 }); [4, 7.85, 11.7].forEach((x, i) => { out.push({ seg: [[x - 0.6, 8], [x + 0.6, 8]], c: 'rgba(255,255,255,1)', w: 4 }); out.push(...bulb(x, 8, ser, g === i + 1)); out.push({ text: [x, 9.2], t: String(i + 1), c: 'ink', anchor: 'middle' }); }); out.push({ text: [1, 6.8], t: '직렬', c: 'ink', anchor: 'start' }); out.push({ seg: [[2, 1.2], [14, 1.2]], c: 'ink', w: 1.6 }, { seg: [[2, 4.6], [14, 4.6]], c: 'ink', w: 1.6 }); [4, 7.85, 11.7].forEach((x, i) => { out.push({ seg: [[x, 1.2], [x, 2.35]], c: 'ink', w: 1.6 }, { seg: [[x, 3.45], [x, 4.6]], c: 'ink', w: 1.6 }); out.push(...bulb(x, 2.9, g !== i + 1, g === i + 1)); }); out.push({ text: [1, 5.4], t: '병렬', c: 'ink', anchor: 'start' }); return out; },
      info: g => g === 0 ? '모두 꽂혀 있으면 둘 다 켜진다. 병렬 전구가 더 밝다(전구마다 전지의 힘을 다 받는다).' : `${g}번 전구를 빼면: 직렬은 길이 하나뿐이라 <b>모두 꺼진다</b>. 병렬은 갈래가 따로라 <b>나머지 2개는 켜져 있다</b>.`,
      caption: '위: 전구 3개를 한 줄로(직렬), 아래: 갈래마다 하나씩(병렬). 빼낸 전구는 흐린 동그라미.'
    },
    3: {
      x: [0, 1050], y: [0, 42], xt: [0, 250, 500, 750, 1000], yt: [0, 10, 20, 30, 40], xl: '', yl: '',
      slider: { label: '쓰는 전류', min: 100, max: 1000, step: 50, def: 250, fmt: v => v + ' mA' },
      items: I => [
        { fn: x => (x < 95 ? NaN : 2000 / x), c: 'brand', w: 2.4 },
        { fn: x => (x < 95 ? NaN : 4000 / x), c: 'warn', w: 1.8, dash: true },
        { pt: [I, 2000 / I], c: 'bad', label: `${Math.round(2000 / I * 10) / 10}시간`, pos: 'ne' }
      ],
      info: I => `2000 mAh ÷ ${I} mA = <b>${Math.round(2000 / I * 10) / 10}시간</b>. 같은 전지를 병렬로 하나 더 이으면 4000 mAh → ${Math.round(4000 / I * 10) / 10}시간(주황 점선).`,
      caption: '가로축: 기기가 쓰는 전류(mA), 세로축: 쓸 수 있는 시간. 전류를 많이 쓸수록 빨리 닳는다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['circuit']);
