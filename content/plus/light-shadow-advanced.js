// 보강 2: 빛과 그림자 — 유도 단계 슬라이더 그래프 (x 15.7 · y 10 실제 비율)
(function (U) {
  if (!U) return;
  const R = d => d * Math.PI / 180;
  const r1 = v => Math.round(v * 10) / 10;
  const arrow = (x, y0, y1, c) => [{ seg: [[x, y0], [x, y1]], c, w: 3 }, { seg: [[x, y1], [x - 0.25, y1 - Math.sign(y1 - y0) * 0.4]], c, w: 3 }, { seg: [[x, y1], [x + 0.25, y1 - Math.sign(y1 - y0) * 0.4]], c, w: 3 }];
  const G = {
    0: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '구멍과 스크린 거리', min: 1, max: 6, step: 0.5, def: 3, fmt: v => v + '칸' },
      items: s => { const px = 7, cy = 5, ox = 1.5, top = 8.5, bot = 2.5, sx = px + s, it = cy + (cy - top) * s / (px - ox), ib = cy + (cy - bot) * s / (px - ox); return [
        ...arrow(ox, bot, top, 'good'),
        { seg: [[px, 0.6], [px, cy - 0.12]], c: 'ink', w: 4 }, { seg: [[px, cy + 0.12], [px, 9.4]], c: 'ink', w: 4 },
        { seg: [[sx, 0.6], [sx, 9.4]], c: 'faint', w: 2 },
        { seg: [[ox, top], [sx, it]], c: 'warn', w: 1.4 }, { seg: [[ox, bot], [sx, ib]], c: 'brand', w: 1.4 },
        ...arrow(sx + 0.15, ib, it, 'bad')
      ]; },
      info: s => `나무 꼭대기에서 온 빛(주황)은 구멍을 지나 아래로, 밑동에서 온 빛(파랑)은 위로 간다 → 상이 <b>거꾸로</b>. 스크린을 멀리 두면 상이 커진다(지금 나무의 ${r1(s / 5.5)}배).`,
      caption: '왼쪽: 나무(초록 화살표), 가운데: 바늘구멍 뚫린 판, 오른쪽: 스크린과 거꾸로 선 상(빨강).'
    },
    1: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '손전등~인형 거리', min: 15, max: 55, step: 5, def: 20, fmt: v => v + ' cm' },
      items: d => { const sc = 0.22, lx = 1, cy = 5, ox = lx + d * sc, wx = lx + 60 * sc, h = 5 * sc, H = h * 60 / d; return [
        { pt: [lx, cy], c: 'warn', label: '손전등', pos: 's' },
        { seg: [[ox, cy - h / 2], [ox, cy + h / 2]], c: 'ink', w: 6 },
        { seg: [[wx, 0.5], [wx, 9.5]], c: 'faint', w: 2 },
        { seg: [[lx, cy], [wx, cy + H / 2]], c: 'warn', w: 1 }, { seg: [[lx, cy], [wx, cy - H / 2]], c: 'warn', w: 1 },
        { seg: [[wx - 0.1, cy - H / 2], [wx - 0.1, cy + H / 2]], c: 'rgba(30,41,59,0.75)', w: 8 },
        { text: [wx - 0.4, cy + H / 2 + 0.4], t: `그림자 ${r1(5 * 60 / d)} cm`, c: 'ink', anchor: 'end' }
      ]; },
      info: d => `5 cm 인형을 손전등에서 ${d} cm에 두면 60 cm 벽의 그림자 = 5 × 60 ÷ ${d} = <b>${r1(300 / d)} cm</b>. 광원에 가까울수록 커진다.`,
      caption: '왼쪽 점: 손전등, 가운데 막대: 인형, 오른쪽: 벽과 그림자. 빛줄기가 만드는 큰 삼각형과 작은 삼각형은 모양이 같다.'
    },
    2: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '해의 높이(각)', min: 25, max: 70, step: 5, def: 35, fmt: v => v + '°' },
      items: a => { const g = 1.2, tn = Math.tan(R(a)), sx = 1, tx = 6, sh = 1, th = 4.5, out = [{ seg: [[0.3, g], [15.4, g]], c: 'ink', w: 2 }]; out.push({ seg: [[sx, g], [sx, g + sh]], c: 'brand', w: 5 }, { seg: [[sx, g], [sx + sh / tn, g]], c: 'rgba(30,41,59,0.7)', w: 7 }, { seg: [[sx, g + sh], [sx + sh / tn, g]], c: 'warn', w: 1, dash: true }); out.push({ seg: [[tx, g], [tx, g + th]], c: 'good', w: 7 }, { seg: [[tx, g], [Math.min(15.4, tx + th / tn), g]], c: 'rgba(30,41,59,0.7)', w: 7 }, { seg: [[tx, g + th], [Math.min(15.4, tx + th / tn), g + th - tn * (Math.min(15.4, tx + th / tn) - tx)]], c: 'warn', w: 1, dash: true }); out.push({ text: [sx + 0.2, g + sh + 0.5], t: '1 m', c: 'brand', anchor: 'start' }, { text: [tx + 0.3, g + th + 0.4], t: '나무', c: 'good', anchor: 'start' }); return out; },
      info: a => { const tn = Math.tan(R(a)); return `해 높이 ${a}°: 1 m 막대 그림자 ${r1(1 / tn)} m, 나무 그림자 ${r1(4.5 / tn)} m. 나무 높이 = 1 × ${r1(4.5 / tn)} ÷ ${r1(1 / tn)} = <b>${r1(4.5)} m</b>(그림 속 나무). 시각이 바뀌어도 비는 같다.`; },
      caption: '햇빛(주황 점선)은 나란히 들어온다. 막대와 나무가 만드는 직각삼각형은 모양이 같다.'
    },
    3: {
      x: [0, 15.7], y: [0, 10], xt: [], yt: [], xl: '', yl: '',
      slider: { label: '들어오는 각', min: 10, max: 80, step: 5, def: 30, fmt: v => v + '°' },
      items: a => { const cx = 7.85, cy = 1.5, L = 7; return [
        { seg: [[2, cy], [13.7, cy]], c: 'brand', w: 5 },
        { seg: [[cx, cy], [cx, 9.4]], c: 'faint', w: 1.2, dash: true },
        { seg: [[cx - L * Math.sin(R(a)), cy + L * Math.cos(R(a))], [cx, cy]], c: 'warn', w: 2.4 },
        { seg: [[cx, cy], [cx + L * Math.sin(R(a)), cy + L * Math.cos(R(a))]], c: 'bad', w: 2.4 },
        { text: [cx - 1.1 * Math.sin(R(a / 2)) - 0.2, cy + 2.2 * Math.cos(R(a / 2))], t: `${a}°`, c: 'warn', anchor: 'end' },
        { text: [cx + 1.1 * Math.sin(R(a / 2)) + 0.2, cy + 2.2 * Math.cos(R(a / 2))], t: `${a}°`, c: 'bad', anchor: 'start' },
        { text: [13.6, 0.6], t: '거울', c: 'brand', anchor: 'end' }
      ]; },
      info: a => `들어오는 빛(주황)이 거울에 수직인 선(점선)과 ${a}° → 반사된 빛(빨강)도 <b>${a}°</b>. 입사각 = 반사각.`,
      caption: '아래 파란 선: 거울, 회색 점선: 거울에 수직인 선. 각은 이 수직선에서부터 잰다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['light-shadow']);
