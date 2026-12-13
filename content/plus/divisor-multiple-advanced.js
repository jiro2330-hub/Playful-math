// 보강 2: 약수와 배수 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const PX = 308 / 15.7;
  const g = (a, b) => (b ? g(b, a % b) : a);
  const G = {
    0: {
      x: [0, 37], y: [0, 1.6], xt: [1, 6, 12, 18, 24, 30, 36], yt: [], xl: '', yl: '',
      slider: { label: '수', min: 2, max: 36, step: 1, def: 12, fmt: v => String(v) },
      items: n => { const out = []; for (let d = 1; d <= 36; d++) { if (d > n) continue; const ok = n % d === 0; out.push({ seg: [[d, 0], [d, ok ? 1 : 0.18]], c: ok ? (d * d === n ? 'bad' : d * d < n ? 'brand' : 'warn') : 'faint', w: 5 }); } return out; },
      info: n => { const ds = []; for (let d = 1; d <= n; d++) if (n % d === 0) ds.push(d); const pairs = ds.filter(d => d * d <= n).map(d => `${d} × ${n / d}`); return `${n}의 약수: <b>${ds.join(', ')}</b> (${ds.length}개). 짝: ${pairs.join(', ')}.`; },
      caption: '긴 막대 = 나누어떨어지는 수(약수). 파랑은 짝의 작은 쪽, 주황은 큰 쪽, 빨강은 자기 자신과 짝(제곱수).'
    },
    1: {
      x: [0, 62], y: [0, 2], xt: [0, 10, 20, 30, 40, 50, 60], yt: [], xl: '', yl: '',
      slider: { label: '몇의 배수', min: 2, max: 12, step: 1, def: 4, fmt: v => v + '의 배수' },
      items: k => { const out = [{ seg: [[0, 0.6], [61, 0.6]], c: 'ink', w: 1.6 }]; for (let m = k; m <= 60; m += k) out.push({ pt: [m, 0.6], c: 'brand', label: m <= 3 * k ? String(m) : '', pos: 'ne' }); return out; },
      info: k => { const ms = []; for (let m = k; m <= 60; m += k) ms.push(m); return `${k} × 1, ${k} × 2, …: <b>${ms.join(', ')}</b>, … 끝없이 이어진다. 그 배수들은 모두 ${k}를 약수로 가진다.`; },
      caption: '0~60 수직선 위에 배수를 찍었다. 간격이 늘 같다(= 그 수).'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '정사각형 타일 한 변', min: 1, max: 7, step: 1, def: 6, fmt: v => v + ' cm' },
      items: s => { const sc = 0.42, x0 = 4, y0 = 1.2, W = 18 * sc, H = 12 * sc, out = []; const fitX = 18 % s === 0, fitY = 12 % s === 0, ok = fitX && fitY; for (let i = 0; i * s < 18; i++) for (let j = 0; j * s < 12; j++) { const w = Math.min(s, 18 - i * s) * sc, h = Math.min(s, 12 - j * s) * sc; const full = w === s * sc && h === s * sc; out.push({ seg: [[x0 + i * s * sc + w / 2, y0 + j * s * sc + 0.05], [x0 + i * s * sc + w / 2, y0 + j * s * sc + h - 0.05]], c: full ? 'rgba(99,102,241,0.45)' : 'rgba(239,68,68,0.5)', w: Math.max(1, w * PX - 2) }); } [[x0, y0, x0 + W, y0], [x0 + W, y0, x0 + W, y0 + H], [x0 + W, y0 + H, x0, y0 + H], [x0, y0 + H, x0, y0]].forEach(([a, b, c, d]) => out.push({ seg: [[a, b], [c, d]], c: 'ink', w: 2 })); out.push({ text: [x0 + W / 2, y0 + H + 0.6], t: '가로 18 cm', c: 'ink', anchor: 'middle' }, { text: [x0 - 0.3, y0 + H / 2], t: '세로 12', c: 'ink', anchor: 'end' }, { text: [x0 + W / 2, 9.4], t: ok ? '빈틈없이 꼭 맞음' : '빨간 곳이 삐져나감', c: ok ? 'good' : 'bad', anchor: 'middle' }); return out; },
      info: s => { const ok = 18 % s === 0 && 12 % s === 0; return `한 변 ${s} cm 타일: 18 ÷ ${s} ${18 % s ? '나누어떨어지지 않음' : `= ${18 / s}`}, 12 ÷ ${s} ${12 % s ? '나누어떨어지지 않음' : `= ${12 / s}`} → ${ok ? `<b>꼭 맞는다</b>(${18 / s * 12 / s}장)` : '안 맞는다'}. 꼭 맞는 크기는 12와 18의 공약수 1, 2, 3, 6 — 가장 큰 것이 최대공약수 <b>6</b>.`; },
      caption: '18 × 12 바닥에 정사각형 타일 깔기. 두 길이를 모두 나누어떨어지게 하는 크기(공약수)만 빈틈없이 맞는다.'
    },
    3: {
      x: [0, 100], y: [0, 3], xt: [0, 20, 40, 60, 80, 100], yt: [], xl: '', yl: '',
      slider: { label: '두 번째 버스 간격', min: 5, max: 15, step: 1, def: 12, fmt: v => v + '분' },
      items: b => { const L = 8 * b / g(8, b), out = [{ seg: [[0, 2], [100, 2]], c: 'brand', w: 1.2 }, { seg: [[0, 1], [100, 1]], c: 'warn', w: 1.2 }]; for (let t = 0; t <= 100; t += 8) out.push({ pt: [t, 2], c: t % b === 0 ? 'bad' : 'brand', label: '', pos: 'ne' }); for (let t = 0; t <= 100; t += b) out.push({ pt: [t, 1], c: t % 8 === 0 ? 'bad' : 'warn', label: '', pos: 'ne' }); for (let t = L; t <= 100; t += L) out.push({ seg: [[t, 0.6], [t, 2.4]], c: 'bad', w: 1.4, dash: true }); out.push({ text: [1, 2.5], t: '8분 간격', c: 'brand', anchor: 'start' }, { text: [1, 0.35], t: `${b}분 간격`, c: 'warn', anchor: 'start' }); return out; },
      info: b => { const L = 8 * b / g(8, b); return `8분과 ${b}분 간격 버스: 함께 출발하는 때(빨간 점선) = 8과 ${b}의 공배수 ${L}, ${2 * L}, … → 최소공배수 <b>${L}분 뒤</b>.`; },
      caption: '가로축: 첫 출발 뒤 지난 시간(분). 위 줄 8분 간격, 아래 줄 다른 간격. 두 줄에 함께 찍힌 빨간 점이 동시 출발.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['divisor-multiple']);
