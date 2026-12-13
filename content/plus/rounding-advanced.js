// 보강 2: 어림하기 — 유도 단계 슬라이더 그래프
(function (U) {
  if (!U) return;
  const G = {
    0: {
      x: [296, 404], y: [-1.5, 2.5], xt: [300, 310, 320, 330, 340, 350, 360, 370, 380, 390, 400], yt: [], xl: '', yl: '',
      slider: { label: '수', min: 301, max: 399, step: 1, def: 342, fmt: v => String(v) },
      items: n => { const dn = Math.floor(n / 10) * 10, up = n % 10 ? dn + 10 : n; return [
        { seg: [[300, 0], [400, 0]], c: 'ink', w: 2 },
        { pt: [n, 0], c: 'ink', label: String(n), pos: 's' },
        { seg: [[n, 0.6], [up, 0.6]], c: 'bad', w: 4 }, { pt: [up, 0.6], c: 'bad', label: `올림 ${up}`, pos: 'ne' },
        { seg: [[n, 1.5], [dn, 1.5]], c: 'brand', w: 4 }, { pt: [dn, 1.5], c: 'brand', label: `버림 ${dn}`, pos: 'nw' }
      ]; },
      info: n => { const dn = Math.floor(n / 10) * 10, up = n % 10 ? dn + 10 : n; return `${n}을 십의 자리까지: 올림 <b>${up}</b>(원래 이상), 버림 <b>${dn}</b>(원래 이하). 모자라면 안 될 때는 올림, 넘치면 안 될 때는 버림.`; },
      caption: '300~400 수직선, 눈금 = 10. 올림은 오른쪽 10의 배수로, 버림은 왼쪽 10의 배수로 간다.'
    },
    1: {
      x: [3.395, 3.505], y: [-1.5, 2.5], xt: [3.4, 3.42, 3.44, 3.46, 3.48, 3.5], yt: [], xl: '', yl: '',
      slider: { label: '수', min: 3.4, max: 3.5, step: 0.01, def: 3.46, fmt: v => v.toFixed(2) },
      items: x => { const r = x >= 3.45 - 1e-9 ? 3.5 : 3.4; return [
        { seg: [[3.4, 0], [3.5, 0]], c: 'ink', w: 2 }, { seg: [[3.45, -0.4], [3.45, 0.4]], c: 'warn', w: 2, dash: true },
        { text: [3.45, -1.1], t: '가운데 3.45', c: 'warn', anchor: 'middle' },
        { seg: [[x, 1], [3.4, 1]], c: r === 3.4 ? 'bad' : 'faint', w: 3 }, { seg: [[x, 1.8], [3.5, 1.8]], c: r === 3.5 ? 'bad' : 'faint', w: 3 },
        { pt: [x, 0], c: 'ink', label: x.toFixed(2), pos: 's' }
      ]; },
      info: x => `${x.toFixed(2)}: 3.4까지 ${(x - 3.4).toFixed(2)}, 3.5까지 ${(3.5 - x).toFixed(2)} → 반올림 <b>${x >= 3.45 - 1e-9 ? '3.5' : '3.4'}</b>. 바로 아래 자리 숫자 ${Math.round(x * 100) % 10}이 ${Math.round(x * 100) % 10 >= 5 ? '5 이상이라 올림' : '4 이하라 버림'}. 더 가까운 쪽(빨강)으로 간다.`,
      caption: '3.4~3.5 사이를 확대한 수직선. 가운데(3.45)를 넘으면 3.5가 더 가깝다.'
    },
    2: {
      x: [0, 21], y: [0, 1400], xt: [0, 5, 10, 15, 20], yt: [0, 250, 500, 750, 1000, 1250], xl: '', yl: '',
      slider: { label: '탄 사람 수', min: 1, max: 20, step: 1, def: 16, fmt: v => v + '명' },
      items: n => { const out = [{ seg: [[0, 1000], [21, 1000]], c: 'bad', w: 1.6, dash: true }]; for (let k = 1; k <= 20; k++) out.push({ seg: [[k, 0], [k, 65 * k]], c: k > 15 ? 'rgba(239,68,68,0.55)' : 'rgba(99,102,241,0.5)', w: 9 }); out.push({ pt: [n, 65 * n], c: n > 15 ? 'bad' : 'good', label: `${65 * n} kg`, pos: 'nw' }); out.push({ text: [0.5, 1060], t: '한도 1000 kg', c: 'bad', anchor: 'start' }); return out; },
      info: n => `${n}명 × 65 kg = ${65 * n} kg ${65 * n > 1000 ? '— 한도를 넘는다!' : '— 괜찮다'}. 1000 ÷ 65 = 15.38…이니 반올림(15)·올림(16)이 아니라 <b>버림 15명</b>이 정원.`,
      caption: '가로축: 탄 사람 수, 막대: 전체 무게(kg). 빨간 점선(1000 kg)을 넘는 16명부터 위험(빨간 막대).'
    },
    3: {
      x: [0, 4], y: [0, 24000], xt: [], yt: [0, 5000, 10000, 15000, 20000], xl: '', yl: '',
      slider: { label: '찍힌 금액', min: 0, max: 2, step: 1, def: 1, fmt: v => ['12030원', '21030원', '1203원'][v] },
      items: k => { const shown = [12030, 21030, 1203][k], est = 12000, ok = Math.abs(shown - est) < 2000; return [
        { seg: [[1.3, 0], [1.3, est]], c: 'rgba(99,102,241,0.6)', w: 40 }, { seg: [[2.7, 0], [2.7, shown]], c: ok ? 'rgba(34,197,94,0.6)' : 'rgba(239,68,68,0.6)', w: 40 },
        { text: [1.3, est + 700], t: '어림 12000', c: 'brand', anchor: 'middle' }, { text: [2.7, shown + 700], t: `찍힘 ${shown}`, c: ok ? 'good' : 'bad', anchor: 'middle' }
      ]; },
      info: k => { const shown = [12030, 21030, 1203][k]; return `3980 + 5100 + 2950 ≈ 4000 + 5000 + 3000 = 12000원. 계산대에 ${shown}원 → ${Math.abs(shown - 12000) < 2000 ? '어림과 비슷하니 <b>믿을 만하다</b>(정확히 12030원).' : '<b>어림과 크게 다르다</b> — 잘못 찍혔을 가능성이 크다.'}`; },
      caption: '세로축: 금액(원). 파랑: 어림셈, 오른쪽: 실제로 찍힌 금액. 크기가 크게 다르면 실수를 의심한다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['rounding']);
