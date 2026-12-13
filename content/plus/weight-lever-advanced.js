// 보강 2: 무게와 수평 잡기 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const L = (a, b, c, w, dash) => ({ seg: [a, b], c, w: w || 1.4, dash });
  // 시소: 받침점 위 C, 막대 방향 각도 th. d>0 오른쪽
  const CX = 7.85, CY = 3.4, UM = 1.15;
  const seesaw = (th, loads, maxd) => {
    const c = Math.cos(th), s = Math.sin(th);
    const p = (d, h) => [CX + d * UM * c - h * s, CY + d * UM * s + h * c];
    const o = [
      L([1, 1.6], [14.7, 1.6], 'faint', 1.2),
      L([CX - 0.7, 1.6], [CX + 0.7, 1.6], 'ink', 1.6), L([CX + 0.7, 1.6], [CX, CY - 0.08], 'ink', 1.6), L([CX, CY - 0.08], [CX - 0.7, 1.6], 'ink', 1.6),
      L(p(-maxd - 0.3, 0), p(maxd + 0.3, 0), 'brand', 5)
    ];
    for (let k = -maxd; k <= maxd; k++) if (k) o.push(L(p(k, -0.12), p(k, 0.12), 'ink', 1));
    loads.forEach(([d, h, lab, col]) => { o.push(L(p(d, 0.12), p(d, 0.12 + h), col, 15)); o.push({ text: p(d, h + 0.55), t: lab, c: 'ink', anchor: 'middle' }); });
    return o;
  };
  const tilt = diff => Math.max(-0.2, Math.min(0.2, -diff * 0.06));
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '매단 추(100 g)', min: 0, max: 5, step: 1, def: 2, fmt: v => v + '개' },
      items: n => {
        const top = 9.4, len = 2.6 + 0.7 * n, bot = top - len, o = [L([2.4, top], [5.6, top], 'ink', 3)];
        const k = 14; let prev = [4, top];
        for (let i = 1; i <= k; i++) { const y = top - len * i / k, x = i === k ? 4 : 4 + (i % 2 ? 0.45 : -0.45); o.push(L(prev, [x, y], 'brand', 1.6)); prev = [x, y]; }
        for (let i = 0; i < n; i++) o.push(L([4, bot - 0.05 - i * 0.5], [4, bot - 0.45 - i * 0.5], 'rgba(100,116,139,0.85)', 22));
        o.push(L([6.4, top - 2.6], [6.4, top - 2.6 - 3.6], 'ink', 1));
        for (let j = 0; j <= 5; j++) { const y = top - 2.6 - 0.7 * j; o.push(L([6.2, y], [6.6, y], 'ink', 1)); o.push({ text: [6.85, y - 0.15], t: `${2 * j}`, c: 'faint', anchor: 'start' }); }
        o.push(L([3.3, top - 2.6], [6.4, top - 2.6], 'faint', 1, true));
        if (n) o.push(L([4.5, bot], [6.4, bot], 'bad', 1.2, true));
        o.push({ text: [9.3, 7.4], t: `추 ${n}개 = ${100 * n} g`, c: 'ink', anchor: 'start' });
        o.push({ text: [9.3, 6.2], t: `늘어난 길이 ${2 * n} cm`, c: 'bad', anchor: 'start' });
        return o;
      },
      info: n => `100 g 추 하나에 2 cm씩 늘어나는 용수철. 추 ${n}개(${100 * n} g)면 <b>${2 * n} cm</b> 늘어난다. 거꾸로 ${2 * n} cm 늘어났으면 무게는 ${100 * n} g — 이것이 용수철저울.`,
      caption: '오른쪽 눈금(cm)은 원래 길이(회색 점선)에서 얼마나 늘었는지. 추가 늘면 늘어난 길이도 똑같이 늘어난다.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '오른쪽 추의 거리', min: 1, max: 4, step: 1, def: 3, fmt: v => v + '칸' },
      items: d => seesaw(tilt(d - 2), [[-2, 0.8, '1개', 'rgba(100,116,139,0.85)'], [d, 0.8, '1개', 'rgba(239,68,68,0.75)']], 4),
      info: d => `왼쪽은 받침점에서 2칸, 오른쪽은 ${d}칸. 무게가 같으니 ${d === 2 ? '<b>거리도 같아 수평</b>' : d > 2 ? '<b>더 먼 오른쪽으로 기운다</b>' : '<b>더 먼 왼쪽으로 기운다</b>'}.`,
      caption: '받침점(삼각형)에서 같은 거리에 같은 무게를 놓아야 수평. 추를 옮겨 보자.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '아이의 거리', min: 1, max: 3, step: 0.25, def: 1.5, fmt: v => v + ' m' },
      items: d => seesaw(tilt((20 * d - 40) / 20), [[-1, 1.4, '아빠 40 kg', 'rgba(100,116,139,0.85)'], [d, 0.8, '아이 20 kg', 'rgba(239,68,68,0.75)']], 3),
      info: d => { const r = 20 * d; return `왼쪽 40 × 1 = 40, 오른쪽 20 × ${d} = ${r}. ${r === 40 ? '<b>같아서 수평!</b> 아이는 2 m에 앉으면 된다.' : r < 40 ? '오른쪽이 작아서 <b>아빠 쪽으로 기운다</b>.' : '오른쪽이 커서 <b>아이 쪽으로 기운다</b>.'}`; },
      caption: '눈금 한 칸이 1 m. "무게 × 받침점까지의 거리"가 양쪽에서 같아지는 곳을 찾자.'
    },
    3: {
      x: [0, 3.2], y: [0, 65], xt: [0, 0.5, 1, 1.5, 2, 2.5, 3], yt: [0, 15, 30, 45, 60], xl: '', yl: '',
      slider: { label: '받침점~힘점 거리', min: 0.5, max: 3, step: 0.25, def: 1.5, fmt: v => v + ' m' },
      items: d => [
        { fn: x => x < 0.45 ? NaN : 30 / x, c: 'brand', w: 2.4 },
        { pt: [d, 30 / d], c: 'bad', label: `${+(30 / d).toFixed(1)} kg`, pos: 'ne' }
      ],
      info: d => `돌 60 kg이 받침점에서 0.5 m: 60 × 0.5 = 30. 힘점이 ${d} m면 필요한 힘 × ${d} = 30 → <b>${+(30 / d).toFixed(1)} kg</b>만큼의 힘. 거리가 2배면 힘은 절반.`,
      caption: '가로축: 받침점에서 힘점까지 거리(m), 세로축: 필요한 힘(kg의 무게만큼). 멀리서 누를수록 적은 힘.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['weight-lever']);
