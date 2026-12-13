// 보강 2: 표와 그래프 — 빈 유도 단계에 슬라이더 그래프
(function (U) {
  if (!U) return;
  const F = ['사과', '배', '귤', '포도'];
  const G = {
    0: {
      x: [0, 5], y: [-3.5, 22], xt: [], yt: [0, 5, 10, 15, 20], xl: '', yl: '',
      slider: { label: '반 학생 수(합계)', min: 25, max: 38, step: 1, def: 30, fmt: v => v + '명' },
      items: T => { const v = [8, 5, T - 18, 5]; return [...v.map((h, i) => ({ seg: [[1 + i, 0], [1 + i, h]], c: i === 2 ? 'rgba(245,158,11,0.75)' : 'rgba(99,102,241,0.6)', w: 30 })), ...v.map((h, i) => ({ text: [1 + i, h + 0.6], t: `${h}명`, c: i === 2 ? 'warn' : 'ink', anchor: 'middle' })), ...F.map((n, i) => ({ text: [1 + i, -2], t: n, c: 'ink', anchor: 'middle' }))]; },
      info: T => `합계 ${T}명 − (사과 8 + 배 5 + 포도 5) = 귤 <b>${T - 18}명</b>. 합계 칸이 있으면 빠진 한 칸을 뺄셈으로 구할 수 있다.`,
      caption: '좋아하는 과일 조사. 합계를 바꾸면 귤(주황)이 몇 명이어야 하는지가 바뀐다.'
    },
    1: {
      x: [0, 5], y: [-3.5, 22], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '눈금 한 칸', min: 0, max: 3, step: 1, def: 2, fmt: v => [1, 2, 5, 10][v] + '명' },
      items: k => { const u = [1, 2, 5, 10][k], v = [35, 20, 15, 40], out = []; const top = 45 / u; for (let j = 1; j <= Math.ceil(top); j++) out.push({ seg: [[0.3, j * 20 / top], [4.7, j * 20 / top]], c: 'rgba(148,163,184,0.35)', w: 0.8 }); v.forEach((h, i) => { out.push({ seg: [[1 + i, 0], [1 + i, h * 20 / 45]], c: 'rgba(99,102,241,0.6)', w: 30 }); out.push({ text: [1 + i, h * 20 / 45 + 0.6], t: `${h / u}칸`, c: 'brand', anchor: 'middle' }); out.push({ text: [1 + i, -2], t: ['1반', '2반', '3반', '4반'][i], c: 'ink', anchor: 'middle' }); }); return out; },
      info: k => { const u = [1, 2, 5, 10][k]; return `눈금 한 칸이 ${u}명이면 1반 막대 ${35 / u}칸 × ${u} = <b>35명</b>. 칸 수만 세지 말고 한 칸의 값을 곱해야 한다.`; },
      caption: '같은 자료(35, 20, 15, 40명)를 눈금 한 칸의 값만 바꿔 그렸다. 막대 길이는 같고 칸 수가 달라진다.'
    },
    3: {
      x: [0, 4], y: [-12, 105], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '세로축 시작', min: 0, max: 97, step: 1, def: 0, fmt: v => v + '명' },
      items: s => { const sc = 100 / (101 - s), h = v => (v - s) * sc; const out = [{ seg: [[1.2, 0], [1.2, h(98)]], c: 'rgba(99,102,241,0.6)', w: 44 }, { seg: [[2.8, 0], [2.8, h(100)]], c: 'rgba(245,158,11,0.7)', w: 44 }, { text: [1.2, h(98) + 3], t: '98명', c: 'ink', anchor: 'middle' }, { text: [2.8, h(100) + 3], t: '100명', c: 'ink', anchor: 'middle' }, { text: [1.2, -8], t: '가게 A', c: 'ink', anchor: 'middle' }, { text: [2.8, -8], t: '가게 B', c: 'ink', anchor: 'middle' }, { text: [0.15, 1.5], t: `${s}`, c: 'bad', anchor: 'start' }]; return out; },
      info: s => `세로축을 ${s}부터 그리면 막대 길이 비 ${98 - s} : ${100 - s}${s ? ` — B가 A의 ${Math.round((100 - s) / (98 - s) * 10) / 10}배처럼 보인다` : ' — 실제처럼 거의 같다'}. 실제 차이는 2명(2%)뿐.`,
      caption: '같은 98명과 100명. 세로축 시작(왼쪽 아래 빨간 숫자)을 올리면 작은 차이가 크게 부풀려 보인다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['graphs-elem']);
