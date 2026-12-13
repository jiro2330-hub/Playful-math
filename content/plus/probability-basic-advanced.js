// 보강 2: 확률 — 빈 유도 단계에 슬라이더 그래프
(function (U) {
  if (!U) return;
  const r3 = v => Math.round(v * 1000) / 1000;
  // 씨앗 고정 의사 난수로 주사위 두 개 2000번
  const SIM = (() => { let s = 20261213 >>> 0; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; const hit = [0]; let c = 0; for (let i = 1; i <= 2000; i++) { const a = 1 + Math.floor(rnd() * 6), b = 1 + Math.floor(rnd() * 6); if (a + b === 7) c++; hit.push(c); } return hit; })();
  const G = {
    0: {
      x: [0, 7.6], y: [0, 7.3], xt: [1, 2, 3, 4, 5, 6], yt: [1, 2, 3, 4, 5, 6], xl: '', yl: '',
      slider: { label: '눈의 합', min: 2, max: 12, step: 1, def: 7, fmt: v => String(v) },
      items: k => { const out = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) out.push({ pt: [a, b], c: a + b === k ? 'bad' : 'faint', label: '', pos: 'ne' }); out.push({ text: [7.5, 6.9], t: `${6 - Math.abs(k - 7)}칸`, c: 'bad', anchor: 'end' }); return out; },
      info: k => `36칸(가로: 첫째 눈, 세로: 둘째 눈)은 모두 똑같이 일어난다. 합이 ${k}인 칸 <b>${6 - Math.abs(k - 7)}개</b>(빨강) — 대각선 한 줄이라 7에서 가장 길다.`,
      caption: '가로: 첫째 주사위, 세로: 둘째 주사위. 합이 같은 칸은 오른쪽 위 ↘ 왼쪽 아래로 이어진 대각선에 놓인다.'
    },
    2: {
      x: [0, 2000], y: [0, 0.4], xt: [0, 500, 1000, 1500, 2000], yt: [0, 0.1, 0.2, 0.3, 0.4], xl: '', yl: '',
      slider: { label: '던진 횟수', min: 10, max: 2000, step: 10, def: 100, fmt: v => v + '번' },
      items: N => [
        { fn: t => (t < 10 ? NaN : SIM[Math.round(t)] / Math.round(t)), c: 'brand', w: 1.8 },
        { seg: [[0, 1 / 6], [2000, 1 / 6]], c: 'warn', w: 1.6, dash: true },
        { pt: [N, SIM[N] / N], c: 'bad', label: `${r3(SIM[N] / N)}`, pos: 'ne' },
        { text: [1990, 0.19], t: '1/6 ≈ 0.167', c: 'warn', anchor: 'end' }
      ],
      info: N => `${N}번 던져 합 7이 <b>${SIM[N]}번</b> → 비율 ${SIM[N]} ÷ ${N} = <b>${r3(SIM[N] / N)}</b>. 확률 6/36 = 0.167에 점점 가까워진다(씨앗 고정 모의실험).`,
      caption: '가로축: 던진 횟수, 세로축: 합 7이 나온 비율. 처음에는 크게 흔들리지만 많이 던질수록 1/6(주황 점선)에 붙는다.'
    },
    3: {
      x: [0, 21], y: [0, 1.25], xt: [1, 5, 10, 15, 20], yt: [0, 0.25, 0.5, 0.75, 1], xl: '', yl: '',
      slider: { label: '던지는 주사위 수 n', min: 1, max: 20, step: 1, def: 2, fmt: v => v + '개' },
      items: n => [
        { fn: t => (t < 1 ? NaN : 1 - Math.pow(5 / 6, t)), c: 'brand', w: 2.4 },
        { fn: t => (t < 1 || t / 6 > 1.24 ? NaN : t / 6), c: 'bad', w: 1.4, dash: true },
        { seg: [[0, 1], [21, 1]], c: 'faint', w: 1, dash: true },
        { pt: [n, 1 - Math.pow(5 / 6, n)], c: 'brand', label: `${r3(1 - Math.pow(5 / 6, n))}`, pos: 'se' }
      ],
      info: n => `주사위 ${n}개 중 적어도 하나 6: 1 − (5/6)<sup>${n}</sup> = 1 − ${r3(Math.pow(5 / 6, n))} = <b>${r3(1 - Math.pow(5 / 6, n))}</b>. 1/6을 ${n}번 더하면 ${r3(n / 6)}${n > 6 ? ' — 1보다 커서 말이 안 된다' : ' — 겹치는 경우를 두 번 세어 너무 크다'}.`,
      caption: '파랑: 여사건으로 구한 1 − (5/6)ⁿ, 빨간 점선: 1/6을 n번 더한 잘못된 값(n ≥ 7이면 1을 넘음).'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['probability-basic']);
