// 보강 2: 덧셈과 뺄셈 — 유도 단계 슬라이더 그래프 (수 모형: 10 막대와 1 낱개)
(function (U) {
  if (!U) return;
  const S = 0.62;   // 낱개 한 칸 높이
  const bar = (x, y, c, dash) => ({ seg: [[x, y], [x, y + 10 * S]], c, w: 9, dash });
  const one = (x, y, c) => ({ seg: [[x, y + 0.08], [x, y + S - 0.08]], c, w: 9 });
  const blocks = (n, x0, y0, cb, co) => { const out = [], t = Math.floor(n / 10), o = n % 10; for (let i = 0; i < t; i++) out.push(bar(x0 + i * 0.6, y0, cb)); for (let k = 0; k < o; k++) out.push(one(x0 + t * 0.6 + 0.25, y0 + k * S, co)); return out; };
  const BL = 'rgba(99,102,241,0.75)', OR = 'rgba(245,158,11,0.8)', RD = 'rgba(239,68,68,0.75)';
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '더하는 수', min: 11, max: 66, step: 1, def: 45, fmt: v => String(v) },
      items: b => { const ok = (3 + b % 10) < 10; return [
        ...blocks(23, 0.8, 1.5, BL, BL), ...blocks(b, 5.2, 1.5, OR, OR),
        { text: [2, 0.6], t: '23', c: 'brand', anchor: 'middle' }, { text: [7.5, 0.6], t: String(b), c: 'warn', anchor: 'middle' },
        { text: [12.6, 6], t: ok ? `십 ${2 + Math.floor(b / 10)}개` : `낱개 ${3 + b % 10}개!`, c: ok ? 'ink' : 'bad', anchor: 'middle' },
        { text: [12.6, 4.8], t: ok ? `낱개 ${3 + b % 10}개` : '10개 넘음', c: ok ? 'ink' : 'bad', anchor: 'middle' },
        { text: [12.6, 3.2], t: `= ${23 + b}`, c: 'bad', anchor: 'middle' }
      ]; },
      info: b => `23 + ${b}: 막대(10)끼리 2 + ${Math.floor(b / 10)} = ${2 + Math.floor(b / 10)}개, 낱개끼리 3 + ${b % 10} = ${3 + b % 10}개 → <b>${23 + b}</b>${3 + b % 10 >= 10 ? ' (낱개가 10개를 넘어 받아올림이 필요하다 — 다음 단계)' : ''}`,
      caption: '긴 막대 = 10, 작은 칸 = 1. 막대는 막대끼리, 낱개는 낱개끼리 센다.'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '7에 더하는 낱개', min: 1, max: 9, step: 1, def: 8, fmt: v => String(v) },
      items: b => { const s = 7 + b, out = []; for (let k = 0; k < 7; k++) out.push(one(1.5, 1.5 + k * S, BL)); for (let k = 0; k < b; k++) out.push(one(2.5, 1.5 + k * S, OR)); out.push({ text: [2, 0.6], t: `7 + ${b}`, c: 'ink', anchor: 'middle' }); out.push({ text: [5.6, 4.6], t: '→', c: 'ink', anchor: 'middle' }); if (s >= 10) { out.push(bar(8, 1.5, RD)); for (let k = 0; k < s - 10; k++) out.push(one(9, 1.5 + k * S, OR)); out.push({ text: [8.5, 0.6], t: `막대 1 + 낱개 ${s - 10}`, c: 'bad', anchor: 'middle' }); } else { for (let k = 0; k < s; k++) out.push(one(8.5, 1.5 + k * S, BL)); out.push({ text: [8.5, 0.6], t: `낱개 ${s}`, c: 'ink', anchor: 'middle' }); } out.push({ text: [13.2, 5], t: `47 + 3${b} = ${47 + 30 + b}`, c: 'bad', anchor: 'middle' }); return out; },
      info: b => { const s = 7 + b; return `일의 자리 7 + ${b} = ${s}${s >= 10 ? ` → 낱개 10개를 막대 1개(빨강)로 바꿔 십의 자리로 올린다. 십의 자리 4 + 3 + 1 = 8, 일의 자리 ${s - 10} → <b>${47 + 30 + b}</b>` : ` → 10이 안 되어 그대로 → <b>${47 + 30 + b}</b>`}`; },
      caption: '낱개가 10개 모이면 막대 1개로 바꾼다 — 이것이 받아올림. 한 자리에는 0~9만 들어간다.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '52에서 빼는 낱개', min: 1, max: 9, step: 1, def: 7, fmt: v => String(v) },
      items: b => { const out = []; const need = b > 2; for (let i = 0; i < (need ? 4 : 5); i++) out.push(bar(1 + i * 0.6, 1.5, BL)); if (need) out.push(bar(1 + 4 * 0.6, 1.5, 'faint', true)); const ones = need ? 12 : 2; for (let k = 0; k < ones; k++) { const col = Math.floor(k / 10), row = k % 10; out.push(one(5.2 + col * 0.6, 1.5 + row * S, k < b ? RD : (k >= 2 && need ? OR : BL))); } out.push({ text: [3, 0.6], t: need ? '막대 하나를 풀어서' : '그대로', c: 'ink', anchor: 'middle' }); out.push({ text: [12.4, 5], t: `52 − ${b} = ${52 - b}`, c: 'bad', anchor: 'middle' }); return out; },
      info: b => b > 2 ? `낱개 2개에서 ${b}개를 뺄 수 없다 → 막대 하나(점선)를 낱개 10개(주황)로 풀면 낱개 12개. 12 − ${b} = ${12 - b}, 막대는 4개 → <b>${52 - b}</b>. 전체 양(52)은 그대로다.` : `낱개 2개에서 ${b}개를 빼면 ${2 - b}개 → <b>${52 - b}</b>, 받아내림 필요 없음`,
      caption: '빨간 칸이 빼는 낱개. 모자라면 막대 하나를 낱개 10개로 바꿔 온다 — 받아내림.'
    },
    3: {
      x: [-3, 58], y: [-1, 3], xt: [0, 10, 20, 30, 40, 50], yt: [], xl: '', yl: '',
      slider: { label: '빼는 수', min: 1, max: 50, step: 1, def: 27, fmt: v => String(v) },
      items: b => { const c = 52 - b; return [
        { seg: [[52, 1.9], [c, 1.9]], c: 'bad', w: 3 },
        { seg: [[c, 1.9], [c + 1.6, 2.3]], c: 'bad', w: 3 }, { seg: [[c, 1.9], [c + 1.6, 1.5]], c: 'bad', w: 3 },
        { seg: [[c, 0.8], [52, 0.8]], c: 'good', w: 3 },
        { seg: [[52, 0.8], [50.4, 1.2]], c: 'good', w: 3 }, { seg: [[52, 0.8], [50.4, 0.4]], c: 'good', w: 3 },
        { text: [(52 + c) / 2, 2.4], t: `− ${b}`, c: 'bad', anchor: 'middle' },
        { text: [(52 + c) / 2, 0.15], t: `+ ${b}`, c: 'good', anchor: 'middle' },
        { pt: [52, 0], c: 'ink', label: '52', pos: 'ne' }, { pt: [c, 0], c: 'bad', label: String(c), pos: 'nw' }
      ]; },
      info: b => `52 − ${b} = <b>${52 - b}</b> (빨강, 왼쪽으로 ${b}칸). 거꾸로 ${52 - b} + ${b} = <b>52</b> (초록, 오른쪽으로 ${b}칸) — 같은 길을 되돌아온다.`,
      caption: '수직선에서 빼기는 왼쪽으로, 더하기는 오른쪽으로 가는 것. 뺄셈의 답에 뺀 수를 더하면 처음 수로 돌아온다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['add-sub']);
