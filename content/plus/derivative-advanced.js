// 보강 2: 미분 — 그래프(유도·예제), 역사 인물 칸, 심화(문해력) 문제
(function (U) {
  if (!U) return;
  const r2 = v => Math.round(v * 100) / 100;

  // 역사 인물 칸은 content/plus/people.js 에서 붙인다


  // ---------- 그래프 실험실 ----------
  U.lab = { def: 'x^3 - 3x', a: 1.5, x: [-3, 3], presets: ['x^2', 'x^3 - 3x', 'sin x', 'e^x', 'ln x', '1/x', 'sqrt x', '|x|', 'x^2 (x - 2)'] };

  // ---------- 유도 단계 그래프 ----------
  const s = t => 5 * t * t;
  const G = [
    {
      x: [0, 2.6], y: [0, 34], xt: [0, 1, 2], yt: [0, 10, 20, 30], xl: 't (초)', yl: 's (m)',
      items: [
        { fn: s, c: 'brand', label: 's = 5t²', lx: 2.5 },
        { line: [1, 5], m: 15, c: 'warn', label: '기울기 15', lx: 0.75, below: true },
        { pt: [1, 5], c: 'warn', label: '(1, 5)', pos: 'se', guide: true },
        { pt: [2, 20], c: 'warn', label: '(2, 20)', pos: 'nw', guide: true }
      ],
      caption: '두 점을 잇는 직선(할선)의 기울기 = 그 사이의 평균 속도'
    },
    {
      x: [0, 2.8], y: [0, 36], xt: [0, 1, 2], yt: [0, 10, 20, 30], xl: 't (초)', yl: 's (m)',
      slider: { label: '구간 길이 h', min: 0.05, max: 1.5, step: 0.05, def: 1, fmt: v => v.toFixed(2), play: 'down' },
      items: h => [
        { fn: s, c: 'brand' },
        { line: [1, 5], m: 10, c: 'faint', dash: true },
        { line: [1, 5], m: 10 + 5 * h, c: 'warn' },
        { pt: [1, 5], c: 'warn', label: '1초', pos: 'se' },
        { pt: [1 + h, s(1 + h)], c: 'warn', label: (1 + h).toFixed(2) + '초', pos: 'nw' }
      ],
      info: h => `평균 속도 = 10 + 5h = 10 + 5 × ${h.toFixed(2)} = <b>${r2(10 + 5 * h)} m/s</b> · 점선은 h → 0 일 때의 직선(기울기 10)`,
      caption: 'h 를 줄이면 두 번째 점이 다가오고, 할선이 점선에 겹쳐 간다.'
    },
    {
      x: [0, 2.2], y: [0, 26], xt: [0, 1, 2], yt: [0, 10, 20], xl: 't (초)', yl: 's (m)',
      items: [
        { fn: s, c: 'brand', label: 's = 5t²', lx: 2.1 },
        { line: [1, 5], m: 10, c: 'warn', label: '접선 · 기울기 10', lx: 1.75, below: true },
        { pt: [1, 5], c: 'warn', label: '(1, 5)', pos: 'nw' }
      ],
      caption: '곡선에 딱 한 점에서 스치는 직선(접선)의 기울기 = 1초 순간의 속도 10 m/s'
    },
    {
      x: [-2.5, 2.5], y: [-5, 6.5], xt: [-2, -1, 0, 1, 2], yt: [-4, -2, 0, 2, 4, 6],
      slider: { label: '접점의 x', min: -2, max: 2, step: 0.1, def: 1, fmt: v => v.toFixed(1), play: 'up' },
      items: a => [
        { fn: x => x * x, c: 'brand' },
        { text: [-1.6, 5.4], t: 'y = x²', c: 'brand', anchor: 'middle' },
        { fn: x => 2 * x, c: 'good', dash: true, label: "y' = 2x", lx: 2.3 },
        { line: [a, a * a], m: 2 * a, c: 'warn' },
        { pt: [a, a * a], c: 'warn' },
        { pt: [a, 2 * a], c: 'good', label: '기울기 ' + r2(2 * a), pos: a > 0 ? 'nw' : 'se' }
      ],
      info: a => `x = ${a.toFixed(1)} 에서 접선의 기울기는 2 × ${a.toFixed(1)} = <b>${r2(2 * a)}</b>. 이 값을 점으로 모으면 초록 직선 y' = 2x, 곧 도함수의 그래프가 된다.`,
      caption: '접점을 옮기며 기울기를 모은 것이 도함수 그래프다.'
    }
  ];
  G.forEach((g, i) => { if (U.derivation[i]) U.derivation[i].graph = g; });

  // ---------- 예제 풀이 그래프 ----------
  const EXG = [
    {
      x: [0, 5], y: [-10, 26], xt: [0, 1, 2, 3, 4, 5], yt: [-10, 0, 10, 20],
      items: [
        { fn: x => x * x, c: 'brand', label: 'y = x²', lx: 4.6 },
        { line: [3, 9], m: 6, c: 'warn', label: 'y = 6x − 9', lx: 1.2, below: true },
        { pt: [3, 9], c: 'warn', label: '(3, 9)', pos: 'nw' }
      ],
      caption: '접선은 (3, 9)에서 곡선을 스치고, 기울기는 미분값 6이다.'
    },
    {
      x: [-2.5, 2.5], y: [-4, 4], xt: [-2, -1, 0, 1, 2], yt: [-4, -2, 0, 2, 4],
      items: [
        { fn: x => x ** 3 - 3 * x, c: 'brand', label: 'y = x³ − 3x', lx: 2.35 },
        { seg: [[-1.7, 2], [-0.3, 2]], c: 'warn' },
        { seg: [[0.3, -2], [1.7, -2]], c: 'warn' },
        { pt: [-1, 2], c: 'warn', label: '극대 (−1, 2)', pos: 'nw' },
        { pt: [1, -2], c: 'warn', label: '극소 (1, −2)', pos: 'se' }
      ],
      caption: '꼭대기와 골짜기에서 접선이 수평(기울기 0)이다.'
    },
    {
      x: [0, 10], y: [0, 30], xt: [0, 2, 4, 6, 8, 10], yt: [0, 10, 20, 30], xl: '가로 x (m)', yl: '넓이 (m²)',
      items: [
        { fn: x => 10 * x - x * x, c: 'brand' },
        { seg: [[3.6, 25], [6.4, 25]], c: 'warn' },
        { pt: [5, 25], c: 'warn', label: '최대 (5, 25)', pos: 'ne', guide: true }
      ],
      caption: '넓이 그래프의 꼭대기에서 S′(x) = 0'
    },
    {
      x: [0, 5], y: [-15, 20], xt: [0, 1, 2, 3, 4, 5], yt: [-10, 0, 10, 20], xl: 't (초)',
      items: [
        { fn: t => 3 * t * t - 12 * t, c: 'brand', label: '속도 v(t)', lx: 4.9 },
        { fn: t => 6 * t - 12, c: 'good', dash: true, label: '가속도 a(t)', lx: 1.4 },
        { pt: [4, 0], c: 'warn', label: 'v = 0 (4초)', pos: 'nw' },
        { pt: [4, 12], c: 'good', label: 'a(4) = 12', pos: 'nw' }
      ],
      caption: '속도가 0이 되는 4초에 가속도는 12 m/s²'
    }
  ];
  (U.examples || []).forEach((e, i) => { if (EXG[i]) e.graph = EXG[i]; });

  // ---------- 심화 문제: 지문을 읽고 식을 세우는 문제 ----------
  const fenceGraph = (B, c) => ({
    x: [0, B / c], y: [0, B * B / (8 * c) * 1.2], xt: [0, B / (2 * c), B / c], yt: [0, B * B / (8 * c)], xl: '도로 쪽 길이 x (m)', yl: '넓이 (m²)',
    items: [{ fn: x => x * (B - c * x) / 2, c: 'brand' }, { pt: [B / (2 * c), B * B / (8 * c)], c: 'warn', label: '최대', pos: 'ne', guide: true }],
    caption: '넓이 A(x) = x(예산 − 철제 단가 × x) ÷ 2 의 그래프'
  });
  const fence = (B, c) => {
    const x = B / (2 * c), y = B / 4, A = B * B / (8 * c);
    return {
      passage: `민수 씨는 강가에 직사각형 텃밭을 만들려고 한다. 강과 맞닿은 한 변에는 울타리를 치지 않는다.\n강 반대편, 도로와 맞닿은 변에는 튼튼한 철제 울타리를 쳐야 하는데 1 m에 ${c}만 원이다. 나머지 두 옆면에는 1 m에 1만 원인 나무 울타리를 친다.\n울타리에 쓸 수 있는 돈은 ${B}만 원이고, 민수 씨는 이 돈을 남김없이 쓰려고 한다. 작년 텃밭의 넓이는 300 m²였고, 올해는 작년보다 넓게 만드는 것이 목표다.`,
      text: '텃밭 넓이가 가장 클 때, 그 넓이는 몇 m²일까?',
      answer: A,
      hints: [
        `도로 쪽 변을 x, 옆면을 y 라 하면 비용은 ${c}x + 1 × 2y = ${B}`,
        `y = (${B} − ${c}x) ÷ 2, 넓이 A = x(${B} − ${c}x) ÷ 2`,
        `A′ = (${B} − ${2 * c}x) ÷ 2 = 0 → x = ${x}`
      ],
      solution: `x = ${x} m, y = ${y} m 일 때 넓이가 가장 크고 그 넓이는 ${A} m². 작년 300 m²와 비교하는 문장은 계산에 쓰이지 않는 정보다.`,
      graph: fenceGraph(B, c)
    };
  };

  const cafe = (q0, d, c) => {
    const k = d / 500, a = q0 + 6 * d, p = a * 250 / d + c / 2, q = a - k * p;
    const P = x => (x - c) * (a - k * x) / 1000;
    return {
      passage: `카페 주인 지아 씨는 새 음료의 가격을 정하려고 나흘 동안 가격을 바꿔 가며 팔아 보았다. 그 결과는 아래 표와 같다.\n가격이 오를수록 하루 판매량은 가격에 대해 일정한 비율로(일차함수로) 줄어든다고 본다. 음료 한 잔의 재료비는 ${c.toLocaleString('en-US')}원이고, 가게 월세와 인건비로 하루 15만 원이 판매량과 관계없이 나간다.`,
      table: { head: ['한 잔 가격', '하루 판매량'], rows: [0, 1, 2, 3].map(i => [`${(3000 + 500 * i).toLocaleString('en-US')}원`, `${q0 - d * i}잔`]) },
      text: '하루 이익(판매액 − 재료비 − 고정비)이 가장 클 때 한 잔 가격은 몇 원일까?',
      answer: p, tol: 1,
      hints: [
        `가격 p 원일 때 판매량 q = ${a} − ${k}p (표에서 500원 오를 때마다 ${d}잔 줄어든다)`,
        `이익 = (p − ${c})(${a} − ${k}p) − 150000`,
        `미분해서 0: ${a} − ${2 * k}p + ${r2(k * c)} = 0`
      ],
      solution: `p = ${p}원. 이때 하루 ${r2(q)}잔이 팔린다. 고정비 15만 원은 어떤 가격에서나 똑같이 빠지므로 최대가 되는 가격에는 영향을 주지 않는다.`,
      graph: {
        x: [c, a / k], y: [0, P(p) * 1.25], xt: [c, p, a / k].map(Math.round), yt: [0, Math.round(P(p))], xl: '가격 (원)', yl: '판매 이익 (천 원)',
        items: [{ fn: P, c: 'brand' }, { pt: [p, P(p)], c: 'warn', label: `${p}원`, pos: 'ne', guide: true }],
        caption: '고정비를 빼기 전 판매 이익의 그래프. 고정비는 그래프를 아래로 옮길 뿐, 꼭대기 위치는 같다.'
      }
    };
  };

  const camera = (b, T) => {
    const D = 0.5 * T * T + b * T, v = T + b, kmh = r2(v * 3.6);
    return {
      passage: `도로 단속에는 두 가지가 있다. 구간 단속은 두 지점 사이를 지나는 데 걸린 시간으로 평균 속도를 계산하고, 지점 단속은 카메라 앞을 지나는 순간의 속도를 잰다. 이 도로의 제한 속도는 시속 60 km다.\n어떤 차가 단속 구간의 시작점을 지난 뒤 t초 동안 간 거리는 s(t) = 0.5t² + ${b}t (m)로 기록되었다. 지점 단속 카메라는 시작점에서 ${D} m 떨어진 곳에 있다.`,
      text: '카메라 앞을 지나는 순간, 이 차의 속도는 시속 몇 km일까?',
      answer: kmh, tol: 0.1,
      hints: [
        `먼저 카메라에 도착한 시각: 0.5t² + ${b}t = ${D}`,
        `t = ${T}초. 순간 속도 v(t) = s′(t) = t + ${b}`,
        `v(${T}) = ${v} m/s, 시속으로 바꾸려면 × 3.6`
      ],
      solution: `t = ${T}초에 카메라에 도착하고, 그 순간 속도는 ${v} m/s = 시속 ${kmh} km. ${kmh > 60 ? '제한 속도 60 km를 넘었으므로 지점 단속에 걸린다.' : '제한 속도 60 km 이하라 지점 단속에는 걸리지 않는다.'}`,
      graph: {
        x: [0, T * 1.4], y: [0, D * 1.6], xt: [0, T], yt: [0, D], xl: 't (초)', yl: '거리 (m)',
        items: [{ fn: t => 0.5 * t * t + b * t, c: 'brand' }, { line: [T, D], m: v, c: 'warn', label: `기울기 ${v} m/s`, below: true, lx: T * 0.55 }, { pt: [T, D], c: 'warn', label: '카메라', pos: 'nw', guide: true }],
        caption: '카메라 지점에서 접선의 기울기가 그 순간의 속도'
      }
    };
  };

  const factory = (m, k) => {
    const MC = x => (x - m) ** 2 / 100 + k;
    return {
      passage: `경제학에서 "한계비용"은 물건을 하나 더 만들 때 늘어나는 비용이다. 총비용을 생산량 x에 대한 함수로 나타냈을 때, 한계비용은 그 함수를 x로 미분한 값으로 계산한다.\n한 공장의 하루 총비용은 C(x) = x³/300 − ${m / 100}x² + ${m * m / 100 + k}x + 2000 (천 원)이다. 여기서 2000은 기계 임대료처럼 생산량과 관계없이 드는 비용이다.\n공장장은 "한계비용이 가장 낮아지는 생산량에서 가장 효율적으로 만들고 있다"고 보고, 그 생산량을 하루 목표로 정했다.`,
      text: '공장장이 정한 하루 목표 생산량은 몇 개일까?',
      answer: m,
      hints: [
        `한계비용 C′(x) = x²/100 − ${2 * m / 100}x + ${m * m / 100 + k}`,
        '한계비용이 가장 낮은 곳: C′(x) 를 한 번 더 미분해 0',
        `C″(x) = x/50 − ${2 * m / 100} = 0`
      ],
      solution: `x = ${m}개. 이때 한계비용은 ${k}천 원으로 가장 낮다. 총비용 자체가 가장 낮은 곳을 찾는 것이 아니라는 점에 주의.`,
      graph: {
        x: [0, 2 * m], y: [0, MC(0) * 1.1], xt: [0, m, 2 * m], yt: [0, k, Math.round(MC(0))], xl: '생산량 x (개)', yl: '한계비용 (천 원)',
        items: [{ fn: MC, c: 'brand' }, { pt: [m, k], c: 'warn', label: '가장 낮음', pos: 'ne', guide: true }],
        caption: "한계비용 C′(x) 의 그래프. 꼭짓점에서 C″(x) = 0"
      }
    };
  };

  const drone = (a, lim) => {
    const vmax = a * a, hit = vmax > lim;
    return {
      passage: `택배 드론의 비행 계획서에는 이륙 후 t초 동안의 높이가 h(t) = −t³/3 + ${a}t² (m) (0 ≤ t ≤ ${a})로 적혀 있다. 드론의 무게는 화물을 포함해 8 kg이고, 배터리는 25분 동안 날 수 있다.\n항공 안전 규정에는 "상승 속도가 초속 ${lim} m를 넘는 순간이 한 번이라도 있으면 비행 계획서를 다시 제출해야 한다"고 적혀 있다.`,
      text: '이 비행 계획에서 상승 속도가 가장 빠른 순간의 속도는 초속 몇 m일까?',
      answer: vmax,
      hints: [
        `상승 속도 v(t) = h′(t) = −t² + ${2 * a}t`,
        '속도가 가장 빠른 순간: v′(t) = −2t + ' + 2 * a + ' = 0',
        `t = ${a}초, v(${a}) = −${a * a} + ${2 * a * a}`
      ],
      solution: `t = ${a}초에 초속 ${vmax} m로 가장 빠르다. ${hit ? `규정의 ${lim} m를 넘으므로 계획서를 다시 내야 한다.` : `규정의 ${lim} m 이하라 그대로 비행할 수 있다.`} 무게와 배터리 정보는 계산에 쓰이지 않는다.`,
      graph: {
        x: [0, a], y: [0, Math.max(vmax, lim) * 1.25], xt: [0, a], yt: [0, lim, vmax], xl: 't (초)', yl: '상승 속도 (m/s)',
        items: [{ fn: t => -t * t + 2 * a * t, c: 'brand' }, { line: [0, lim], m: 0, c: 'bad', dash: true, label: `규정 ${lim} m/s`, lx: a * 0.3, below: true }, { pt: [a, vmax], c: 'warn', label: `최대 ${vmax}`, pos: 'nw' }],
        caption: '높이를 미분한 상승 속도의 그래프'
      }
    };
  };

  // 소문항 묶음: 같은 지문으로 2~3개를 차례로 푼다. 마지막 문항이나 핵심 문항에 그래프를 붙인다.
  const keep = (b, extra) => Object.assign({ passage: b.passage, table: b.table }, extra);
  const SETS = [
    {
      step: 4, params: [120, 3],
      gen: R => { const c = R.pick([2, 3, 4]); return [c === 3 ? R.pick([120, 240]) : R.pick([80, 120, 160, 240]), c]; },
      parts: (B, c) => {
        const b = fence(B, c), y10 = (B - 10 * c) / 2, x = B / (2 * c);
        return [
          keep(b, { text: '도로 쪽 변을 10 m로 하면, 옆면 한 변의 길이는 몇 m가 될까?', unit: 'm', answer: y10,
            hints: ['돈이 드는 곳: 도로 쪽 변 1개 + 옆면 2개 (강 쪽은 0원)', `${c} × 10 + 1 × 2y = ${B}`, `2y = ${B - 10 * c}`],
            solution: `${c}만 원 × 10 m = ${10 * c}만 원을 쓰고 남은 ${B - 10 * c}만 원으로 옆면 2개를 친다. 옆면 한 변은 ${y10} m.` }),
          keep(b, { text: '텃밭 넓이가 가장 클 때, 도로 쪽 변의 길이는 몇 m일까?', unit: 'm', answer: x,
            hints: [`옆면 y = (${B} − ${c}x) ÷ 2`, `넓이 A(x) = x(${B} − ${c}x) ÷ 2`, `A′(x) = (${B} − ${2 * c}x) ÷ 2 = 0`],
            solution: `A′(x) = 0 에서 x = ${x} m. 이보다 짧거나 길면 넓이가 줄어든다.` }),
          Object.assign(b, { unit: 'm²' })
        ];
      }
    },
    {
      step: 4, params: [240, 20, 1500],
      gen: R => { const d = R.pick([20, 25]); return [R.pick([240, 300]), d, d === 25 ? 2000 : R.pick([1500, 2000])]; },
      parts: (q0, d, c) => {
        const b = cafe(q0, d, c), a = q0 + 6 * d, k = d / 500, p = b.answer, q = a - k * p, prof = (p - c) * q - 150000;
        return [
          keep(b, { text: '표를 보면, 가격이 1,000원 오를 때 하루 판매량은 몇 잔 줄어들까?', unit: '잔', answer: 2 * d,
            hints: ['표에서 이웃한 두 줄을 비교한다', `500원 오를 때마다 ${d}잔 줄어든다`, '1,000원은 500원의 2배'],
            solution: `500원에 ${d}잔씩 줄므로 1,000원이면 ${2 * d}잔 줄어든다. 이 "일정한 비율"이 판매량을 일차함수로 쓸 수 있는 근거다.` }),
          Object.assign(b, { unit: '원' }),
          keep(b, { text: `한 잔을 ${p.toLocaleString('en-US')}원에 팔 때, 고정비까지 뺀 하루 이익은 몇 원일까?`, unit: '원', answer: prof, tol: 1,
            hints: [`판매량 = ${a} − ${k} × ${p} = ${q}잔`, `한 잔에 남는 돈 = ${p} − ${c} = ${p - c}원`, `${p - c} × ${q} − 150000`],
            solution: `${p - c}원 × ${q}잔 = ${(p - c) * q}원, 고정비 15만 원을 빼면 ${prof}원.` })
        ];
      }
    },
    {
      step: 3, params: [10, 10],
      gen: R => [R.pick([6, 8, 10, 12]), R.pick([6, 8, 10, 12])],
      parts: (bb, T) => {
        const b = camera(bb, T), D = 0.5 * T * T + bb * T, kmh = b.answer, over = kmh > 60;
        return [
          keep(b, { text: '이 차가 카메라 앞에 도착하는 것은 시작점을 지나고 몇 초 뒤일까?', unit: '초', answer: T,
            hints: [`s(t) = ${D} 이 되는 t 를 찾는다`, `0.5t² + ${bb}t − ${D} = 0, 양변에 2를 곱하면 t² + ${2 * bb}t − ${2 * D} = 0`, '근의 공식이나 인수분해, 시간은 양수'],
            solution: `t² + ${2 * bb}t − ${2 * D} = (t − ${T})(t + ${T + 2 * bb}) = 0 이므로 t = ${T}초.` }),
          Object.assign(b, { unit: 'km/h' }),
          keep(b, { text: '지문의 단속 기준에 따르면, 이 차는 지점 단속에 걸릴까?', choices: ['지점 단속에 걸린다', '지점 단속에 걸리지 않는다'], unit: '', answer: over ? 0 : 1,
            hints: ['지점 단속은 평균 속도가 아니라 순간 속도로 판단한다', `카메라 앞 순간 속도는 시속 ${kmh} km`, '제한 속도는 시속 60 km'],
            solution: `카메라 앞 순간 속도가 시속 ${kmh} km 이므로 ${over ? '60 km를 넘어 단속에 걸린다' : '60 km 이하라 단속에 걸리지 않는다'}. 구간 평균 속도는 이 판단과 관계없다.` })
        ];
      }
    },
    {
      step: 4, params: [40, 14],
      gen: R => [R.pick([30, 40, 50, 60]), R.pick([10, 14, 20])],
      parts: (m, k) => {
        const b = factory(m, k);
        return [
          Object.assign(b, { unit: '개' }),
          keep(b, { text: '목표 생산량에서 한계비용은 몇 천 원일까?', unit: '천 원', answer: k,
            hints: [`C′(x) = x²/100 − ${2 * m / 100}x + ${m * m / 100 + k}`, `x = ${m} 을 넣는다`, `${m * m / 100} − ${2 * m * m / 100} + ${m * m / 100 + k}`],
            solution: `C′(${m}) = ${m * m / 100} − ${2 * m * m / 100} + ${m * m / 100 + k} = ${k}천 원. 이보다 적게 만들든 많이 만들든 한계비용은 더 커진다.` }),
          keep(b, { text: '하루 총비용 C(x) 자체가 가장 적게 드는 생산량도 공장장의 목표 생산량과 같을까?', choices: ['같다', '다르다'], unit: '', answer: 1,
            hints: ['총비용이 가장 적은 곳은 C′(x) = 0 인 곳일 수 있다', `그런데 C′(x) = (x − ${m})²/100 + ${k} 은 언제나 ${k} 이상이다`, 'C′(x) > 0 이면 C(x) 는 계속 늘어난다'],
            solution: `C′(x) 가 항상 ${k} 이상(양수)이라 총비용은 생산량이 늘수록 계속 커진다. 총비용이 가장 적은 것은 하나도 만들지 않을 때(x = 0)이므로 목표 생산량 ${m}개와 다르다. "한계비용이 가장 낮다"와 "총비용이 가장 적다"는 다른 말이다.` })
        ];
      }
    },
    {
      step: 4, params: [4, 15],
      gen: R => [R.pick([3, 4, 5]), R.pick([12, 15, 20])],
      parts: (a, lim) => {
        const b = drone(a, lim), hit = a * a > lim;
        return [
          keep(b, { text: '상승 속도가 가장 빠른 것은 이륙 몇 초 뒤일까?', unit: '초', answer: a,
            hints: [`상승 속도 v(t) = h′(t) = −t² + ${2 * a}t`, '속도가 가장 큰 곳: v′(t) = 0', `v′(t) = −2t + ${2 * a}`],
            solution: `v′(t) = −2t + ${2 * a} = 0 에서 t = ${a}초.` }),
          Object.assign(b, { unit: 'm/s' }),
          keep(b, { text: '안전 규정에 따르면, 이 비행 계획서는 어떻게 해야 할까?', choices: ['다시 제출해야 한다', '그대로 비행할 수 있다'], unit: '', answer: hit ? 0 : 1,
            hints: ['규정은 "상승 속도가 기준을 넘는 순간이 한 번이라도 있으면"이다', `가장 빠른 순간의 속도는 초속 ${a * a} m`, `기준은 초속 ${lim} m`],
            solution: `가장 빠를 때 초속 ${a * a} m 이므로 ${hit ? `기준 ${lim} m를 넘는 순간이 있어 다시 제출해야 한다` : `기준 ${lim} m를 넘는 순간이 없어 그대로 비행할 수 있다`}. 무게와 배터리 정보는 판단에 쓰이지 않는다.` })
        ];
      }
    }
  ];
  SETS.forEach(set => {
    const base = set.parts(...set.params), n = base.length;
    base.forEach((part, k) => {
      if (k !== n - 1 && !part.graph) delete part.graph;
      U.problems.push(Object.assign({ level: 4, step: set.step, tol: 0.01, part: `${k + 1}/${n}` }, part, {
        gen: R => Object.assign({ part: `${k + 1}/${n}` }, set.parts(...set.gen(R))[k])
      }));
    });
  });
})(window.UNITS && window.UNITS['derivative']);
