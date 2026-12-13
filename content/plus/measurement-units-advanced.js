// 보강 2: 길이·들이·무게·시간 단위 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const G = {
    0: {
      x: [-0.2, 5.3], y: [-1.5, 2.2], xt: [0, 1, 2, 3, 4, 5], yt: [], xl: '', yl: '',
      slider: { label: '걸은 거리', min: 0, max: 5000, step: 50, def: 2350, fmt: v => v + ' m' },
      items: m => { const out = [{ seg: [[0, 0], [5, 0]], c: 'ink', w: 2 }]; for (let k = 0; k <= 50; k++) out.push({ seg: [[k / 10, -0.12], [k / 10, k % 10 ? 0.12 : 0.3]], c: k % 10 ? 'faint' : 'ink', w: k % 10 ? 1 : 2 }); out.push({ seg: [[0, 0.8], [m / 1000, 0.8]], c: 'bad', w: 8 }); out.push({ text: [m / 2000, 1.5], t: `${Math.floor(m / 1000)} km ${m % 1000} m`, c: 'bad', anchor: 'middle' }); out.push({ text: [5.25, -1.2], t: 'km', c: 'ink', anchor: 'end' }); return out; },
      info: m => `${m} m = ${Math.floor(m / 1000)} km ${m % 1000} m = <b>${m / 1000} km</b> = ${m * 100} cm. 큰 단위로 바꾸면 수가 작아지고(÷ 1000), 작은 단위로 바꾸면 커진다(× 100).`,
      caption: '0~5 km 수직선, 작은 눈금 = 100 m. 빨간 막대가 걸은 거리.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '컵 하나의 들이', min: 100, max: 500, step: 50, def: 250, fmt: v => v + ' mL' },
      items: c => { const n = Math.floor(1500 / c), r = 1500 - n * c, out = [{ seg: [[1.5, 1], [1.5, 1 + 1500 / 200]], c: 'rgba(219,234,254,1)', w: 40 }, { text: [1.5, 9.3], t: '우유 1.5 L', c: 'brand', anchor: 'middle' }]; for (let k = 0; k < n; k++) { const x = 4 + (k % 8) * 1.4, y = k < 8 ? 5.3 : 1.2; out.push({ seg: [[x, y], [x, y + c / 200]], c: 'rgba(99,102,241,0.55)', w: 18 }); } if (r) out.push({ text: [14, 0.6], t: `${r} mL 남음`, c: 'bad', anchor: 'end' }); return out; },
      info: c => { const n = Math.floor(1500 / c), r = 1500 - n * c; return `1.5 L = 1500 mL. ${c} mL 컵으로 1500 ÷ ${c} = <b>${n}컵</b>${r ? `, ${r} mL 남음` : ''}. L와 mL는 1000배 — kg와 g, km와 m와 같은 규칙.`; },
      caption: '왼쪽: 우유 1.5 L, 오른쪽: 컵들(높이 = 들이). 컵이 작을수록 많이 따를 수 있다.'
    },
    2: {
      x: [0, 4.3], y: [-1.2, 2.5], xt: [0, 1, 2, 3, 4], yt: [], xl: '', yl: '',
      slider: { label: '더하는 시간', min: 0, max: 120, step: 5, def: 30, fmt: v => v + '분' },
      items: m => { const a = 1 + 45 / 60, b = m / 60, out = [{ seg: [[0, 0], [4, 0]], c: 'ink', w: 2 }]; for (let k = 0; k <= 16; k++) out.push({ seg: [[k / 4, -0.12], [k / 4, k % 4 ? 0.12 : 0.3]], c: k % 4 ? 'faint' : 'ink', w: k % 4 ? 1 : 2 }); out.push({ seg: [[0, 0.7], [a, 0.7]], c: 'brand', w: 10 }, { seg: [[a, 1.3], [a + b, 1.3]], c: 'warn', w: 10 }); const t = 105 + m; out.push({ pt: [a + b, 0], c: 'bad', label: `${Math.floor(t / 60)}시간 ${t % 60}분`, pos: 'se' }); out.push({ text: [4.25, -0.95], t: '시간', c: 'ink', anchor: 'end' }); return out; },
      info: m => { const t = 105 + m; return `1시간 45분 + ${m}분: 분끼리 45 + ${m} = ${45 + m}분${45 + m >= 60 ? ` = ${Math.floor((45 + m) / 60)}시간 ${(45 + m) % 60}분 (60분이 넘어 시간으로 올림)` : ''} → <b>${Math.floor(t / 60)}시간 ${t % 60}분</b>`; },
      caption: '0~4시간 수직선, 작은 눈금 = 15분. 파랑 1시간 45분 뒤에 주황(더하는 시간)을 잇는다. 60분마다 큰 눈금.'
    },
    3: {
      x: [35, 85], y: [0, 3600], xt: [40, 50, 60, 70, 80], yt: [0, 1000, 2000, 3000], xl: '', yl: '',
      slider: { label: '걸음 폭', min: 40, max: 80, step: 5, def: 60, fmt: v => v + ' cm' },
      items: s => [
        { fn: x => 120000 / x, c: 'brand', w: 2.4 },
        { pt: [s, 120000 / s], c: 'bad', label: `${Math.round(120000 / s)}걸음`, pos: 'ne' }
      ],
      info: s => `1.2 km = 1200 m = 120000 cm로 단위를 맞춘 뒤 ÷ ${s} cm = <b>${Math.round(120000 / s)}걸음</b>${120000 % s ? '(어림)' : ''}.`,
      caption: '가로축: 걸음 폭(cm), 세로축: 1.2 km를 걷는 걸음 수. 단위를 cm로 맞춰야 나눌 수 있다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['measurement-units']);
