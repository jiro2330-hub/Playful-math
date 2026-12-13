// 보강 2: 전자석 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const R = d => d * Math.PI / 180;
  const circ = (cx, cy, r, c, w) => { const o = []; for (let k = 0; k < 40; k++) { const a = 2 * Math.PI * k / 40, b = 2 * Math.PI * (k + 1) / 40; o.push({ seg: [[cx + r * Math.cos(a), cy + r * Math.sin(a)], [cx + r * Math.cos(b), cy + r * Math.sin(b)]], c, w }); } return o; };
  const needle = (cx, cy, r, deg) => { const a = R(90 - deg); return [{ seg: [[cx, cy], [cx + r * Math.cos(a), cy + r * Math.sin(a)]], c: 'bad', w: 5 }, { seg: [[cx, cy], [cx - r * Math.cos(a), cy - r * Math.sin(a)]], c: 'faint', w: 5 }]; };
  const nail = (x0, x1, y, turns, on) => { const out = [{ seg: [[x0, y], [x1, y]], c: 'rgba(148,163,184,0.9)', w: 16 }, { seg: [[x0 - 0.35, y - 0.45], [x0 - 0.35, y + 0.45]], c: 'ink', w: 3 }]; for (let k = 0; k < turns; k++) { const x = x0 + 0.4 + (x1 - x0 - 0.8) * k / Math.max(1, turns - 1); out.push({ seg: [[x - 0.12, y - 0.55], [x + 0.12, y + 0.55]], c: on ? 'warn' : 'rgba(180,120,40,0.6)', w: 2 }); } return out; };
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '전류', min: -2, max: 2, step: 0.5, def: 1.5, fmt: v => (v === 0 ? '끔' : (v > 0 ? '→ ' : '← ') + Math.abs(v) + ' A') },
      items: I => { const deg = 70 * Math.tanh(I); return [
        { seg: [[1, 8.6], [14.7, 8.6]], c: I ? 'bad' : 'ink', w: 2.6 },
        ...(I ? [{ seg: [[I > 0 ? 12 : 3.7, 9.2], [I > 0 ? 13 : 2.7, 9.2]], c: 'bad', w: 2 }, { seg: [[I > 0 ? 13 : 2.7, 9.2], [I > 0 ? 12.6 : 3.1, 9.5]], c: 'bad', w: 2 }] : []),
        ...circ(7.85, 4, 2.4, 'ink', 2), ...needle(7.85, 4, 2.1, deg),
        { text: [7.85, 6.75], t: '북', c: 'ink', anchor: 'middle' },
        { text: [7.85, 0.8], t: I ? `바늘이 ${Math.round(Math.abs(deg))}° ${deg > 0 ? '오른쪽' : '왼쪽'}으로` : '바늘은 북쪽', c: I ? 'bad' : 'ink', anchor: 'middle' }
      ]; },
      info: I => I ? `전선에 ${Math.abs(I)} A가 ${I > 0 ? '오른쪽' : '왼쪽'}으로 흐르자 나침반 바늘(빨강 = N극)이 돌아갔다. 전류 방향을 바꾸면 바늘도 반대로 돈다.` : '전류가 없으면 바늘은 지구 자기장을 따라 북쪽을 가리킨다.',
      caption: '위: 전선(전류가 흐르면 빨강), 아래: 전선 바로 밑의 나침반. 전류가 셀수록 많이 돌아간다(그림은 어림).'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '스위치', min: 0, max: 1, step: 1, def: 1, fmt: v => (v ? '켬' : '끔') },
      items: on => { const out = [...nail(3, 11, 6.5, 14, on)]; for (let k = 0; k < 8; k++) { const x = 11.4 + (k % 2) * 0.5, y = on ? 6.5 - 0.55 * k : 1.2 + (k % 3) * 0.25; out.push({ seg: [[x, y], [x + 0.35, y - 0.35]], c: 'brand', w: 3 }); } out.push({ seg: [[1, 1], [14.5, 1]], c: 'ink', w: 1.4 }); out.push({ text: [7, 8.2], t: on ? '전류가 흐른다 → 쇠못이 자석' : '전류 끊김 → 자석 성질이 사라짐', c: on ? 'bad' : 'ink', anchor: 'middle' }); return out; },
      info: on => on ? '쇠못에 감은 코일에 전류가 흐르자 쇠못 끝에 클립 8개가 줄줄이 붙었다.' : '스위치를 끄자 클립이 모두 바닥으로 떨어졌다 — 전자석은 켜고 끌 수 있다.',
      caption: '회색: 쇠못, 주황 빗금: 감은 에나멜선, 파랑: 클립. 아래 선은 바닥.'
    },
    2: {
      x: [0, 420], y: [0, 52], xt: [0, 100, 200, 300, 400], yt: [0, 10, 20, 30, 40, 50], xl: '', yl: '',
      slider: { label: '감은 횟수', min: 50, max: 400, step: 50, def: 200, fmt: v => v + '번' },
      items: N => { const c = k => (k <= 4 ? 8 * k : 32 + 3 * (k - 4)); return [
        { fn: x => c(x / 100), c: 'brand', w: 2.4 },
        { fn: x => c(x / 50), c: 'warn', w: 2.2, dash: true },
        { pt: [N, c(N / 100)], c: 'brand', label: `${Math.round(c(N / 100))}개`, pos: 'se' },
        { pt: [N, c(N / 50)], c: 'warn', label: `${Math.round(c(N / 50))}개`, pos: 'nw' }
      ]; },
      info: N => { const c = k => (k <= 4 ? 8 * k : 32 + 3 * (k - 4)); return `${N}번 감기: 전지 1개 → 약 <b>${Math.round(c(N / 100))}개</b>, 전지 2개 직렬 → 약 <b>${Math.round(c(N / 50))}개</b>. 감은 횟수와 전류에 대략 비례하다가, 아주 세지면 덜 늘어난다(쇠못이 꽉 참).`; },
      caption: '가로축: 감은 횟수, 세로축: 붙는 클립 수(예시 실험의 어림). 파랑: 전지 1개, 주황 점선: 전지 2개.'
    },
    3: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '전지 방향', min: 0, max: 1, step: 1, def: 0, fmt: v => (v ? '뒤집음' : '처음대로') },
      items: f => [
        ...nail(2.5, 10, 5, 12, true),
        { text: [1.6, 5.9], t: f ? 'S' : 'N', c: f ? 'brand' : 'bad', anchor: 'middle' },
        { text: [10.9, 5.9], t: f ? 'N' : 'S', c: f ? 'bad' : 'brand', anchor: 'middle' },
        ...circ(13.3, 5, 1.4, 'ink', 1.8),
        { seg: [[13.3, 5], [f ? 14.5 : 12.1, 5]], c: 'bad', w: 5 }, { seg: [[13.3, 5], [f ? 12.1 : 14.5, 5]], c: 'faint', w: 5 },
        { text: [6.25, 7.8], t: `전류 ${f ? '←' : '→'}`, c: 'warn', anchor: 'middle' }
      ],
      info: f => f ? '전지를 뒤집자 오른쪽 끝이 <b>N극</b>이 되어 나침반의 S극(회색)이 끌려왔다.' : '오른쪽 끝이 <b>S극</b>이라 나침반의 N극(빨강)이 끌려온다.',
      caption: '전자석(왼쪽)과 나침반(오른쪽). 전류 방향만 바꾸면 전자석의 N극·S극이 바뀐다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['electromagnet']);
