// 단원 콘텐츠: 대학원 물리 — 라그랑지안 역학
window.UNITS = window.UNITS || {};
window.UNITS['lagrangian'] = (function () {
  const r1 = v => Math.round(v * 10) / 10;
  const r2 = v => Math.round(v * 100) / 100;
  const g = 9.8, D = Math.PI / 180, TAU = 2 * Math.PI;
  // 유도 1: y = a·t(2 − t), 0 ≤ t ≤ 2 s, m = 1 kg, g = 10 → S(a) = (4a² − 40a)/3
  const S = a => (4 * a * a - 40 * a) / 3;
  // 유도 3: 큰 진폭 진자 주기 비 T/T₀ = 1/AGM(1, cos(θ₀/2))
  const agm = (a, b) => { for (let i = 0; i < 30; i++) { const m = (a + b) / 2; b = Math.sqrt(a * b); a = m; } return a; };
  const ratio = th => 1 / agm(1, Math.cos(th * D / 2));
  // 유도 4: 비스듬히 던진 공 v = (6, 8) m/s
  const VX = 6, VY = 8;
  // 문제 10: 도르래 관성까지 넣은 엘리베이터
  const atw = (m1, m2, Ie) => (m1 - m2) * g / (m1 + m2 + Ie);
  // 적용: 회전 그네 — 줄 길이 5 m, cos θ = g/(ℓΩ²)
  const LEN = 5, THMIN = 40, THMAX = 60;
  const Om = rpm => rpm * TAU / 60;
  const theta = rpm => { const c = g / (LEN * Om(rpm) * Om(rpm)); return c >= 1 ? 0 : Math.acos(c) / D; };
  const ok = rpm => theta(rpm) >= THMIN - 1e-9 && theta(rpm) <= THMAX + 1e-9;
  return {
  id: 'lagrangian',
  subject: 'physics',
  level: 'graduate',
  title: '라그랑지안 역학',
  summaryTex: 'L = K - U, \\qquad S = \\int_{t_1}^{t_2} L\\, dt, \\qquad \\delta S = 0 \\;\\Longleftrightarrow\\; \\frac{d}{dt}\\frac{\\partial L}{\\partial \\dot q} = \\frac{\\partial L}{\\partial q}',
  style: 'sketch',
  question: {
    title: '던진 공은 수많은 길 중 왜 하필 그 포물선으로 날아갈까?',
    body: '공을 던지고 2초 뒤 같은 높이로 돌아왔다고 하자. 그 2초 동안 공이 갈 수 있는 길은 끝없이 많다 — 높이 솟았다 떨어지는 길, 낮게 깔리는 길, 구불구불한 길. 뉴턴은 "매 순간 힘이 가속도를 정한다"고 답했다. 라그랑주와 해밀턴은 다른 답을 냈다. 각 길마다 "운동 에너지 − 위치 에너지"를 시간에 따라 더한 값(작용)을 계산하면, 실제로 공이 가는 길은 그 값이 가장 작아지는(정확히는 살짝 흔들어도 변하지 않는) 길이다. 힘의 방향을 하나하나 그리지 않고, 에너지 두 개만으로 운동 전체를 얻는 방법이 라그랑지안 역학이다.',
    art: 'la-intro',
    artCaption: '같은 출발점·도착점·시간을 가진 길 가운데, 작용 S = ∫(K − U)dt가 정지하는 길(빨강)이 실제 포물선이다. 다른 길(회색)은 S가 더 크다.'
  },

  prerequisites: [
    {
      id: 'vr', title: '변분법', level: '대학원', unitId: 'variational',
      why: '원리 1·2: 작용 S는 경로 전체에 하나의 수를 주는 범함수다. S가 정지하는 경로가 만족해야 할 조건이 오일러–라그랑주 방정식이며, 변분법에서 그대로 가져온다.',
      refresher: '범함수 J[y] = ∫F(x, y, y′)dx가 극값이면 ∂F/∂y − d/dx(∂F/∂y′) = 0.',
      tex: '\\frac{\\partial F}{\\partial y} - \\frac{d}{dx}\\frac{\\partial F}{\\partial y\'} = 0',
      check: { q: 'F = y′²일 때 오일러–라그랑주 방정식의 해는?', options: ['직선 y = ax + b', '포물선', '원', '사이클로이드'], answer: 0, explain: '' }
    },
    {
      id: 'ec', title: '역학적 에너지 보존', level: '고등', unitId: 'energy-conservation',
      why: '원리 1: 라그랑지안은 운동 에너지 K와 위치 에너지 U로 만든다(L = K − U). 더하는 K + U(에너지)가 아니라 빼는 것에 주의한다.',
      refresher: 'K = ½mv², 중력 U = mgh, 용수철 U = ½kx². 마찰이 없으면 K + U가 일정.',
      tex: 'K = \\tfrac{1}{2}mv^2, \\quad U = mgh',
      check: { q: '질량 2 kg, 속력 3 m/s, 높이 1 m(g = 10)일 때 K − U는?', options: ['−11 J', '29 J', '9 J', '−20 J'], answer: 0, explain: '' }
    },
    {
      id: 'rt', title: '회전 운동과 각운동량', level: '대학', unitId: 'rotation',
      why: '유도 3·4·적용: 진자와 회전 그네는 각도 θ 하나로 기술되고, 회전 운동 에너지 ½Iω²이 L에 들어간다. 좌표가 L에 빠져 있으면 각운동량 같은 양이 보존된다.',
      refresher: 'K = ½Iω², 점 질량이면 I = mr². 외부 돌림힘이 없으면 L = Iω가 보존.',
      tex: 'K = \\tfrac{1}{2} I\\omega^2',
      check: { q: '길이 ℓ 진자 끝의 질량 m이 각속도 θ̇로 돌 때 운동 에너지는?', options: ['½mℓ²θ̇²', '½mℓθ̇²', 'mℓ²θ̇', '½mθ̇²'], answer: 0, explain: '' }
    }
  ],
  chain: {
    before: [{ title: '변분법', level: '대학원', unitId: 'variational' }, { title: '회전 운동과 각운동량', level: '대학', unitId: 'rotation' }],
    after: [{ title: '뇌터 정리', level: '대학원', unitId: 'noether' }]
  },

  story: {
    lead: '라그랑지안 역학은 힘 대신 에너지로 운동을 다룬다. 계의 상태를 가장 편한 좌표 q(길이, 각도 등, 일반화 좌표)로 나타내고, 라그랑지안 L = K − U를 만든다. 시각 t₁과 t₂ 사이 작용 S = ∫L dt가 정지하는(작은 변화에 1차 변화가 0인) 경로가 실제 운동이며(해밀턴의 원리), 이 조건에서 오일러–라그랑주 방정식 d/dt(∂L/∂q̇) = ∂L/∂q가 나온다. 뉴턴 법칙과 같은 결과를 주지만, 줄의 장력·수직항력 같은 구속력을 계산할 필요가 없고 좌표를 자유롭게 바꿀 수 있다. L에 어떤 좌표가 없으면 그 짝 운동량이 보존된다. 로봇 팔, 인공위성 궤도, 양자역학과 입자물리의 표준 언어다.',
    terms: [
      { term: '라그랑지안', hanja: '', meaning: 'L = K − U(운동 에너지 − 위치 에너지). 좌표 q, 속도 q̇, 시간 t의 함수. 자유 낙하: L = ½mẏ² − mgy.', trap: '에너지(K + U)가 아니라 차이(K − U)다. 부호를 바꾸면 운동 방정식이 거꾸로 나온다.' },
      { term: '작용과 해밀턴의 원리', hanja: '作用 — 지을 작, 쓸 용', meaning: '작용 S = ∫L dt(단위 J·s). 처음과 끝 위치·시각을 고정하고 경로를 조금 바꿔도 S의 1차 변화가 0인 경로가 실제 경로(δS = 0).', trap: '"최소" 작용이라 부르지만 정확히는 정지(stationary)다. 긴 시간 동안의 진동에서는 S가 최소가 아니라 안장점일 수 있다.' },
      { term: '일반화 좌표', hanja: '一般化 — 한 일, 가지 반, 될 화', meaning: '계의 모양을 정하는 데 꼭 필요한 최소한의 변수. 진자는 x, y 두 개 대신 각도 θ 하나. 구슬이 철사를 따라 움직이면 철사 위 거리 s 하나.', trap: '좌표 개수 = 자유도. 줄이 늘어나지 않는다는 조건(구속)을 좌표 선택에 넣으면 장력이 식에서 사라진다.' },
      { term: '일반화 운동량과 순환 좌표', hanja: '循環 — 돌 순, 고리 환', meaning: 'p = ∂L/∂q̇. L에 q가 들어 있지 않으면(순환 좌표) 오일러–라그랑주 방정식에서 dp/dt = 0, 즉 p가 보존된다. x가 없으면 운동량 mẋ, 각도 φ가 없으면 각운동량 mr²φ̇.', trap: '어떤 좌표가 순환인지는 좌표 선택에 달려 있다. 같은 계도 극좌표에서는 각운동량 보존이 바로 보인다.' }
    ],
    history: [
      { when: '1744년', who: '피에르 모페르튀 (프랑스)', title: '"최소 작용"이라는 생각', body: '모페르튀는 빛과 물체의 운동이 모두 "작용"이라는 양을 가장 작게 하는 방향으로 일어난다고 주장했다. 자연은 낭비하지 않는다는 철학적 믿음에서 나온 주장이라 정확한 정의는 모호했지만, 운동을 "어떤 양을 가장 작게 하는 문제"로 보는 길을 처음 연 주장이었다.' },
      { when: '1772년', who: '조제프루이 라그랑주 (이탈리아 · 프랑스)', title: '세 천체 문제와 다섯 점', body: '라그랑주는 태양·행성·작은 천체 셋의 운동을 다루다가, 작은 천체가 두 큰 천체와 함께 모양을 유지하며 도는 특별한 위치 다섯 곳을 찾아냈다. 지금 라그랑주점 L1~L5라 부른다. 1906년 목성 궤도의 L4 근처에서 소행성 아킬레스가 발견되어 예측이 확인되었다.' },
      { when: '1834년', who: '윌리엄 로언 해밀턴 (아일랜드)', title: '해밀턴의 원리', body: '해밀턴은 빛의 경로를 다루던 방법을 역학에 옮겨, 운동 에너지에서 위치 에너지를 뺀 양을 시간에 대해 적분한 작용이 정지하는 경로가 실제 운동이라는 원리를 정리했다. 그리고 위치와 운동량을 짝으로 다루는 해밀턴 방정식을 세웠다. 이 형식이 백 년 뒤 양자역학의 바탕이 된다.' },
      { when: '1948년', who: '리처드 파인먼 (미국)', title: '모든 길을 다 더한다', body: '파인먼은 양자 세계의 입자가 가능한 모든 경로를 동시에 지나고, 각 경로가 작용 S에 따라 회전하는 화살표(복소수 e^(iS/ħ))를 보탠다는 경로 적분을 발표했다. 작용이 정지하는 경로 근처의 화살표들만 같은 방향이라 서로 보강되고, 나머지는 상쇄된다. 고전 역학의 최소 작용 원리가 왜 성립하는지에 대한 답이었다.' },
      { when: '지금', who: '우주 · 로봇 · 시뮬레이션', title: '에너지 두 개로 운동을 짠다', body: '제임스 웹 우주 망원경은 2022년부터 태양–지구 L2점 둘레를 돌며 관측한다. 관절이 여럿인 로봇 팔과 보행 로봇, 게임·영화의 물리 시뮬레이션은 각 관절 각도를 일반화 좌표로 삼아 라그랑지안에서 운동 방정식을 자동으로 만든다.', tag: '지금' },
      { when: '앞으로', who: '대학원 물리', title: '뇌터 정리', body: '라그랑지안이 시간을 옮겨도, 공간을 옮겨도, 돌려도 변하지 않으면 각각 에너지, 운동량, 각운동량이 보존된다. 대칭성과 보존 법칙을 잇는 이 정리가 입자물리 표준 모형의 설계 원리다.', tag: '앞으로' }
    ],
    principles: [
      { q: '작용이 정지하는 길', a: '처음 위치·시각과 끝 위치·시각을 고정하고, 그 사이 가능한 모든 경로에 대해 S = ∫(K − U)dt를 계산한다. 실제 경로는 조금 흔들어도 S가 1차로 변하지 않는 경로다. 던진 공의 경우 너무 높이 솟으면 위치 에너지가 커져 손해, 너무 낮게 가면 빨리 움직여야 해서 운동 에너지가 커져 손해 — 그 균형점이 포물선이다.', art: 'la-p-action' },
      { q: '오일러–라그랑주 방정식 = F = ma', a: 'δS = 0을 계산하면 d/dt(∂L/∂q̇) = ∂L/∂q. 용수철 L = ½mẋ² − ½kx²에 넣으면 ∂L/∂ẋ = mẋ, ∂L/∂x = −kx이므로 mẍ = −kx — 뉴턴의 운동 방정식이 그대로 나온다. 왼쪽은 운동량의 변화율, 오른쪽은 힘이다.', art: 'la-p-el' },
      { q: '편한 좌표 하나면 된다', a: '진자를 x, y로 쓰면 줄의 장력과 "줄 길이 일정" 조건을 따로 다뤄야 한다. 각도 θ 하나로 쓰면 L = ½mℓ²θ̇² + mgℓ cos θ이고, 바로 θ̈ = −(g/ℓ)sin θ가 나온다. 장력은 처음부터 식에 나타나지 않는다. 도르래, 빗면, 회전하는 고리 위 구슬도 마찬가지다.', art: 'la-p-coord' },
      { q: '빠진 좌표는 보존량을 준다', a: 'L이 어떤 좌표 q에 의존하지 않으면 ∂L/∂q = 0이라 p = ∂L/∂q̇가 일정하다. 던진 공의 L = ½m(ẋ² + ẏ²) − mgy에는 x가 없으므로 mẋ(수평 운동량)가 보존된다. 평면에서 중심력을 받는 물체를 극좌표로 쓰면 각도 φ가 빠져 각운동량 mr²φ̇가 보존된다.', art: 'la-p-cyclic' }
    ],
    funFacts: [
      { t: '태양과 지구 사이에는 두 천체의 중력과 원운동이 맞아떨어져 물체가 지구와 같은 주기로 태양을 도는 점들이 있다. 지구에서 태양 반대쪽으로 약 150만 km 떨어진 L2점에서는 태양·지구·달이 늘 한쪽에 있어, 차가운 그늘이 필요한 제임스 웹 우주 망원경이 거기서 관측한다.', art: 'la-f-lpoint' },
      { t: '진자의 주기가 진폭과 상관없다는 것은 작은 진폭에서만 맞다. 라그랑지안에서 나온 정확한 식 θ̈ = −(g/ℓ)sin θ를 풀면 진폭 90°에서는 주기가 약 18% 길고, 180°(거꾸로 선 채)에 가까워지면 끝없이 길어진다. 그래서 정밀한 진자시계는 아주 작게 흔들리도록 만든다.', art: 'la-f-pendulum' },
      { t: '진자 끝에 진자를 하나 더 단 이중 진자는 일반화 좌표 θ₁, θ₂ 두 개로 라그랑지안을 쓰면 운동 방정식이 쉽게 나온다. 그러나 그 방정식을 풀면 처음 각도가 아주 조금만 달라도 몇 초 뒤 전혀 다른 운동을 하는 혼돈(카오스)이 나타난다. 식은 간단해도 운동은 예측하기 어렵다.', art: 'la-f-double' }
    ]
  },

  derivation: [
    {
      title: '어떤 길의 작용이 정지할까',
      text: '0초와 2초에 높이 0인 길 y = a·t(2 − t) 중에서 작용 S가 정지하는 것은 a = □일 때다(m = 1 kg, g = 10 m/s²).',
      needs: ['vr', 'ec'],
      blank: { options: ['5', '10', '2', '0'], answer: 0, wrong: 'S(a) = (4a² − 40a)/3 → dS/da = (8a − 40)/3 = 0.' },
      tex: 'S(a) = \\int_0^2 \\Big[\\tfrac{1}{2}\\dot y^2 - g y\\Big] dt = \\frac{4a^2}{3} - \\frac{40a}{3}, \\quad \\frac{dS}{da} = 0 \\Rightarrow a = 5 = \\frac{g}{2}',
      why: 'a를 바꿔 보자. a가 크면 높이 솟아 위치 에너지(−gy 항)를 많이 깎지만 그만큼 빨리 움직여야 해서 운동 에너지 항이 a²으로 커진다. 두 효과가 균형을 이루는 a = 5에서 S가 가장 작고, 이때 y = 5t(2 − t)는 정확히 g = 10인 자유 낙하 포물선이다. 그래프의 바닥에서는 a를 조금 바꿔도 S가 거의 변하지 않는다 — 이것이 "정지"다.',
      ex: 'a = 5: S = (100 − 200)/3 ≈ −33.3 J·s. a = 4나 6: S = −32 J·s로 조금 크다.',
      exTex: 'S(5) = -\\frac{100}{3} \\approx -33.3, \\quad S(4) = S(6) = -32',
      graph: {
        x: [0, 10], y: [-36, 4], xt: [0, 2, 4, 6, 8, 10], yt: [-30, -20, -10, 0], xl: '경로의 높이 계수 a', yl: '작용 S (J·s)',
        slider: { label: '경로 a', min: 0, max: 10, step: 0.5, def: 3, fmt: v => v.toFixed(1) },
        items: a => [
          { fn: x => S(x), c: 'brand', w: 2.4 },
          { seg: [[5, -36], [5, 4]], c: 'good', w: 1.2, dash: true },
          { text: [5.2, -34.5], t: '실제 경로 a = 5', c: 'good', anchor: 'start' },
          { pt: [a, S(a)], c: 'bad', label: `S = ${r2(S(a))}`, pos: a < 5 ? 'sw' : 'se' }
        ],
        info: a => `a = ${a.toFixed(1)}: 꼭대기 높이 ${r2(a)} m, S = (4·${r2(a * a)} − 40·${a.toFixed(1)})/3 = <b>${r2(S(a))} J·s</b>${Math.abs(a - 5) < 1e-9 ? ' — <b>정지점</b>' : ''}`,
        caption: '파랑: 시험 경로들의 작용. 초록 점선: 실제 운동(g/2 = 5).'
      }
    },
    {
      title: '오일러–라그랑주 방정식에서 운동 방정식으로',
      text: '용수철 L = ½mẋ² − ½kx²에서 ∂L/∂x = □이므로 mẍ = −kx이다.',
      needs: ['vr'],
      blank: { options: ['−kx', 'kx', 'mẋ', '−½kx²'], answer: 0, wrong: '−½kx²을 x로 미분.' },
      tex: '\\frac{\\partial L}{\\partial \\dot x} = m\\dot x, \\quad \\frac{\\partial L}{\\partial x} = -kx \\;\\Rightarrow\\; \\frac{d}{dt}(m\\dot x) = -kx \\;\\Rightarrow\\; x = A\\cos\\!\\left(\\sqrt{k/m}\\, t\\right)',
      why: '용수철 상수 k를 바꿔 보자(m = 1 kg, 처음 0.2 m 당겼다 놓음). 오일러–라그랑주 방정식이 준 mẍ = −kx의 해는 각진동수 √(k/m)인 코사인이다. k를 4배로 하면 진동이 2배 빨라진다. 힘을 그리지 않고 에너지 두 식(½mẋ², ½kx²)만으로 같은 결과를 얻었다.',
      ex: 'k = 200 N/m, m = 2 kg: ω = √100 = 10 rad/s, 주기 2π/10 ≈ 0.63 s.',
      exTex: '\\omega = \\sqrt{\\frac{200}{2}} = 10\\,\\text{rad/s}',
      graph: {
        x: [0, 6], y: [-0.25, 0.25], xt: [0, 1, 2, 3, 4, 5, 6], yt: [-0.2, -0.1, 0, 0.1, 0.2], xl: '시간 t (s)', yl: 'x (m)',
        slider: { label: '용수철 상수 k', min: 1, max: 25, step: 1, def: 4, fmt: v => v + ' N/m' },
        items: k => [
          { fn: t => 0.2 * Math.cos(Math.sqrt(k) * t), c: 'brand', w: 2.2 },
          { pt: [TAU / Math.sqrt(k), 0.2], c: 'bad', label: `T = ${r2(TAU / Math.sqrt(k))} s`, pos: 'ne' }
        ],
        info: k => `k = ${k} N/m: ω = √${k} = <b>${r2(Math.sqrt(k))} rad/s</b>, 주기 <b>${r2(TAU / Math.sqrt(k))} s</b>`,
        caption: 'm = 1 kg, 처음 x = 0.2 m에서 놓음. 빨간 점: 한 주기 뒤.'
      }
    },
    {
      title: '진자: 각도 하나로',
      text: '진자를 각도 θ로 쓰면 L = ½mℓ²θ̇² + mgℓ cos θ이고, 운동 방정식은 θ̈ = −(g/ℓ) × □이다.',
      needs: ['rt'],
      blank: { options: ['sin θ', 'θ', 'cos θ', 'tan θ'], answer: 0, wrong: 'mgℓ cos θ를 θ로 미분하면 −mgℓ sin θ.' },
      tex: 'mℓ^2\\ddot\\theta = -mg\\ell\\sin\\theta \\;\\Rightarrow\\; T = 2\\pi\\sqrt{\\frac{\\ell}{g}} \\times \\frac{1}{\\text{AGM}\\big(1, \\cos(\\theta_0/2)\\big)}',
      why: '진폭 θ₀를 키워 보자. 작은 각도에서는 sin θ ≈ θ라 단진동이 되고 주기는 2π√(ℓ/g)로 진폭과 무관하다. 진폭이 커지면 복원력 sin θ가 θ보다 작아 되돌아오는 데 오래 걸려 주기가 길어진다 — 90°에서 약 1.18배. 이 정확한 주기는 산술–기하 평균(AGM)으로 빠르게 계산할 수 있다. 줄의 장력은 한 번도 나오지 않았다.',
      ex: 'ℓ = 1 m: 작은 진폭 T₀ ≈ 2.01 s, 진폭 60°: T ≈ 2.01 × 1.07 ≈ 2.15 s.',
      exTex: 'T_0 = 2\\pi\\sqrt{\\frac{1}{9.8}} \\approx 2.01\\,\\text{s}',
      graph: {
        x: [0, 160], y: [0.95, 2.2], xt: [0, 30, 60, 90, 120, 150], yt: [1, 1.25, 1.5, 1.75, 2], xl: '진폭 θ₀ (°)', yl: 'T / T₀',
        slider: { label: '진폭 θ₀', min: 5, max: 160, step: 5, def: 60, fmt: v => v + '°' },
        items: th => [
          { fn: x => (x < 1 ? 1 : ratio(x)), c: 'brand', w: 2.4 },
          { seg: [[0, 1], [160, 1]], c: 'faint', w: 1.2, dash: true },
          { text: [95, 1.1], t: '작은 진폭 근사', c: 'ink', anchor: 'start' },
          { pt: [th, ratio(th)], c: 'bad', label: `×${r2(ratio(th))}`, pos: 'nw' }
        ],
        info: th => `θ₀ = ${th}°: T/T₀ = <b>${r2(ratio(th))}</b> → ℓ = 1 m이면 T ≈ <b>${r2(2.007 * ratio(th))} s</b>`,
        caption: '파랑: θ̈ = −(g/ℓ)sin θ의 정확한 주기, 회색 점선: 단진동 근사(진폭과 무관).'
      }
    },
    {
      title: '빠진 좌표 → 보존량',
      text: '던진 공의 L = ½m(ẋ² + ẏ²) − mgy에는 x가 없으므로 ∂L/∂ẋ = □가 보존된다.',
      needs: ['ec'],
      blank: { options: ['mẋ', 'mẏ', '½mẋ²', 'mgy'], answer: 0, wrong: 'p = ∂L/∂ẋ, dp/dt = ∂L/∂x = 0.' },
      tex: '\\frac{\\partial L}{\\partial x} = 0 \\;\\Rightarrow\\; \\frac{d}{dt}\\left(\\frac{\\partial L}{\\partial \\dot x}\\right) = \\frac{d}{dt}(m\\dot x) = 0',
      why: '공을 (6, 8) m/s로 던지고 시간을 흘려 보자. 0.2초마다 찍은 점들이 가로로 똑같은 간격(1.2 m)으로 늘어선다 — 수평 속도와 수평 운동량이 일정하다는 뜻이다. 라그랑지안에서 x가 빠졌다는 것은 "실험 전체를 옆으로 옮겨도 법칙이 같다"는 대칭이고, 그 대가로 수평 운동량이 보존된다. y는 L에 들어 있어(위치 에너지) 세로 운동량은 변한다.',
      ex: '1.0초 뒤: x = 6 m, y = 8 − 4.9 = 3.1 m, ẋ = 6 m/s 그대로, ẏ = 8 − 9.8 = −1.8 m/s.',
      exTex: '\\dot x = 6\\,\\text{m/s} = \\text{일정}',
      graph: {
        x: [0, 10.5], y: [0, 3.8], xt: [0, 2, 4, 6, 8, 10], yt: [0, 1, 2, 3], xl: 'x (m)', yl: 'y (m)',
        slider: { label: '시간 t', min: 0, max: 1.6, step: 0.1, def: 1, fmt: v => v.toFixed(1) + ' s' },
        items: t => { const out = [{ fn: x => { const s = x / VX; const y = VY * s - g / 2 * s * s; return y < 0 ? NaN : y; }, c: 'faint', w: 1.2, dash: true }]; for (let k = 0; k <= Math.round(t * 5); k++) { const s = k * 0.2; out.push({ pt: [VX * s, VY * s - g / 2 * s * s], c: 'brand', label: '' }); } const y = VY * t - g / 2 * t * t; out.push({ pt: [VX * t, y], c: 'bad', label: `ẋ = 6`, pos: 'ne' }); out.push({ seg: [[VX * t, Math.max(0, y)], [VX * t + 1.2, Math.max(0, y)]], c: 'warn', w: 2 }); return out; },
        info: t => `t = ${t.toFixed(1)} s: x = <b>${r2(VX * t)} m</b>, y = ${r2(VY * t - g / 2 * t * t)} m, ẋ = <b>6 m/s</b>(일정), ẏ = ${r2(VY - g * t)} m/s`,
        caption: '파란 점: 0.2초마다의 위치(가로 간격이 일정). 주황: 수평 속도 방향.'
      }
    }
  ],
  insight: '라그랑지안 L = K − U를 만들고, 처음과 끝을 고정한 모든 경로 가운데 작용 S = ∫L dt가 정지하는 경로를 고르면 실제 운동이다(δS = 0). 그 조건이 오일러–라그랑주 방정식 d/dt(∂L/∂q̇) = ∂L/∂q이며 뉴턴의 F = ma와 같은 결과를 준다. 장점은 좌표를 마음대로 고를 수 있다는 것 — 진자는 θ 하나, 도르래는 줄 길이 하나로 쓰면 장력 같은 구속력이 식에서 사라진다. 또 L에 빠진 좌표가 있으면 그 짝 운동량이 보존되어, 대칭과 보존 법칙(뇌터 정리)으로 이어진다.',

  examples: [
    {
      tag: '자유 낙하', title: '가장 간단한 라그랑지안',
      problem: '높이 y에 있는 질량 m인 물체의 라그랑지안을 쓰고 운동 방정식을 구하라.',
      steps: [
        { text: 'K = ½mẏ², U = mgy → L = ½mẏ² − mgy.' },
        { text: '∂L/∂ẏ = mẏ, ∂L/∂y = −mg.' },
        { text: 'd/dt(mẏ) = −mg → ÿ = −g.' }
      ],
      answer: 'ÿ = −g',
      tip: '질량 m이 양변에서 지워진다 — 모든 물체가 같이 떨어진다는 갈릴레이의 결론이 식에서 바로 보인다.'
    },
    {
      tag: '용수철', title: '진동수 구하기',
      problem: '질량 2 kg, 용수철 상수 200 N/m인 진동자의 라그랑지안으로 각진동수와 주기를 구하라.',
      steps: [
        { text: 'L = ½(2)ẋ² − ½(200)x² = ẋ² − 100x².' },
        { text: '∂L/∂ẋ = 2ẋ, ∂L/∂x = −200x → 2ẍ = −200x → ẍ = −100x.' },
        { text: 'ω = √100 = 10 rad/s, T = 2π/10 ≈ 0.63 s.' }
      ],
      answer: 'ω = 10 rad/s, T ≈ 0.63 s',
      tip: 'ẍ = −ω²x 꼴이 나오면 ω를 바로 읽는다.'
    },
    {
      tag: '일반화 좌표', title: '장력 없이 도르래 풀기',
      problem: '도르래(질량 무시)에 걸린 줄 양 끝에 3 kg과 2 kg이 매달려 있다(애트우드 기계). 가속도를 구하라.',
      steps: [
        { text: '무거운 쪽이 내려간 거리 x 하나로 충분: 가벼운 쪽은 x만큼 올라간다.' },
        { text: 'L = ½(3 + 2)ẋ² + 3gx − 2gx = ½ · 5ẋ² + gx.' },
        { text: '5ẍ = g → ẍ = 9.8/5 = 1.96 m/s².' }
      ],
      answer: '1.96 m/s²',
      tip: '뉴턴 방식이라면 줄의 장력 T를 미지수로 두고 식 두 개를 연립해야 한다. 라그랑지안에서는 T가 처음부터 없다.'
    },
    {
      tag: '빗면', title: '빗면을 미끄러지는 블록',
      problem: '경사각 30°인 마찰 없는 빗면을 따라 미끄러지는 블록의 가속도를, 빗면을 따라 내려간 거리 s를 좌표로 구하라.',
      steps: [
        { text: 'K = ½mṡ², 높이는 s sin 30°만큼 낮아지므로 U = −mgs sin 30°.' },
        { text: 'L = ½mṡ² + mgs sin 30°.' },
        { text: 'mṡ̈ = mg sin 30° → s̈ = 9.8 × 0.5 = 4.9 m/s².' }
      ],
      answer: '4.9 m/s²',
      tip: '수직항력은 빗면에 수직이라 s 방향으로 일을 하지 않아 식에 안 나온다. 구속력이 사라지는 이유다.'
    }
  ],

  problems: [
    {
      level: 1, step: 1, unit: 'J', answer: 30, tol: 0,
      gen: R => { const [K, U] = R.pick([[50, 20], [12, 30], [8, 8], [100, 35], [25, 40]]); return { text: `어느 순간 운동 에너지가 ${K} J, 위치 에너지가 ${U} J이다. 라그랑지안 L은 몇 J인가?`, answer: K - U, hints: ['L = K − U', '더하는 것이 아니라 뺀다', `${K} − ${U}`], solution: `${K - U} J` }; },
      text: '어느 순간 운동 에너지가 50 J, 위치 에너지가 20 J이다. 라그랑지안 L은 몇 J인가?',
      hints: ['L = K − U', '더하는 것이 아니라 뺀다', '50 − 20'],
      solution: '30 J'
    },
    {
      level: 1, step: 1, unit: '', tol: 0, choices: ['작용 S의 1차 변화가 0이 되는 경로', '에너지 K + U가 가장 작은 경로', '걸리는 시간이 가장 짧은 경로', '거리가 가장 짧은 경로'], answer: 0,
      text: '해밀턴의 원리에서 실제로 일어나는 운동 경로는?',
      hints: ['처음과 끝 위치·시각을 고정', 'S = ∫(K − U)dt', '조금 흔들어도 S가 1차로 변하지 않는다'],
      solution: '작용 S의 1차 변화가 0이 되는 경로'
    },
    {
      level: 1, step: 2, unit: 'rad/s', answer: 10, tol: 0.01,
      gen: R => { const [k, m] = R.pick([[200, 2], [50, 2], [90, 10], [400, 4], [18, 2]]); const v = r2(Math.sqrt(k / m)); return { text: `라그랑지안 L = ½(${m})ẋ² − ½(${k})x²인 진동자의 각진동수는 몇 rad/s인가?`, answer: v, hints: ['오일러–라그랑주: mẍ = −kx', `ẍ = −(${k}/${m})x`, `ω = √${r2(k / m)}`], solution: `${v} rad/s` }; },
      text: '라그랑지안 L = ½(2)ẋ² − ½(200)x²인 진동자의 각진동수는 몇 rad/s인가?',
      hints: ['오일러–라그랑주: mẍ = −kx', 'ẍ = −(200/2)x', 'ω = √100'],
      solution: '10 rad/s'
    },
    {
      level: 2, step: 2, unit: 'm/s²', answer: -1.6, tol: 0.01,
      gen: R => { const [m, k, x] = R.pick([[0.5, 8, 0.1], [2, 50, 0.2], [1, 30, -0.05], [4, 100, 0.08], [0.2, 5, -0.1]]); const v = r2(-k * x / m); return { text: `L = ½(${m})ẋ² − ½(${k})x²일 때 x = ${x} m인 순간의 가속도 ẍ는 몇 m/s²인가?`, answer: v, hints: ['∂L/∂ẋ = mẋ, ∂L/∂x = −kx', 'ẍ = −kx/m', `−${k} × ${x} ÷ ${m}`], solution: `${v} m/s²` }; },
      text: 'L = ½(0.5)ẋ² − ½(8)x²일 때 x = 0.1 m인 순간의 가속도 ẍ는 몇 m/s²인가?',
      hints: ['∂L/∂ẋ = mẋ, ∂L/∂x = −kx', 'ẍ = −kx/m', '−8 × 0.1 ÷ 0.5'],
      solution: '−1.6 m/s²'
    },
    {
      level: 2, step: 3, unit: 's', answer: 2.01, tol: 0.01,
      gen: R => { const l = R.pick([1, 0.5, 2, 0.25, 4]); const v = r2(TAU * Math.sqrt(l / g)); return { text: `길이 ${l} m인 진자의 라그랑지안 L = ½mℓ²θ̇² + mgℓ cos θ에서, 작은 진폭(sin θ ≈ θ)일 때의 주기는 몇 초인가? (g = 9.8, 소수 둘째 자리)`, answer: v, hints: ['θ̈ = −(g/ℓ)sin θ ≈ −(g/ℓ)θ', `ω = √(9.8/${l})`, 'T = 2π/ω'], solution: `${v} s` }; },
      text: '길이 1 m인 진자의 라그랑지안 L = ½mℓ²θ̇² + mgℓ cos θ에서, 작은 진폭(sin θ ≈ θ)일 때의 주기는 몇 초인가? (g = 9.8, 소수 둘째 자리)',
      hints: ['θ̈ = −(g/ℓ)sin θ ≈ −(g/ℓ)θ', 'ω = √(9.8/1)', 'T = 2π/ω'],
      solution: '2.01 s'
    },
    {
      level: 2, step: 3, unit: 'm/s²', answer: 1.96, tol: 0.01,
      gen: R => { const [a, b] = R.pick([[3, 2], [5, 3], [4, 1], [6, 4], [7, 3]]); const v = r2((a - b) * g / (a + b)); return { text: `가벼운 도르래에 ${a} kg과 ${b} kg이 매달려 있다. 무거운 쪽이 내려간 거리 x를 좌표로 라그랑지안을 써서 가속도를 구하라. (g = 9.8, 소수 둘째 자리)`, answer: v, hints: [`L = ½(${a} + ${b})ẋ² + (${a} − ${b})gx`, `(${a + b})ẍ = ${a - b} × 9.8`, `ẍ = ${r2((a - b) * g)} ÷ ${a + b}`], solution: `${v} m/s²` }; },
      text: '가벼운 도르래에 3 kg과 2 kg이 매달려 있다. 무거운 쪽이 내려간 거리 x를 좌표로 라그랑지안을 써서 가속도를 구하라. (g = 9.8, 소수 둘째 자리)',
      hints: ['L = ½(3 + 2)ẋ² + (3 − 2)gx', '5ẍ = 1 × 9.8', 'ẍ = 9.8 ÷ 5'],
      solution: '1.96 m/s²'
    },
    {
      level: 3, step: 4, unit: 'rad/s', answer: 16, tol: 0.01,
      gen: R => { const [r1_, w1, r2_] = R.pick([[0.5, 4, 0.25], [1, 2, 0.5], [0.8, 3, 0.4], [0.6, 5, 0.3], [1.2, 1, 0.4]]); const v = r2(w1 * (r1_ / r2_) * (r1_ / r2_)); return { text: `매끄러운 탁자 위 구멍을 지나는 줄에 매단 공이 반지름 ${r1_} m, 각속도 ${w1} rad/s로 돈다. 줄을 아래로 당겨 반지름을 ${r2_} m로 줄이면 각속도는? (L = ½m(ṙ² + r²φ̇²) − U(r))`, answer: v, hints: ['φ가 L에 없다 → p_φ = mr²φ̇ 보존', `r₁²φ̇₁ = r₂²φ̇₂`, `${w1} × (${r1_}/${r2_})²`], solution: `${v} rad/s` }; },
      text: '매끄러운 탁자 위 구멍을 지나는 줄에 매단 공이 반지름 0.5 m, 각속도 4 rad/s로 돈다. 줄을 아래로 당겨 반지름을 0.25 m로 줄이면 각속도는? (L = ½m(ṙ² + r²φ̇²) − U(r))',
      hints: ['φ가 L에 없다 → p_φ = mr²φ̇ 보존', 'r₁²φ̇₁ = r₂²φ̇₂', '4 × (0.5/0.25)²'],
      solution: '16 rad/s'
    },
    {
      level: 3, step: 1, unit: 'J·s', answer: -32, tol: 0.01,
      gen: R => { const a = R.pick([4, 6, 3, 7, 2.5]); const v = r2(S(a)); return { text: `m = 1 kg, g = 10 m/s²에서 0초와 2초에 높이 0인 시험 경로 y = ${a}·t(2 − t)의 작용 S(a) = (4a² − 40a)/3은 몇 J·s인가? (소수 둘째 자리)`, answer: v, hints: ['S(a) = (4a² − 40a)/3', `4 × ${r2(a * a)} − 40 × ${a}`, '÷ 3'], solution: `${v} J·s (실제 경로 a = 5의 −33.33보다 크다)` }; },
      text: 'm = 1 kg, g = 10 m/s²에서 0초와 2초에 높이 0인 시험 경로 y = 4·t(2 − t)의 작용 S(a) = (4a² − 40a)/3은 몇 J·s인가? (소수 둘째 자리)',
      hints: ['S(a) = (4a² − 40a)/3', '4 × 16 − 40 × 4', '÷ 3'],
      solution: '−32 J·s (실제 경로 a = 5의 −33.33보다 크다)'
    },
    {
      level: 3, step: 3, unit: '', tol: 0, choices: ['장력·수직항력 같은 구속력을 구하지 않아도 된다', '마찰이 있는 운동을 더 쉽게 다룬다', '뉴턴 법칙과 다른 답을 준다', '좌표를 반드시 x, y, z로 써야 한다'], answer: 0,
      text: '진자·도르래 문제에서 뉴턴 방식보다 라그랑지안 방식이 편한 가장 큰 이유는?',
      hints: ['일반화 좌표 θ 하나, x 하나', '구속 조건이 좌표 선택에 들어간다', '일을 하지 않는 힘은 식에 안 나온다'],
      solution: '장력·수직항력 같은 구속력을 구하지 않아도 된다'
    },
    {
      level: 4, step: 3, unit: 'm/s²', answer: 0.78, tol: 0.01,
      passage: '엘리베이터는 승강기(질량 m₁)와 평형추(질량 m₂)를 줄로 이어 꼭대기의 도르래(쉬브)에 건다. 쉬브도 돌기 때문에 운동 에너지 ½Iω² = ½(I/r²)ẋ²을 가진다(r: 쉬브 반지름, ẋ: 줄의 속력). 승강기가 내려간 거리 x를 좌표로 쓰면 L = ½(m₁ + m₂ + I/r²)ẋ² + (m₁ − m₂)gx이고, 줄의 장력은 계산할 필요가 없다. 모터를 끊었을 때(브레이크 없이) 가속도를 구한다.',
      gen: R => { const [m1, m2, Ie] = R.pick([[1200, 1000, 300], [1500, 1200, 300], [1000, 900, 100], [800, 600, 200], [1300, 1000, 200]]); const v = r2(atw(m1, m2, Ie)); return { text: `승강기 ${m1} kg, 평형추 ${m2} kg, 쉬브의 I/r² = ${Ie} kg일 때 승강기의 가속도는 몇 m/s²인가? (g = 9.8, 소수 둘째 자리)`, answer: v, hints: ['(m₁ + m₂ + I/r²)ẍ = (m₁ − m₂)g', `${m1 + m2 + Ie} ẍ = ${m1 - m2} × 9.8`, `ẍ = ${r2((m1 - m2) * g)} ÷ ${m1 + m2 + Ie}`], solution: `${v} m/s²` }; },
      text: '승강기 1200 kg, 평형추 1000 kg, 쉬브의 I/r² = 300 kg일 때 승강기의 가속도는 몇 m/s²인가? (g = 9.8, 소수 둘째 자리)',
      hints: ['(m₁ + m₂ + I/r²)ẍ = (m₁ − m₂)g', '2500 ẍ = 200 × 9.8', 'ẍ = 1960 ÷ 2500'],
      solution: '0.78 m/s²'
    }
  ],

  application: {
    title: '회전 그네 놀이기구의 회전 속도',
    sim: 'plot',
    story: '놀이공원의 회전 그네는 가운데 기둥이 돌면 길이 5 m인 줄에 매달린 의자가 바깥으로 들려 올라간다. 축과 함께 각속도 Ω로 도는 의자를 줄의 각도 θ 하나로 쓰면 L = ½mℓ²(θ̇² + Ω² sin²θ) + mgℓ cos θ이고, 의자가 일정한 각도로 떠 있는 평형(θ̇ = 0, θ̈ = 0)은 ∂L/∂θ = 0에서 cos θ = g/(ℓΩ²)이다. 하늘을 나는 느낌을 주려면 줄이 40° 이상 들려야 하고, 승객이 느끼는 힘(1/cos θ배의 무게)이 2배를 넘지 않게 60° 이하로 유지해야 한다. 회전 속도(분당 회전수)를 얼마로 할까?',
    tex: '\\frac{\\partial L}{\\partial \\theta} = m\\ell^2\\Omega^2 \\sin\\theta\\cos\\theta - mg\\ell\\sin\\theta = 0 \\;\\Rightarrow\\; \\cos\\theta = \\frac{g}{\\ell\\Omega^2}, \\qquad 40^\\circ \\le \\theta \\le 60^\\circ',
    assumption: '줄이 회전축 바로 위에 매달려 있다고 보았다(실제 놀이기구는 줄이 축에서 몇 m 떨어진 팔 끝에 달려 있어 각도가 더 커진다). 공기 저항과 줄의 무게는 무시했다. 40°와 60°는 이 예에서 정한 기준이다.',
    plot: {
      label: '회전 속도', unit: 'rpm', min: 10, max: 25, step: 0.1, def: 13,
      xTicks: [10, 13, 16, 19, 22, 25], xFmt: t => String(t), yMax: 80, yLabel: '줄의 각도 θ (°)',
      f: rpm => theta(rpm),
      good: rpm => ok(rpm),
      lines: [{ y: THMIN, label: '최소 40°' }, { y: THMAX, label: '최대 60°' }],
      result: rpm => ({ info: `${rpm.toFixed(1)} rpm: Ω = ${r2(Om(rpm))} rad/s, cos θ = 9.8 ÷ (5 × ${r2(Om(rpm) * Om(rpm))}) → θ = <b>${r1(theta(rpm))}°</b>, 느끼는 힘 <b>${r2(theta(rpm) > 0 ? 1 / Math.cos(theta(rpm) * D) : 1)}배</b>`, text: theta(rpm) < THMIN - 1e-9 ? '의자가 덜 들린다 — 밋밋하다' : (theta(rpm) > THMAX + 1e-9 ? '너무 세다 — 승객이 무게의 2배 넘게 느낀다' : '날아오르면서도 안전하다!'), ok: ok(rpm) })
    },
    problem: {
      unit: '°', answer: 51.8, tol: 0.1, step: 3, needs: ['rt'],
      gen: R => { const rpm = R.pick([17, 16, 18, 15.5, 18.5]); const v = r1(theta(rpm)); return { text: `회전 그네를 ${rpm} rpm으로 돌리면 줄의 각도 θ는 몇 도인가? (ℓ = 5 m, g = 9.8, 소수 첫째 자리)`, answer: v, hints: ['Ω = rpm × 2π ÷ 60', `Ω = ${r2(Om(rpm))} rad/s`, 'cos θ = g/(ℓΩ²)'], solution: `${v}°` }; },
      text: '회전 그네를 17 rpm으로 돌리면 줄의 각도 θ는 몇 도인가? (ℓ = 5 m, g = 9.8, 소수 첫째 자리)',
      hints: ['Ω = rpm × 2π ÷ 60', 'Ω = 1.78 rad/s', 'cos θ = g/(ℓΩ²)'],
      solution: '51.8°'
    },
    cases: [
      { title: '기계와 로봇', body: '관절이 여럿인 로봇 팔, 보행 로봇, 크레인의 흔들림 제어, 자동차 서스펜션 설계에서 관절 각도로 라그랑지안을 쓴다.' },
      { title: '우주', body: '라그랑주점에 놓인 우주 망원경, 인공위성 궤도 설계, 소행성의 장기 궤도 계산.' },
      { title: '현대 물리', body: '양자역학의 경로 적분, 입자물리 표준 모형, 일반 상대성 이론의 장 방정식이 모두 작용 원리에서 나온다.' }
    ],
    conclusion: '40° 조건: cos θ ≤ cos 40° → Ω² ≥ 9.8/(5 × 0.766) → Ω ≥ 1.600 rad/s ≈ 15.3 rpm. 60° 조건: Ω² ≤ 9.8/(5 × 0.5) → Ω ≤ 1.980 rad/s ≈ 18.9 rpm. 0.1 rpm 단위로 15.3~18.9 rpm. 각도 θ 하나만 좌표로 잡았기 때문에 줄의 장력을 한 번도 구하지 않고 평형 각도를 얻었다. 또 Ω² < g/ℓ(약 13.4 rpm 미만)이면 θ = 0만 평형이라 의자가 들리지 않는다는 것도 같은 식에서 나온다.'
  },

  next: [
    { level: '대학원', title: '뇌터 정리', why: '라그랑지안의 대칭(시간·공간 이동, 회전)이 에너지·운동량·각운동량 보존을 낳는다.' },
    { level: '대학원', title: '디랙 방정식', why: '상대론적 양자역학도 라그랑지안 밀도와 작용 원리로 쓴다.' }
  ]
  };
})();
