// 보강 2: 유리수와 순환소수 — 빈 유도 단계에 슬라이더 그래프
(function (U) {
  if (!U) return;
  const rems = (n, k) => { const r = [1]; for (let i = 0; i < k; i++) r.push((r[r.length - 1] * 10) % n); return r; };
  const period = n => { let m = n; while (m % 2 === 0) m /= 2; while (m % 5 === 0) m /= 5; if (m === 1) return 0; let r = 10 % m, k = 1; while (r !== 1) { r = (r * 10) % m; k++; } return k; };
  const digits = (n, k) => { let r = 1, s = ''; for (let i = 0; i < k; i++) { r *= 10; s += Math.floor(r / n); r %= n; if (r === 0) break; } return s; };
  const G = {
    0: {
      x: [0, 20], y: [0, 20], xt: [0, 5, 10, 15, 20], yt: [0, 5, 10, 15, 20], xl: '', yl: '',
      slider: { label: '분모 n (1/n)', min: 3, max: 19, step: 1, def: 7, fmt: v => '1/' + v },
      items: n => { const r = rems(n, 20), out = []; for (let i = 0; i + 1 < r.length; i++) out.push({ seg: [[i, r[i]], [i + 1, r[i + 1]]], c: 'faint', w: 1.2 }); r.forEach((v, i) => out.push({ pt: [i, v], c: v === 1 && i > 0 ? 'bad' : v === 0 ? 'good' : 'brand', label: '', pos: 'ne' })); out.push({ seg: [[0, n], [20, n]], c: 'warn', w: 1.2, dash: true }); return out; },
      info: n => { const p = period(n); return `1 ÷ ${n}의 나머지: ${rems(n, 12).join(', ')}, … ${p ? `→ 나머지 1이 ${p}단계 뒤 다시 나와(빨강) 순환마디 <b>${p}자리</b>: 0.${digits(n, Math.min(p, 18))}…` : `→ 나머지가 0이 되어(초록) 끝난다: 1/${n} = 0.${digits(n, 20)}`}`; },
      caption: '가로축: 나눗셈 단계, 세로축: 그때의 나머지. 나머지는 n보다 작은 값(주황 점선 아래)뿐이라 언젠가 반드시 되풀이된다.'
    },
    1: {
      x: [0, 41], y: [0, 45], xt: [2, 10, 20, 30, 40], yt: [0, 10, 20, 30, 40], xl: '', yl: '',
      slider: { label: '분모 n (1/n)', min: 2, max: 40, step: 1, def: 12, fmt: v => '1/' + v },
      items: n => { const out = []; for (let k = 2; k <= 40; k++) { const p = period(k); out.push({ seg: [[k, 0], [k, p === 0 ? 1.2 : p]], c: k === n ? (p ? 'rgba(239,68,68,0.9)' : 'rgba(34,197,94,0.9)') : (p ? 'rgba(99,102,241,0.45)' : 'rgba(34,197,94,0.55)'), w: 5 }); } return out; },
      info: n => { let m = n, f = []; [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37].forEach(p => { while (m % p === 0) { f.push(p); m /= p; } }); const p = period(n); return `${n} = ${f.join(' × ')} → ${p ? `2, 5 말고 다른 소인수가 있어 <b>순환소수</b>(마디 ${p}자리)` : '소인수가 2와 5뿐이라 <b>유한소수</b>'}: 1/${n} = 0.${digits(n, p ? Math.min(p + 2, 20) : 20)}${p ? '…' : ''}`; },
      caption: '가로축: 분모 n, 세로: 1/n의 순환마디 길이. 짧은 초록 막대는 유한소수(분모의 소인수가 2, 5뿐: 2, 4, 5, 8, 10, 16, 20, 25, 32, 40).'
    },
    2: {
      x: [0, 12.5], y: [0.38, 0.47], xt: [1, 2, 4, 6, 8, 10, 12], yt: [0.4, 0.42, 0.44, 0.46], xl: '', yl: '',
      slider: { label: '적은 자릿수', min: 1, max: 12, step: 1, def: 2, fmt: v => v + '자리' },
      items: n => { const out = [{ seg: [[0, 5 / 11], [12.5, 5 / 11]], c: 'warn', w: 1.6, dash: true }]; for (let k = 1; k <= 12; k++) { const v = Number('0.' + '45'.repeat(6).slice(0, k)); out.push({ pt: [k, v], c: k === n ? 'bad' : 'brand', label: k === n ? String(v) : '', pos: 'se' }); } out.push({ text: [12.3, 5 / 11 + 0.004], t: '5/11', c: 'warn', anchor: 'end' }); return out; },
      info: n => { const v = '0.' + '45'.repeat(6).slice(0, n); return `${v}: 5/11과의 차이 ${(5 / 11 - Number(v)).toExponential(1).replace('e-', ' × 10^-')} — 자릿수를 늘릴수록 5/11에 끝없이 가까워진다. 100x − x = 45로 끝없는 꼬리를 한 번에 없애면 정확히 <b>45/99 = 5/11</b>.`; },
      caption: '0.4, 0.45, 0.454, 0.4545, …(파랑 점)이 5/11 = 0.4545…(주황 점선)로 다가간다.'
    }
  };
  Object.keys(G).forEach(i => { const d = U.derivation[+i]; if (d && !d.graph) d.graph = G[i]; });
})(window.UNITS && window.UNITS['repeating-decimal']);
