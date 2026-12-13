// 단원 콘텐츠: 고등 수학 — 이차곡선 (포물선·타원·쌍곡선)
window.UNITS = window.UNITS || {};
window.UNITS['conic-sections'] = (function () {
  const r1 = v => Math.round(v * 10) / 10;
  const r2 = v => Math.round(v * 100) / 100;
  // 점 목록을 꺾은선(seg)으로 — 범위 밖 구간은 끊는다
  const XR = [-6.3, 6.3], YR = [-4, 4];
  const poly = (pts, c, w, dash, xr, yr) => {
    const X = xr || XR, Y = yr || YR, inn = p => p && isFinite(p[0]) && isFinite(p[1]) && p[0] >= X[0] && p[0] <= X[1] && p[1] >= Y[0] && p[1] <= Y[1];
    const out = [];
    for (let i = 0; i + 1 < pts.length; i++) if (inn(pts[i]) && inn(pts[i + 1])) out.push({ seg: [pts[i], pts[i + 1]], c, w: w || 2.2, dash });
    return out;
  };
  const N = 90;
  const ellipse = (a, b, c, w) => poly(Array.from({ length: N + 1 }, (_, i) => { const t = i / N * 2 * Math.PI; return [a * Math.cos(t), b * Math.sin(t)]; }), c, w);
  const hyper = (a, b, c, w) => [1, -1].flatMap(s => poly(Array.from({ length: N + 1 }, (_, i) => { const u = -2.4 + i / N * 4.8; return [s * a * Math.cosh(u), b * Math.sinh(u)]; }), c, w));
  // 유도 4: 초점 원점, 준선 x = −2 — r = 2e / (1 − e cos θ)
  const XR4 = [-3.5, 8.5], YR4 = [-3.8, 3.8];
  const conicPts = e => Array.from({ length: 241 }, (_, i) => { const t = i / 240 * 2 * Math.PI, den = 1 - e * Math.cos(t); if (den <= 1e-6) return null; const r = 2 * e / den; return [r * Math.cos(t), r * Math.sin(t)]; });
  // 적용: 반사경 b = 6 cm, 결석 깊이 10 cm 이상, 반사경 깊이 a ≤ 13 cm
  const B = 6, DEPTH = 10, AMAX = 13;
  const cOf = a => (a > B ? Math.sqrt(a * a - B * B) : 0);
  const ok = a => cOf(a) >= DEPTH - 1e-9 && a <= AMAX + 1e-9;
  return {
  id: 'conic-sections',
  subject: 'math',
  level: 'high',
  title: '이차곡선 (포물선·타원·쌍곡선)',
  summaryTex: 'x^2 = 4py, \\qquad \\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1 \\; (c^2 = a^2 - b^2), \\qquad \\frac{x^2}{a^2} - \\frac{y^2}{b^2} = 1 \\; (c^2 = a^2 + b^2)',
  style: 'sketch',
  question: {
    title: '몸을 가르지 않고 콩팥 속 돌을 어떻게 깨뜨릴까?',
    body: '1980년 독일 뮌헨에서 콩팥 결석 환자를 수술하지 않고 몸 밖에서 쏜 충격파로 치료하기 시작했다. 장치의 핵심은 물을 채운 타원 모양 반사경이다. 반사경 안의 한 점에서 불꽃을 터뜨리면 사방으로 퍼진 충격파가 반사경에 부딪혀 모두 다른 한 점으로 모인다. 결석을 그 점에 맞춰 두면, 피부와 근육은 넓게 퍼진 약한 파만 지나가고 돌에서만 파가 겹쳐 세진다. 타원은 왜 한 점에서 나간 것을 정확히 다른 한 점에 모을까? 답은 "두 점까지 거리의 합이 일정한 곡선"이라는 타원의 정의에 있다.',
    art: 'qc-intro',
    artCaption: '타원의 한 초점 F₁에서 퍼진 충격파는 반사경에 맞고 모두 다른 초점 F₂(결석)로 모인다. 어느 길로 가도 거리의 합이 같아 동시에 도착한다.'
  },

  prerequisites: [
    {
      id: 'cr', title: '원의 방정식', level: '고등', unitId: 'circle-equation',
      why: '원리 2·3: 원은 "한 점까지 거리가 일정", 타원은 "두 점까지 거리의 합이 일정", 쌍곡선은 "차가 일정"한 점들이다. 거리 조건을 식으로 바꾸는 방법이 원의 방정식과 같다.',
      refresher: '중심 (a, b), 반지름 r인 원: (x − a)² + (y − b)² = r². 일반형은 완전제곱해서 중심과 반지름을 읽는다.',
      tex: '(x - a)^2 + (y - b)^2 = r^2',
      check: { q: 'x² + y² − 4x − 5 = 0의 반지름은?', options: ['3', '5', '9', '√5'], answer: 0, explain: '' }
    },
    {
      id: 'tr', title: '도형의 이동', level: '고등', unitId: 'transformations',
      why: '예제 4: 중심이 원점이 아닌 이차곡선은 원점에 있는 표준형을 평행이동한 것이다. x 대신 x − m, y 대신 y − n을 넣는다.',
      refresher: '도형 f(x, y) = 0을 x축으로 m, y축으로 n만큼 옮기면 f(x − m, y − n) = 0.',
      tex: 'f(x, y) = 0 \\rightarrow f(x - m,\\, y - n) = 0',
      check: { q: 'x²/9 + y²/4 = 1을 x축으로 2만큼 옮기면 중심은?', options: ['(2, 0)', '(−2, 0)', '(0, 2)', '(9, 4)'], answer: 0, explain: '' }
    },
    {
      id: 'qf', title: '이차함수와 그래프', level: '중등', unitId: 'quadratic-function',
      why: '원리 1·유도 1: y = ax²의 그래프가 포물선이다. x² = 4py로 쓰면 a = 1/(4p)이고, 초점과 준선이 p로 정해진다.',
      refresher: 'y = ax²은 원점이 꼭짓점이고 y축에 대칭. a가 클수록 폭이 좁다.',
      tex: 'y = ax^2',
      check: { q: 'y = x²/8을 x² = 4py 꼴로 쓰면 p는?', options: ['2', '8', '4', '1/8'], answer: 0, explain: '' }
    },
    {
      id: 'le', title: '직선의 방정식과 거리', level: '고등', unitId: 'line-equation',
      why: '원리 1·4: 포물선과 이심률의 정의에는 "점에서 준선(직선)까지의 거리"가 들어간다. 준선이 x = −p처럼 축에 나란하면 거리는 |x + p|로 간단해진다.',
      refresher: '점 (x₁, y₁)에서 직선 x = k까지 거리 = |x₁ − k|, y = k까지 = |y₁ − k|.',
      tex: 'd = \\frac{|ax_1 + by_1 + c|}{\\sqrt{a^2 + b^2}}',
      check: { q: '점 (3, 5)에서 직선 y = −1까지 거리는?', options: ['6', '4', '3', '5'], answer: 0, explain: '' }
    }
  ],
  chain: {
    before: [{ title: '원의 방정식', level: '고등', unitId: 'circle-equation' }, { title: '도형의 이동', level: '고등', unitId: 'transformations' }],
    after: []
  },

  story: {
    lead: '이차곡선은 x, y에 대한 이차식이 그리는 곡선으로, 원뿔을 평면으로 자른 단면이라 원뿔곡선이라고도 한다. 포물선은 한 점(초점)과 한 직선(준선)까지 거리가 같은 점들로 x² = 4py, 타원은 두 초점까지 거리의 합이 2a로 일정한 점들로 x²/a² + y²/b² = 1(c² = a² − b²), 쌍곡선은 거리의 차가 2a로 일정한 점들로 x²/a² − y²/b² = 1(c² = a² + b²)이다. 세 곡선은 "초점까지 거리 ÷ 준선까지 거리 = e"(이심률) 하나로 묶여, e < 1이면 타원, e = 1이면 포물선, e > 1이면 쌍곡선이다. 초점의 반사 성질과 거리 조건 덕분에 의료 장비·망원경·전파 항법에 쓰인다.',
    terms: [
      { term: '초점과 준선', hanja: '焦點 — 그을릴 초, 점 점 / 準線 — 기준 준, 줄 선', meaning: '포물선 x² = 4py의 초점은 (0, p), 준선은 y = −p. 포물선 위 모든 점은 초점과 준선까지 거리가 같다. 빛을 모으면 그 점이 뜨거워져 "그을리는 점"이라 했다.', trap: 'y² = 4px이면 x축 방향으로 열린 포물선이고 초점은 (p, 0), 준선은 x = −p. x²과 y² 중 어느 쪽이 제곱인지 먼저 본다.' },
      { term: '타원', hanja: '楕圓 — 길쭉할 타, 둥글 원', meaning: '두 초점 F₁, F₂까지 거리의 합이 2a로 일정한 점들. x²/a² + y²/b² = 1(a > b)이면 초점 (±c, 0), c² = a² − b². 장축 길이 2a, 단축 길이 2b.', trap: 'y² 아래 분모가 더 크면 초점은 y축 위에 있다. 늘 큰 분모가 a²이다.' },
      { term: '쌍곡선', hanja: '雙曲線 — 쌍 쌍, 굽을 곡, 줄 선', meaning: '두 초점까지 거리의 차가 2a로 일정한 점들. x²/a² − y²/b² = 1이면 초점 (±c, 0), c² = a² + b², 점근선 y = ±(b/a)x. 두 갈래로 나뉜다.', trap: '타원은 c² = a² − b², 쌍곡선은 c² = a² + b². 쌍곡선의 a는 빼기 앞(양수 쪽) 분모로 정하며, 크기와 상관없다.' },
      { term: '이심률', hanja: '離心率 — 떠날 리, 가운데 심, 비율 률', meaning: '초점까지 거리 ÷ 준선까지 거리 = e. 타원과 쌍곡선에서는 e = c/a. 원은 e = 0, 타원 0 < e < 1, 포물선 e = 1, 쌍곡선 e > 1.', trap: 'e가 0에 가까운 타원은 원에 가깝고, 1에 가까울수록 납작하다. 크기와는 무관하다.' }
    ],
    history: [
      { when: '4세기 초', who: '파푸스 (알렉산드리아)', title: '초점과 준선', body: '파푸스는 『수학 집성』에서, 한 점까지의 거리와 한 직선까지의 거리의 비가 일정한 점들이 원뿔곡선을 그린다는 성질을 증명했다. 비가 1이면 포물선, 1보다 작으면 타원, 크면 쌍곡선이다. 오늘날 이심률로 세 곡선을 한꺼번에 다루는 방법의 뿌리다.' },
      { when: '1604년', who: '요하네스 케플러 (독일)', title: '"초점"이라는 이름', body: '케플러는 빛과 거울을 다룬 광학 책에서 원뿔곡선의 특별한 점에 라틴어 focus(화덕, 불을 피우는 자리)라는 이름을 붙였다. 포물면 거울이 햇빛을 모으면 그 점이 뜨거워지기 때문이다. 그는 원·타원·포물선·쌍곡선이 초점을 움직이면 하나에서 다음으로 이어지는 한 가족이라고 보았다.' },
      { when: '1822년', who: '제르미날 단델랭 (벨기에)', title: '원뿔 속의 두 공', body: '단델랭은 원뿔 안에 자르는 평면과 원뿔에 동시에 닿는 공 두 개를 넣으면, 두 공이 평면에 닿는 점이 바로 타원의 두 초점임을 보였다. 원뿔을 자른 단면(원뿔곡선)과 "거리의 합이 일정한 곡선"(타원의 정의)이 같다는 것을 그림 하나로 증명했다. 이 공을 단델랭 구라고 부른다.' },
      { when: '1940년대', who: '미국 · 영국', title: '쌍곡선 항법', body: '두 무선국이 동시에 신호를 보내면, 배는 두 신호가 도착한 시간 차이로 "두 무선국까지 거리의 차"를 안다. 거리의 차가 일정한 점들은 쌍곡선이므로 배는 그 쌍곡선 위에 있다. 다른 무선국 쌍으로 쌍곡선 하나를 더 얻어 교점으로 위치를 정했다. 미국의 LORAN은 위성 항법이 보급되기 전까지 바다와 하늘에서 쓰였다.' },
      { when: '지금', who: '의료 · 위치 탐지', title: '초점에 모으고, 차이로 찾는다', body: '타원 반사경으로 충격파를 모으는 결석 치료기는 세계 곳곳의 병원에서 쓰인다. 휴대폰 기지국, 번개 탐지망, 총성 탐지 시스템은 신호가 여러 수신기에 도착한 시간 차이로 쌍곡선을 여러 개 그려 발생 위치를 찾는다(도착 시간 차 측위).', tag: '지금' },
      { when: '앞으로', who: '대학 수학', title: '이차형식과 행렬', body: 'xy항이 있는 이차식 Ax² + Bxy + Cy² = 1은 기울어진 이차곡선이다. 행렬의 고유값으로 축을 돌려 표준형으로 바꾸고, 공간에서는 타원면·쌍곡면·포물면이 된다.', tag: '앞으로' }
    ],
    principles: [
      { q: '포물선: 초점과 준선까지 같은 거리', a: '초점 F(0, p)와 준선 y = −p까지 거리가 같은 점 P(x, y): √(x² + (y − p)²) = |y + p|. 제곱해 정리하면 x² = 4py. 예: x² = 8y는 4p = 8, p = 2이므로 초점 (0, 2), 준선 y = −2. 축과 나란히 들어온 빛은 반사 후 모두 초점을 지난다.', art: 'qc-p-parabola' },
      { q: '타원: 두 초점까지 거리의 합 = 2a', a: '초점 F₁(−c, 0), F₂(c, 0)에서 거리의 합이 2a인 점들은 x²/a² + y²/b² = 1, b² = a² − c². 꼭짓점 (a, 0)에서 합을 재면 (a + c) + (a − c) = 2a, 꼭짓점 (0, b)에서는 두 거리가 a씩이라 b² + c² = a². 한 초점에서 나간 빛은 반사 후 다른 초점으로 간다.', art: 'qc-p-ellipse' },
      { q: '쌍곡선: 두 초점까지 거리의 차 = 2a', a: '|PF₁ − PF₂| = 2a인 점들은 x²/a² − y²/b² = 1, b² = c² − a². 멀리 갈수록 직선 y = ±(b/a)x(점근선)에 가까워진다. 예: x²/16 − y²/9 = 1은 a = 4, b = 3, c = 5. 거리의 차는 도착 시간의 차로 잴 수 있어 위치 찾기에 쓴다.', art: 'qc-p-hyper' },
      { q: '이심률 하나로 세 곡선', a: '초점 F와 준선에 대해 PF ÷ (P에서 준선까지 거리) = e인 점들을 그리면 e < 1이면 타원, e = 1이면 포물선, e > 1이면 쌍곡선이다. 식으로는 x², y²의 계수가 같은 부호면 타원(같으면 원), 다른 부호면 쌍곡선, 한쪽이 0이면 포물선. 원뿔을 자르는 평면의 기울기를 바꾸는 것과 같다.', art: 'qc-p-ecc' }
    ],
    funFacts: [
      { t: '타원은 핀 두 개와 끈 하나로 그린다. 끈의 양 끝을 두 핀(초점)에 묶고 연필로 끈을 팽팽하게 당긴 채 한 바퀴 돌면, 두 핀까지 거리의 합(끈의 길이)이 일정해 타원이 된다. 그래서 "정원사의 타원"이라 부른다. 꽃밭을 타원으로 만들 때 이렇게 그었다.', art: 'qc-f-string' },
      { t: '천장이 타원(타원면)인 방에서는 한 초점에 선 사람이 벽을 보고 속삭인 말이, 멀리 떨어진 다른 초점에 선 사람에게 또렷이 들린다. 사방으로 퍼진 소리가 천장에 반사되어 같은 시간에 한 점으로 모이기 때문이다. 미국 국회의사당의 옛 하원 회의장이 이 현상으로 유명하다.', art: 'qc-f-whisper' },
      { t: '발전소 냉각탑의 허리가 잘록한 모양은 쌍곡선을 축 둘레로 돌린 곡면(한 장 쌍곡면)이다. 이 곡면은 곧은 선으로만 짤 수 있어서, 곧은 철근을 비스듬히 엮어 튼튼하고 가볍게 세운다. 두 원판을 막대 여러 개로 잇고 한쪽 원판을 비틀면 같은 모양이 나온다.', art: 'qc-f-tower' }
    ]
  },

  derivation: [
    {
      title: '포물선: 초점까지 = 준선까지',
      text: '초점 (0, p)와 준선 y = −p까지 거리가 같은 점은 x² = □y를 만족한다.',
      needs: ['qf', 'le'],
      blank: { options: ['4p', '2p', 'p', 'p²'], answer: 0, wrong: 'x² + (y − p)² = (y + p)² → x² = 4py.' },
      tex: '\\sqrt{x^2 + (y - p)^2} = |y + p| \\;\\Rightarrow\\; x^2 - 2py = 2py \\;\\Rightarrow\\; x^2 = 4py',
      why: '점 P를 포물선 x² = 4y(p = 1) 위에서 움직여 보자. 빨간 선(P에서 초점까지)과 주황 점선(P에서 준선까지 수직으로)의 길이가 언제나 같다. 제곱하면 y²끼리 지워지고 x² = 4py만 남는다. p가 크면 초점이 멀어지고 포물선은 넓게 벌어진다(y = x²/(4p)).',
      ex: 'x² = 8y: 4p = 8 → p = 2, 초점 (0, 2), 준선 y = −2. 점 (4, 2)는 초점까지 4, 준선까지 2 + 2 = 4.',
      exTex: 'x^2 = 8y \\Rightarrow F(0, 2),\\; y = -2',
      graph: {
        x: [-6.3, 6.3], y: [-1.6, 6.4], xt: [-6, -4, -2, 0, 2, 4, 6], yt: [0, 2, 4, 6], xl: '', yl: '',
        slider: { label: '점 P의 x좌표', min: -4.5, max: 4.5, step: 0.5, def: 2.5, fmt: v => String(v) },
        items: t => { const py = t * t / 4; return [
          { fn: x => { const y = x * x / 4; return y > 6.3 ? NaN : y; }, c: 'brand', w: 2.4 },
          { seg: [[-6.3, -1], [6.3, -1]], c: 'ink', w: 1.4, dash: true },
          { seg: [[0, 1], [t, py]], c: 'bad', w: 1.8 },
          { seg: [[t, py], [t, -1]], c: 'warn', w: 1.6, dash: true },
          { pt: [0, 1], c: 'bad', label: 'F(0, 1)', pos: t >= 0 ? 'nw' : 'ne' },
          { pt: [t, py], c: 'ink', label: 'P', pos: t >= 0 ? 'se' : 'sw' },
          { text: [-6, -0.6], t: '준선 y = −1', c: 'ink', anchor: 'start' }
        ]; },
        info: t => { const py = t * t / 4; return `P = (${t}, ${r2(py)}): PF = <b>${r2(Math.hypot(t, py - 1))}</b>, 준선까지 = <b>${r2(py + 1)}</b>`; },
        caption: '파랑: x² = 4y, 빨강: P에서 초점까지, 주황 점선: P에서 준선까지.'
      }
    },
    {
      title: '타원: 거리의 합이 2a',
      text: '두 초점 (±c, 0)까지 거리의 합이 10인 타원 x²/25 + y²/b² = 1에서 b² = 25 − □이다.',
      needs: ['cr'],
      blank: { options: ['c²', 'c', '2c', '10'], answer: 0, wrong: '꼭짓점 (0, b)에서 두 거리가 각각 5 → b² + c² = 25.' },
      tex: '\\sqrt{(x + c)^2 + y^2} + \\sqrt{(x - c)^2 + y^2} = 2a \\;\\Rightarrow\\; \\frac{x^2}{a^2} + \\frac{y^2}{a^2 - c^2} = 1',
      why: '끈의 길이 2a = 10은 그대로 두고 두 핀(초점) 사이를 벌려 보자. c = 0이면 두 초점이 겹쳐 반지름 5인 원이고, c가 커질수록 b = √(25 − c²)가 줄어 납작해진다. 빨간 선과 주황 선의 길이를 더하면 P가 어디에 있든 10이다. 근호 두 개를 한쪽씩 넘겨 두 번 제곱하면 표준형이 나온다.',
      ex: 'x²/25 + y²/9 = 1: a = 5, b = 3, c = √(25 − 9) = 4. 초점 (±4, 0), 장축 10, 단축 6.',
      exTex: 'c^2 = 25 - 9 = 16 \\Rightarrow F(\\pm 4, 0)',
      graph: {
        x: XR, y: YR, xt: [-6, -4, -2, 0, 2, 4, 6], yt: [-4, -2, 0, 2, 4], xl: '', yl: '',
        slider: { label: '초점 거리 c', min: 0, max: 4.8, step: 0.2, def: 3, fmt: v => v.toFixed(1) },
        items: c => { const b = Math.sqrt(25 - c * c), P = [5 * Math.cos(1.1), b * Math.sin(1.1)]; return [
          ...ellipse(5, b, 'brand', 2.4),
          { seg: [[-c, 0], P], c: 'bad', w: 1.8 },
          { seg: [[c, 0], P], c: 'warn', w: 1.8 },
          { pt: [-c, 0], c: 'bad', label: 'F₁', pos: 's' },
          { pt: [c, 0], c: 'warn', label: 'F₂', pos: 's' },
          { pt: P, c: 'ink', label: 'P', pos: 'ne' }
        ]; },
        info: c => { const b = Math.sqrt(25 - c * c), P = [5 * Math.cos(1.1), b * Math.sin(1.1)], d1 = Math.hypot(P[0] + c, P[1]), d2 = Math.hypot(P[0] - c, P[1]); return `c = ${c.toFixed(1)}: b = √(25 − ${r2(c * c)}) = <b>${r2(b)}</b>, PF₁ + PF₂ = ${r2(d1)} + ${r2(d2)} = <b>${r2(d1 + d2)}</b>`; },
        caption: '파랑: 장축 10인 타원, 빨강·주황: P에서 두 초점까지.'
      }
    },
    {
      title: '쌍곡선: 거리의 차가 2a',
      text: '두 초점 (±c, 0)까지 거리의 차가 4인 쌍곡선 x²/4 − y²/b² = 1에서 c² = 4 + □이다.',
      needs: ['cr'],
      blank: { options: ['b²', 'b', '2b', 'a'], answer: 0, wrong: '타원과 달리 c > a이고 b² = c² − a².' },
      tex: '\\left|\\sqrt{(x + c)^2 + y^2} - \\sqrt{(x - c)^2 + y^2}\\right| = 2a \\;\\Rightarrow\\; \\frac{x^2}{a^2} - \\frac{y^2}{c^2 - a^2} = 1',
      why: '거리의 차 2a = 4는 그대로 두고 초점을 바깥으로 밀어 보자. c가 a = 2에 가까우면 b가 작아 곡선이 x축에 붙어 뾰족하고, c가 커질수록 b = √(c² − 4)가 커져 두 갈래가 활짝 벌어진다. 점선은 점근선 y = ±(b/a)x — 곡선은 멀리 갈수록 이 직선에 붙지만 만나지는 않는다.',
      ex: 'x²/16 − y²/9 = 1: a = 4, b = 3, c = √(16 + 9) = 5. 초점 (±5, 0), 점근선 y = ±(3/4)x.',
      exTex: 'c^2 = 16 + 9 = 25 \\Rightarrow F(\\pm 5, 0),\\; y = \\pm \\tfrac{3}{4}x',
      graph: {
        x: XR, y: YR, xt: [-6, -4, -2, 0, 2, 4, 6], yt: [-4, -2, 0, 2, 4], xl: '', yl: '',
        slider: { label: '초점 거리 c', min: 2.2, max: 5.6, step: 0.1, def: 3.6, fmt: v => v.toFixed(1) },
        items: c => { const b = Math.sqrt(c * c - 4), P = [2 * Math.cosh(0.9), b * Math.sinh(0.9)]; const asy = s => ({ fn: x => { const y = s * b / 2 * x; return Math.abs(y) > 3.95 ? NaN : y; }, c: 'faint', w: 1.2, dash: true }); return [
          asy(1), asy(-1),
          ...hyper(2, b, 'brand', 2.4),
          ...(P[1] <= 3.95 ? [{ seg: [[-c, 0], P], c: 'bad', w: 1.8 }, { seg: [[c, 0], P], c: 'warn', w: 1.8 }, { pt: P, c: 'ink', label: 'P', pos: 'e' }] : []),
          { pt: [-c, 0], c: 'bad', label: 'F₁', pos: 's' },
          { pt: [c, 0], c: 'warn', label: 'F₂', pos: 's' }
        ]; },
        info: c => { const b = Math.sqrt(c * c - 4), P = [2 * Math.cosh(0.9), b * Math.sinh(0.9)], d1 = Math.hypot(P[0] + c, P[1]), d2 = Math.hypot(P[0] - c, P[1]); return `c = ${c.toFixed(1)}: b = √(${r2(c * c)} − 4) = <b>${r2(b)}</b>, 점근선 기울기 ±${r2(b / 2)}, PF₁ − PF₂ = <b>${r2(d1 - d2)}</b>`; },
        caption: '파랑: 쌍곡선(a = 2), 회색 점선: 점근선, 빨강·주황: P에서 두 초점까지(P가 화면 밖이면 생략).'
      }
    },
    {
      title: '이심률 e로 하나의 가족',
      text: '초점까지 거리 ÷ 준선까지 거리 = e인 점들은 e = 1일 때 □이 된다.',
      needs: ['le'],
      blank: { options: ['포물선', '타원', '쌍곡선', '원'], answer: 0, wrong: '두 거리가 같다 — 포물선의 정의.' },
      tex: '\\frac{PF}{PH} = e \\;\\Rightarrow\\; \\begin{cases} 0 < e < 1 & \\text{타원} \\\\ e = 1 & \\text{포물선} \\\\ e > 1 & \\text{쌍곡선} \\end{cases}',
      why: '초점 F를 원점에, 준선을 x = −2에 고정하고 e만 바꿔 보자. e가 작으면 초점 둘레의 작은 타원, 1에 가까워질수록 오른쪽으로 길게 늘어나고, e = 1에서 끝이 열려 포물선, 1을 넘으면 더 활짝 열린 쌍곡선(초점 쪽 한 갈래)이 된다. 원뿔을 자르는 평면을 점점 기울이는 것과 같다.',
      ex: 'x²/25 + y²/16 = 1: c = 3, e = c/a = 3/5 = 0.6. x²/16 − y²/9 = 1: c = 5, e = 5/4 = 1.25.',
      exTex: 'e = \\frac{c}{a}: \\; \\frac{3}{5} = 0.6 \\;(\\text{타원}),\\quad \\frac{5}{4} = 1.25 \\;(\\text{쌍곡선})',
      graph: {
        x: XR4, y: YR4, xt: [-2, 0, 2, 4, 6, 8], yt: [-2, 0, 2], xl: '', yl: '',
        slider: { label: '이심률 e', min: 0.2, max: 2, step: 0.1, def: 0.6, fmt: v => v.toFixed(1) },
        items: e => { const th = 2.0, rP = 2 * e / (1 - e * Math.cos(th)), P = [rP * Math.cos(th), rP * Math.sin(th)]; const showP = P[1] <= 3.7; return [
          { seg: [[-2, -3.8], [-2, 3.8]], c: 'ink', w: 1.4, dash: true },
          ...poly(conicPts(e), Math.abs(e - 1) < 1e-9 ? 'warn' : e < 1 ? 'brand' : 'bad', 2.4, false, XR4, YR4),
          ...(showP ? [{ seg: [[0, 0], P], c: 'bad', w: 1.6 }, { seg: [P, [-2, P[1]]], c: 'warn', w: 1.4, dash: true }, { pt: P, c: 'ink', label: 'P', pos: 'n' }] : []),
          { pt: [0, 0], c: 'bad', label: 'F', pos: 'se' },
          { text: [-1.85, -3.4], t: '준선', c: 'ink', anchor: 'start' }
        ]; },
        info: e => { const k = Math.abs(e - 1) < 1e-9 ? '포물선' : e < 1 ? '타원' : '쌍곡선'; const th = 2.0, rP = 2 * e / (1 - e * Math.cos(th)), P = [rP * Math.cos(th), rP * Math.sin(th)]; return `e = ${e.toFixed(1)}: <b>${k}</b> — PF = ${r2(rP)}, 준선까지 = ${r2(P[0] + 2)}, 비 = ${r2(rP / (P[0] + 2))}`; },
        caption: '초점 F = 원점, 준선 x = −2. 파랑: 타원, 주황: 포물선, 빨강: 쌍곡선(초점 쪽 갈래).'
      }
    }
  ],
  insight: '포물선은 초점 (0, p)와 준선 y = −p까지 거리가 같은 점들로 x² = 4py. 타원은 두 초점까지 거리의 합이 2a인 점들로 x²/a² + y²/b² = 1, c² = a² − b². 쌍곡선은 거리의 차가 2a인 점들로 x²/a² − y²/b² = 1, c² = a² + b², 점근선 y = ±(b/a)x. 세 곡선은 "초점까지 거리 ÷ 준선까지 거리 = e"로 하나의 가족(e < 1 타원, e = 1 포물선, e > 1 쌍곡선)이고, 일반 이차식은 완전제곱과 평행이동으로 표준형을 찾는다. 초점의 반사 성질(포물선: 나란한 빛 ↔ 초점, 타원: 초점 ↔ 초점)과 거리의 차 조건(쌍곡선)이 의료·광학·항법에 쓰인다.',

  examples: [
    {
      tag: '포물선', title: '초점과 준선 찾기',
      problem: '포물선 y² = 12x의 초점과 준선을 구하라.',
      steps: [
        { text: 'y²이 제곱이니 x축 방향으로 열린 포물선 y² = 4px.' },
        { text: '4p = 12 → p = 3.' },
        { text: '초점 (3, 0), 준선 x = −3.' }
      ],
      answer: '초점 (3, 0), 준선 x = −3',
      tip: '확인: 포물선 위의 점 (3, 6)은 초점까지 6, 준선까지 3 + 3 = 6.'
    },
    {
      tag: '타원', title: '초점과 축의 길이',
      problem: '타원 x²/25 + y²/9 = 1의 초점, 장축과 단축의 길이를 구하라.',
      steps: [
        { text: '큰 분모가 x² 아래 → a² = 25, b² = 9, 초점은 x축 위.' },
        { text: 'c² = a² − b² = 16 → c = 4. 초점 (±4, 0).' },
        { text: '장축 2a = 10, 단축 2b = 6.' }
      ],
      answer: '초점 (±4, 0), 장축 10, 단축 6',
      tip: '확인: 꼭짓점 (5, 0)에서 두 초점까지 9 + 1 = 10 = 2a.'
    },
    {
      tag: '쌍곡선', title: '초점과 점근선',
      problem: '쌍곡선 x²/16 − y²/9 = 1의 초점과 점근선을 구하라.',
      steps: [
        { text: 'a² = 16, b² = 9 (빼기 앞이 x² → 초점은 x축 위).' },
        { text: 'c² = a² + b² = 25 → c = 5. 초점 (±5, 0).' },
        { text: '점근선 y = ±(b/a)x = ±(3/4)x.' }
      ],
      answer: '초점 (±5, 0), 점근선 y = ±(3/4)x',
      tip: '우변 1을 0으로 바꾼 x²/16 − y²/9 = 0을 인수분해하면 점근선 (x/4 − y/3)(x/4 + y/3) = 0이 바로 나온다.'
    },
    {
      tag: '일반형', title: '평행이동된 타원',
      problem: '4x² + 9y² − 16x + 18y − 11 = 0은 어떤 곡선이고, 중심과 초점은?',
      steps: [
        { text: 'x끼리: 4(x² − 4x) = 4(x − 2)² − 16. y끼리: 9(y² + 2y) = 9(y + 1)² − 9.' },
        { text: '4(x − 2)² + 9(y + 1)² = 16 + 9 + 11 = 36 → (x − 2)²/9 + (y + 1)²/4 = 1.' },
        { text: 'x²/9 + y²/4 = 1(c = √5)을 (2, −1)만큼 옮긴 타원: 중심 (2, −1), 초점 (2 ± √5, −1).' }
      ],
      answer: '타원, 중심 (2, −1), 초점 (2 ± √5, −1)',
      tip: 'x², y²의 계수 4와 9가 같은 부호(서로 다름) → 타원. 다른 부호면 쌍곡선, 같은 수면 원이다.'
    }
  ],

  problems: [
    {
      level: 1, step: 1, unit: '', answer: 2, tol: 0.01,
      gen: R => { const k = R.pick([8, 12, 4, 16, 20, 6]); const v = r2(k / 4); return { text: `포물선 x² = ${k}y의 초점의 y좌표는?`, answer: v, hints: ['x² = 4py', `4p = ${k}`, '초점 (0, p)'], solution: `${v}` }; },
      text: '포물선 x² = 8y의 초점의 y좌표는?',
      hints: ['x² = 4py', '4p = 8', '초점 (0, p)'],
      solution: '2'
    },
    {
      level: 1, step: 1, unit: '', tol: 0, choices: ['x = 3', 'x = −3', 'y = 3', 'y = −3'], answer: 0,
      text: '포물선 y² = −12x의 준선은?',
      hints: ['y² = 4px', '4p = −12 → p = −3, 초점 (−3, 0)', '준선 x = −p'],
      solution: 'x = 3'
    },
    {
      level: 1, step: 2, unit: '', answer: 10, tol: 0,
      gen: R => { const [A, Bq] = R.pick([[25, 9], [36, 20], [49, 24], [100, 64], [9, 5]]); const v = 2 * Math.sqrt(A); return { text: `타원 x²/${A} + y²/${Bq} = 1의 장축의 길이는?`, answer: v, hints: ['큰 분모가 a²', `a = √${A} = ${Math.sqrt(A)}`, '장축 = 2a'], solution: `${v}` }; },
      text: '타원 x²/25 + y²/9 = 1의 장축의 길이는?',
      hints: ['큰 분모가 a²', 'a = √25 = 5', '장축 = 2a'],
      solution: '10'
    },
    {
      level: 2, step: 2, unit: '', answer: 6, tol: 0,
      gen: R => { const [A, Bq] = R.pick([[25, 16], [100, 36], [169, 25], [25, 9], [36, 11]]); const c = Math.sqrt(A - Bq); return { text: `타원 x²/${A} + y²/${Bq} = 1의 두 초점 사이의 거리는?`, answer: 2 * c, hints: ['c² = a² − b²', `c² = ${A} − ${Bq} = ${A - Bq}`, '두 초점 (±c, 0) 사이 = 2c'], solution: `${2 * c}` }; },
      text: '타원 x²/25 + y²/16 = 1의 두 초점 사이의 거리는?',
      hints: ['c² = a² − b²', 'c² = 25 − 16 = 9', '두 초점 (±c, 0) 사이 = 2c'],
      solution: '6'
    },
    {
      level: 2, step: 3, unit: '', answer: 5, tol: 0,
      gen: R => { const [A, Bq] = R.pick([[9, 16], [16, 9], [36, 64], [25, 144], [64, 36]]); const c = Math.sqrt(A + Bq); return { text: `쌍곡선 x²/${A} − y²/${Bq} = 1의 초점 중 x좌표가 양수인 것의 x좌표는?`, answer: c, hints: ['쌍곡선은 c² = a² + b²', `c² = ${A} + ${Bq} = ${A + Bq}`, '제곱근'], solution: `${c}` }; },
      text: '쌍곡선 x²/9 − y²/16 = 1의 초점 중 x좌표가 양수인 것의 x좌표는?',
      hints: ['쌍곡선은 c² = a² + b²', 'c² = 9 + 16 = 25', '제곱근'],
      solution: '5'
    },
    {
      level: 2, step: 3, unit: '', answer: 0.75, tol: 0.01,
      gen: R => { const [A, Bq] = R.pick([[16, 9], [4, 1], [9, 16], [25, 4], [1, 4]]); const v = r2(Math.sqrt(Bq) / Math.sqrt(A)); return { text: `쌍곡선 x²/${A} − y²/${Bq} = 1의 점근선 중 기울기가 양수인 것의 기울기는? (소수 둘째 자리)`, answer: v, hints: ['점근선 y = ±(b/a)x', `a = ${Math.sqrt(A)}, b = ${Math.sqrt(Bq)}`, 'b ÷ a'], solution: `${v}` }; },
      text: '쌍곡선 x²/16 − y²/9 = 1의 점근선 중 기울기가 양수인 것의 기울기는? (소수 둘째 자리)',
      hints: ['점근선 y = ±(b/a)x', 'a = 4, b = 3', 'b ÷ a'],
      solution: '0.75'
    },
    {
      level: 3, step: 2, unit: '', answer: 10, tol: 0,
      gen: R => { const [A, Bq, d] = R.pick([[49, 24, 4], [25, 9, 3], [100, 36, 7], [36, 20, 5], [64, 28, 9]]); const v = 2 * Math.sqrt(A) - d; return { text: `타원 x²/${A} + y²/${Bq} = 1 위의 점 P에서 한 초점까지의 거리가 ${d}일 때, 다른 초점까지의 거리는?`, answer: v, hints: ['두 초점까지 거리의 합 = 2a', `2a = 2 × ${Math.sqrt(A)} = ${2 * Math.sqrt(A)}`, `${2 * Math.sqrt(A)} − ${d}`], solution: `${v}` }; },
      text: '타원 x²/49 + y²/24 = 1 위의 점 P에서 한 초점까지의 거리가 4일 때, 다른 초점까지의 거리는?',
      hints: ['두 초점까지 거리의 합 = 2a', '2a = 2 × 7 = 14', '14 − 4'],
      solution: '10'
    },
    {
      level: 3, step: 4, unit: '', answer: 0.6, tol: 0.01,
      gen: R => { const [A, Bq] = R.pick([[25, 16], [25, 9], [169, 144], [100, 64], [4, 3]]); const a = Math.sqrt(A), c = Math.sqrt(A - Bq), v = r2(c / a); return { text: `타원 x²/${A} + y²/${Bq} = 1의 이심률은? (소수 둘째 자리)`, answer: v, hints: ['e = c/a', `c = √(${A} − ${Bq}) = ${c}`, `${c} ÷ ${a}`], solution: `${v}` }; },
      text: '타원 x²/25 + y²/16 = 1의 이심률은? (소수 둘째 자리)',
      hints: ['e = c/a', 'c = √(25 − 16) = 3', '3 ÷ 5'],
      solution: '0.6'
    },
    {
      level: 3, step: 4, unit: '', tol: 0, choices: ['쌍곡선', '타원', '포물선', '원'], answer: 0,
      text: '9x² − 4y² − 18x − 16y − 43 = 0이 나타내는 곡선은?',
      hints: ['x², y²의 계수 9와 −4의 부호', '완전제곱: 9(x − 1)² − 4(y + 2)² = 43 + 9 − 16', '9(x − 1)² − 4(y + 2)² = 36'],
      solution: '쌍곡선 — (x − 1)²/4 − (y + 2)²/9 = 1'
    },
    {
      level: 4, step: 3, unit: 'km', answer: 37.5, tol: 0.01,
      passage: '쌍곡선 항법에서는 두 무선국 A(−50, 0), B(50, 0)(단위 km)가 동시에 신호를 보낸다. 배는 B의 신호를 먼저 받았고, 도착 시간의 차이에 전파의 속력을 곱해 "A까지 거리 − B까지 거리"를 얻었다. 이 차가 2a이면 배는 초점이 A, B인 쌍곡선 x²/a² − y²/b² = 1(b² = 50² − a²)의 오른쪽 갈래 위에 있다. 배가 동서로 난 항로 위에 있다는 것을 알면 위치가 정해진다.',
      gen: R => { const [dd, y] = R.pick([[60, 30], [60, 0], [80, 40], [60, 64], [40, 30]]); const a = dd / 2, b2 = 2500 - a * a, v = r2(a * Math.sqrt(1 + y * y / b2)); return { text: `거리의 차가 ${dd} km이고 배가 항로 y = ${y} 위에 있을 때, 배의 x좌표는 몇 km인가? (소수 둘째 자리)`, answer: v, hints: [`a = ${a}, b² = 2500 − ${a * a} = ${b2}`, `x²/${a * a} = 1 + ${y * y}/${b2}`, `x = ${a} × √(1 + ${y * y}/${b2})`], solution: `${v} km` }; },
      text: '거리의 차가 60 km이고 배가 항로 y = 30 위에 있을 때, 배의 x좌표는 몇 km인가? (소수 둘째 자리)',
      hints: ['a = 30, b² = 2500 − 900 = 1600', 'x²/900 = 1 + 900/1600', 'x = 30 × √(1 + 900/1600)'],
      solution: '37.5 km'
    }
  ],

  application: {
    title: '결석 치료기 반사경 설계',
    sim: 'plot',
    story: '충격파 결석 치료기의 반사경은 타원 x²/a² + y²/6² = 1(단위 cm)을 x축 둘레로 돌린 그릇이다. 그릇은 꼭짓점 (−a, 0)부터 중심 x = 0까지이고, 입구의 반지름은 6 cm로 정해져 있다. 충격파는 그릇 안의 초점 F₁(−c, 0)에서 터지고, 다른 초점 F₂(c, 0)에 결석을 맞춘다. 물주머니와 몸의 두께 때문에 결석은 입구에서 10 cm 이상 떨어져 있다(c ≥ 10). 그런데 장치 안에 그릇이 들어갈 깊이는 13 cm까지다(a ≤ 13). 긴반지름 a를 얼마로 할까?',
    tex: 'c = \\sqrt{a^2 - 6^2} \\ge 10, \\qquad a \\le 13',
    assumption: '충격파가 기하학적으로 정확히 초점에 모인다고 보았다. 실제 장치는 반사경 크기와 모양, 결석 위치를 맞추는 영상 장치, 충격파의 퍼짐까지 고려하며 수치는 단순화한 예다.',
    plot: {
      label: '긴반지름 a', unit: 'cm', min: 7, max: 15, step: 0.1, def: 10,
      xTicks: [7, 9, 11, 13, 15], xFmt: t => String(t), yMax: 15, yLabel: '입구에서 결석까지 c (cm)',
      f: a => cOf(a),
      good: a => ok(a),
      lines: [{ y: DEPTH, label: '결석 깊이 10 cm' }],
      result: a => ({ info: `a = ${a.toFixed(1)} cm: c = √(${r2(a * a)} − 36) = <b>${r2(cOf(a))} cm</b>, 그릇 깊이 ${a.toFixed(1)} cm`, text: cOf(a) < DEPTH - 1e-9 ? '초점이 너무 얕다 — 결석에 닿지 않는다' : (a > AMAX + 1e-9 ? '그릇이 너무 깊다 — 장치에 안 들어간다' : '결석에 초점이 닿고 장치에도 들어간다!'), ok: ok(a) })
    },
    problem: {
      unit: 'cm', answer: 11.53, tol: 0.01, step: 2, needs: ['cr'],
      gen: R => { const a = R.pick([13, 12, 12.5, 11.7, 12.8]); const v = r2(cOf(a)); return { text: `긴반지름을 ${a} cm로 하면 결석은 반사경 입구(중심)에서 몇 cm 떨어진 곳에 있어야 하는가? (소수 둘째 자리)`, answer: v, hints: ['결석 = 다른 초점 (c, 0)', 'c² = a² − b²', `c = √(${r2(a * a)} − 36)`], solution: `${v} cm` }; },
      text: '긴반지름을 13 cm로 하면 결석은 반사경 입구(중심)에서 몇 cm 떨어진 곳에 있어야 하는가? (소수 둘째 자리)',
      hints: ['결석 = 다른 초점 (c, 0)', 'c² = a² − b²', 'c = √(169 − 36)'],
      solution: '11.53 cm'
    },
    cases: [
      { title: '모으기', body: '결석 치료기(타원), 반사 망원경과 태양열 조리기(포물면), 자동차 전조등(초점에 전구를 두어 나란한 빛으로)이 초점의 반사 성질을 쓴다.' },
      { title: '위치 찾기', body: '전파 항법, 번개·총성 탐지, 휴대폰 위치 측정은 도착 시간의 차이로 쌍곡선을 그려 교점을 찾는다.' },
      { title: '궤도와 구조', body: '행성과 혜성의 궤도는 태양을 초점으로 하는 타원(또는 쌍곡선), 냉각탑과 일부 건물 지붕은 쌍곡면·포물면으로 짓는다.' }
    ],
    conclusion: '결석 조건: c = √(a² − 36) ≥ 10 → a² ≥ 136 → a ≥ 11.66 cm. 장치 조건: a ≤ 13 cm. 0.1 cm 단위로 11.7~13.0 cm. 입구 반지름 b가 정해져 있으니 초점을 멀리 보내려면 그릇이 길어져야 하고(c² = a² − b²), 그 길이에는 한계가 있다 — 타원의 세 길이 a, b, c의 관계가 설계의 폭을 정한다.'
  },

  next: [
    { level: '고등', title: '공간좌표와 공간벡터', why: '이차곡선을 축 둘레로 돌리면 타원면·포물면·쌍곡면 — 반사경과 냉각탑의 모양.' },
    { level: '대학', title: '고유값과 고유벡터', why: 'xy항이 있는 기울어진 이차곡선은 행렬의 고유벡터 방향으로 축을 돌려 표준형으로 바꾼다.' }
  ]
  };
})();
