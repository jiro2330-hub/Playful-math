// 단원 콘텐츠: 고등 수학 — 삼각함수
window.UNITS = window.UNITS || {};
window.UNITS['trig-function'] = (function () {
  const D = Math.PI / 180;
  const r2 = v => Math.round(v * 100) / 100;
  const h = t => 45 - 40 * Math.cos(2 * Math.PI * t / 20);
  const on = (a, r = 1) => [3 + r * Math.cos(a * D), 3 + r * Math.sin(a * D)];
  const arc = (a1, a2, r, c, w) => { const n = Math.max(2, Math.ceil(Math.abs(a2 - a1) / 6)); return Array.from({ length: n }, (_, i) => ({ seg: [on(a1 + (a2 - a1) * i / n, r), on(a1 + (a2 - a1) * (i + 1) / n, r)], c, w })); };
  const piStr = deg => { const g = (a, b) => b ? g(b, a % b) : a; const k = g(deg, 180), n = deg / k, d = 180 / k; return (n === 1 ? '' : n) + 'π' + (d === 1 ? '' : '/' + d); };
  return {
  id: 'trig-function',
  subject: 'math',
  level: 'high',
  title: '삼각함수',
  summaryTex: '\\sin^2\\theta + \\cos^2\\theta = 1',
  style: 'sketch',
  question: {
    title: '대관람차의 높이를 시간에 따라 그리면 어떤 모양일까?',
    body: '대관람차 칸에 타고 한 바퀴를 도는 동안 높이를 시계로 재어 그래프로 그려 보자. 처음엔 천천히 오르다가 옆을 지날 때 가장 빨리 오르고, 꼭대기에서는 잠깐 멈춘 듯하다가 다시 내려온다. 한 바퀴를 돌면 같은 모양이 또 반복된다. 이 부드러운 파도 모양이 사인 곡선이다. 중학교에서 직각삼각형으로 배운 sin, cos은 0°~90°에서만 쓸 수 있었다. 원 위를 계속 도는 점으로 다시 정의하면 각이 100°든 1000°든 쓸 수 있고, 반복되는 모든 것(파도·소리·계절)을 식으로 쓸 수 있다.',
    art: 'tf-intro',
    artCaption: '원 위를 도는 칸의 높이를 시간 축으로 펼치면 사인 곡선이 된다.'
  },

  prerequisites: [
    {
      id: 'tr', title: '삼각비', level: '중등', unitId: 'trig-ratio',
      why: '유도 2단계: 직각삼각형의 sin = 높이 ÷ 빗변을 빗변 1인 원 위의 점으로 넓힌다.',
      refresher: 'sin 30° = 1/2, cos 60° = 1/2, sin 45° = cos 45° = √2/2. 빗변이 1이면 sin = 높이, cos = 밑변.',
      tex: '\\sin\\theta = \\frac{\\text{높이}}{\\text{빗변}}',
      check: { q: 'sin 30°의 값은?', options: ['1/2', '√3/2', '√2/2', '1'], answer: 0, explain: '30°-60°-90° 삼각형' }
    },
    {
      id: 'pc', title: '다각형과 부채꼴', level: '중등', unitId: 'polygon-circle',
      why: '유도 1단계: 호의 길이는 중심각에 비례한다 — 이것으로 각을 길이로 잰다(호도법).',
      refresher: '반지름 r, 중심각 x°인 부채꼴의 호의 길이 = 2πr × x/360.',
      tex: 'l = 2\\pi r \\times \\frac{x}{360}',
      check: { q: '반지름 1인 원의 둘레는?', options: ['2π', 'π', '1', '4π'], answer: 0, explain: '2 × π × 1' }
    },
    {
      id: 'py', title: '피타고라스 정리', level: '중등', unitId: 'pythagoras',
      why: '유도 2단계: 단위원 위의 점 (cos θ, sin θ)에서 sin²θ + cos²θ = 1이 나온다.',
      refresher: '원점에서 점 (x, y)까지 거리 = √(x² + y²).',
      tex: 'x^2 + y^2 = r^2',
      check: { q: '점 (0.6, 0.8)과 원점 사이의 거리는?', options: ['1', '1.4', '0.2', '1.2'], answer: 0, explain: '√(0.36 + 0.64)' }
    }
  ],
  chain: {
    before: [{ title: '삼각비', level: '중등', unitId: 'trig-ratio' }, { title: '원의 성질 (원주각)', level: '중등', unitId: 'inscribed-angle' }],
    after: [{ title: '미분', level: '고등', unitId: 'derivative' }]
  },

  story: {
    lead: '각을 호의 길이로 재고, 원 위를 도는 점의 좌표로 sin·cos을 정의하면 — 반복되는 모든 것을 식으로 쓸 수 있다.',
    terms: [
      { term: '호도법 (라디안)', hanja: '弧度法 (활 호, 법도 도)', meaning: '반지름이 1인 원에서 호의 길이로 각을 재는 방법. 호의 길이 = 반지름일 때의 각이 1 라디안(약 57.3°). 한 바퀴 360° = 2π, 180° = π.', trap: '라디안에는 단위를 보통 쓰지 않는다. "sin 2"는 2°가 아니라 2 라디안(약 114.6°)이다.' },
      { term: '단위원', hanja: '單位圓', meaning: '원점이 중심이고 반지름이 1인 원. 각 θ만큼 돈 점의 좌표를 (cos θ, sin θ)로 정의한다.', trap: '2사분면에서는 cos이 음수, 3사분면에서는 sin·cos 모두 음수다. 삼각형의 "길이"가 아니라 "좌표"이기 때문이다.' },
      { term: '주기', hanja: '週期 (돌 주, 기약할 기)', meaning: '함수가 같은 값을 반복하는 가장 짧은 간격. sin, cos의 주기는 2π, tan의 주기는 π.', trap: 'y = sin 2x의 주기는 4π가 아니라 π다. x에 곱한 수가 클수록 빨리 반복된다.' },
      { term: '진폭', hanja: '振幅 (떨칠 진, 폭 폭)', meaning: '파동이 중심선에서 위아래로 벌어지는 최대 거리. y = a sin x의 진폭은 |a|.', trap: '최댓값과 최솟값의 차이는 진폭의 2배다.' }
    ],
    history: [
      { when: '1714년', who: '로저 코츠 (영국)', title: '각을 길이로 재다', body: '뉴턴의 제자 코츠는 계산을 하다가, 각을 도(°) 대신 "반지름에 대한 호의 길이"로 재면 식이 놀랍도록 단순해진다는 것을 알아챘다. 라디안의 생각이 여기서 시작되었다.' },
      { when: '1748년', who: '레온하르트 오일러 (스위스)', title: '삼각형에서 원으로', body: '『무한 해석 입문』에서 sin, cos을 삼각형의 변의 비가 아니라 반지름 1인 원 위의 점의 좌표로, 그리고 모든 실수에서 정의되는 함수로 다뤘다. 지금 우리가 쓰는 sin x, cos x라는 표기와 함수로서의 삼각함수가 이 책에서 자리 잡았다.' },
      { when: '1822년', who: '조제프 푸리에 (프랑스)', title: '모든 반복은 사인의 합', body: '열이 퍼지는 것을 연구하면서, 어떤 주기 함수든 진폭과 주기가 다른 사인·코사인 곡선들을 더해서 만들 수 있다고 주장했다. 처음엔 의심받았지만, 지금 소리·영상·통신을 다루는 거의 모든 기술의 바탕이다.' },
      { when: '1873년', who: '제임스 톰슨 (영국)', title: '"라디안"이라는 이름', body: '켈빈 경의 형인 공학자 제임스 톰슨이 시험 문제에 radius(반지름)와 angle(각)을 합친 "radian"이라는 말을 처음 썼다. 코츠 이후 150년 넘게 이름 없이 쓰이던 단위가 이름을 얻었다.' },
      { when: '지금', who: '디지털 압축', title: 'JPEG와 MP3', body: '사진 파일(JPEG)은 그림을 8 × 8 칸 조각마다 코사인 곡선 64개의 합으로 바꾸고, 눈에 잘 안 띄는 빠른 곡선을 버려 크기를 줄인다. 음악 파일(MP3)도 소리를 여러 주기의 사인·코사인으로 나눠 저장한다.', tag: '지금' },
      { when: '앞으로', who: '고등 · 대학 수학', title: '삼각함수의 미분과 덧셈정리', body: 'sin x를 미분하면 cos x, cos x를 미분하면 −sin x가 된다(단, 라디안일 때만 이렇게 깔끔하다). 덧셈정리, 오일러 공식 e^(iθ) = cos θ + i sin θ로 이어진다.', tag: '앞으로' }
    ],
    principles: [
      { q: '왜 각을 라디안으로 잴까?', a: '반지름 r인 원에서 중심각 θ(라디안)가 만드는 호의 길이는 그냥 rθ다. 도(°)로 쓰면 2πr × x/360처럼 복잡하다. 호의 길이 = 반지름일 때가 1 라디안이고, 반원의 호는 πr이므로 180° = π. 그래서 90° = π/2, 60° = π/3, 45° = π/4, 30° = π/6.', art: 'tf-p-radian' },
      { q: '90°보다 큰 각의 sin, cos은 무엇일까?', a: '단위원 위에서 (1, 0)부터 시계 반대 방향으로 θ만큼 돈 점 P의 x좌표를 cos θ, y좌표를 sin θ로 정한다. 0°~90°에서는 중학교의 삼각비와 똑같고, 더 큰 각에서도 그대로 쓸 수 있다. 150°의 점은 왼쪽 위에 있으므로 sin 150° = 1/2, cos 150° = −√3/2. P는 원 위에 있으니 언제나 sin²θ + cos²θ = 1.', art: 'tf-p-unit' },
      { q: '왜 그래프가 파도 모양으로 반복될까?', a: '점 P가 한 바퀴(2π) 돌면 제자리로 오므로 sin(θ + 2π) = sin θ. P의 높이 sin θ를 각 θ를 가로축으로 펼쳐 그리면 0 → 1 → 0 → −1 → 0을 반복하는 사인 곡선이 된다. cos 곡선은 같은 모양을 π/2만큼 왼쪽으로 옮긴 것이다.', art: 'tf-p-wave' },
      { q: '대관람차는 어떤 식으로 쓸 수 있을까?', a: 'y = a sin(bx) + d에서 a는 위아래로 늘이고(진폭), b는 가로로 줄이고(주기 2π/b), d는 위로 올린다(중심선). 반지름 40 m, 중심 높이 45 m, 한 바퀴 20분인 대관람차의 높이는 맨 아래에서 출발하면 h(t) = 45 − 40 cos(2πt/20).', art: 'tf-p-transform' }
    ],
    funFacts: [
      { t: '서울의 낮 길이는 1년 동안 사인 곡선을 그린다. 춘분·추분(약 12.2시간)을 중심선으로, 하지에 약 14시간 48분까지 늘고 동지에 약 9시간 36분까지 준다. 진폭 약 2.6시간, 주기 365일의 사인 곡선이다. 적도에서는 진폭이 거의 0, 북극권에서는 진폭이 12시간을 넘어 백야와 극야가 생긴다.', art: 'tf-f-daylight' },
      { t: '바닷물은 하루에 두 번씩 밀려왔다 빠져나간다. 밀물과 썰물의 주기는 약 12시간 25분으로, 달이 다시 같은 자리로 오는 시간의 절반이다. 서해안 인천은 높낮이 차(진폭의 2배)가 9 m가 넘는 날도 있어서, 조석표는 여러 사인 곡선을 더해 계산한다.', art: 'tf-f-tide' },
      { t: '자동차 엔진 속에서 피스톤은 위아래로 왕복하고 크랭크축은 빙글빙글 돈다. 크랭크가 돈 각을 θ라 하면 피스톤의 위치는 대략 cos θ를 따른다 — 회전 운동과 왕복 운동을 이어 주는 것이 바로 삼각함수다.', art: 'tf-f-engine' }
    ]
  },

  derivation: [
    {
      title: '호도법: 180° = π',
      text: '반원의 호의 길이는 반지름의 π배이므로 180° = π 라디안. 그러면 60° = □ 라디안.',
      needs: ['pc'],
      blank: { options: ['\\frac{\\pi}{3}', '\\frac{\\pi}{6}', '\\frac{\\pi}{60}', '3\\pi'], answer: 0, wrong: '60 ÷ 180 = 1/3.' },
      tex: '\\theta\\,(\\text{rad}) = \\frac{\\text{호의 길이}}{\\text{반지름}}, \\quad 180^\\circ = \\pi',
      why: '반지름 r인 원의 둘레 2πr이 한 바퀴(360°)이므로 각 = 호 ÷ 반지름으로 재면 한 바퀴가 2π, 반 바퀴가 π다. 라디안을 쓰면 부채꼴의 호 l = rθ, 넓이 S = ½r²θ로 짧아진다.',
      ex: '135° = 135/180 π = 3π/4. 1 라디안 = 180/π ≈ 57.3°.',
      exTex: '135^\\circ = \\frac{3\\pi}{4}',
      graph: {
        x: [0.95, 5.05], y: [1.68, 4.32], xt: [], yt: [], xl: '', yl: '',
        slider: { label: '각', min: 15, max: 360, step: 15, def: 60, fmt: v => v + '°' },
        items: p => [
          ...arc(0, 360, 1, 'ink', 1),
          ...arc(0, p, 1, 'warn', 4),
          { seg: [[3, 3], on(0)], c: 'brand', w: 2 },
          { seg: [[3, 3], on(p)], c: 'brand', w: 2 },
          { pt: [3, 3], c: 'brand' },
          { text: [4.15, 2.9], t: 'r = 1' }
        ],
        info: p => `${p}° → 호의 길이 ${r2(p * D)} = <b>${piStr(p)}</b> 라디안`,
        caption: '반지름이 1이면 주황 호의 길이가 곧 라디안 값이다. 한 바퀴 = 2π ≈ 6.28.'
      }
    },
    {
      title: '단위원 위의 sin, cos',
      text: '단위원에서 150°만큼 돈 점은 (−√3/2, 1/2)이다. 그러므로 sin 150° = □.',
      needs: ['tr', 'py'],
      blank: { options: ['\\frac{1}{2}', '-\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '-\\frac{\\sqrt{3}}{2}'], answer: 0, wrong: 'sin은 y좌표.' },
      tex: 'P(\\cos\\theta, \\sin\\theta), \\quad \\sin^2\\theta + \\cos^2\\theta = 1',
      why: '150°의 점은 30°의 점을 y축에 대해 뒤집은 자리라서 높이는 같고(sin 150° = sin 30°) 가로는 반대 부호다(cos 150° = −cos 30°). 점이 반지름 1인 원 위에 있으므로 피타고라스 정리로 sin²θ + cos²θ = 1.',
      ex: '210°: (−√3/2, −1/2), 300°: (1/2, −√3/2).',
      exTex: '\\sin 210^\\circ = -\\frac{1}{2}',
      graph: {
        x: [0.95, 5.05], y: [1.68, 4.32], xt: [], yt: [], xl: '', yl: '',
        slider: { label: 'θ', min: 0, max: 360, step: 15, def: 150, fmt: v => v + '°' },
        items: p => { const P = on(p); return [
          ...arc(0, 360, 1, 'ink', 1),
          { seg: [[1.7, 3], [4.3, 3]], c: 'ink', w: 1 }, { seg: [[3, 1.75], [3, 4.25]], c: 'ink', w: 1 },
          { seg: [[3, 3], P], c: 'brand', w: 2 },
          { seg: [P, [P[0], 3]], c: 'warn', w: 3 },
          { seg: [[3, 3], [P[0], 3]], c: 'good', w: 3 },
          { pt: P, c: 'brand', label: `(${r2(Math.cos(p * D))}, ${r2(Math.sin(p * D))})`, pos: Math.cos(p * D) < 0 ? 'nw' : 'ne' }
        ]; },
        info: p => `cos ${p}° = <b>${r2(Math.cos(p * D))}</b> (초록), sin ${p}° = <b>${r2(Math.sin(p * D))}</b> (주황), 제곱의 합 = ${r2(Math.cos(p * D) ** 2 + Math.sin(p * D) ** 2)}`,
        caption: '점의 x좌표가 cos, y좌표가 sin. 2사분면에서는 cos이, 3·4사분면에서는 sin이 음수가 된다.'
      }
    },
    {
      title: '사인 곡선과 주기',
      text: '점이 한 바퀴 돌면 제자리이므로 sin(x + 2π) = sin x. 사인 함수의 주기는 □이다.',
      needs: ['tr'],
      blank: { options: ['2\\pi', '\\pi', '360', '1'], answer: 0, wrong: '한 바퀴 = 2π 라디안.' },
      tex: '\\sin(x + 2\\pi) = \\sin x, \\quad \\cos x = \\sin\\left(x + \\frac{\\pi}{2}\\right)',
      why: '단위원 위 점의 높이를 가로축(각 x)에 펼쳐 그리면 사인 곡선이다. 0과 π에서 0, π/2에서 최대 1, 3π/2에서 최소 −1. 코사인 곡선은 x = 0에서 1로 시작하는 같은 모양이다.',
      ex: 'sin(π/6 + 2π) = sin(π/6) = 1/2. sin 390° = sin 30°.',
      exTex: '\\sin 390^\\circ = \\sin 30^\\circ = \\frac{1}{2}',
      graph: {
        x: [0, 12.6], y: [-1.3, 1.3], xt: [0, 3.14, 6.28, 9.42, 12.57], yt: [-1, 0, 1], xl: 'x (라디안)', yl: 'y',
        slider: { label: 'x', min: 0, max: 720, step: 15, def: 120, fmt: v => v + '°' },
        items: p => [
          { fn: t => Math.sin(t), c: 'brand', w: 2.6, label: 'sin x', lx: 1.3 },
          { fn: t => Math.cos(t), c: 'ink', w: 1.4, dash: true, label: 'cos x', lx: 6.6 },
          { pt: [p * D, Math.sin(p * D)], c: 'warn', label: r2(Math.sin(p * D)), pos: 'ne', guide: true },
          { pt: [(p + 360) * D <= 12.6 ? (p + 360) * D : (p - 360) * D, Math.sin(p * D)], c: 'good', label: '2π 뒤', pos: 'ne' }
        ],
        info: p => `sin ${p}° = <b>${r2(Math.sin(p * D))}</b> — 360°(2π) 떨어진 초록 점의 값도 같다`,
        caption: '가로 눈금 3.14 = π, 6.28 = 2π. 같은 모양이 2π마다 반복된다.'
      }
    },
    {
      title: 'y = a sin(bx) + d로 늘이고 옮기기',
      text: '반지름 40 m, 중심 높이 45 m인 대관람차의 높이는 h = 45 − 40 cos(2πt/20)이다. 가장 높을 때는 cos = −1일 때로 □ m.',
      needs: ['tr'],
      blank: { options: ['85', '45', '5', '40'], answer: 0, wrong: '45 + 40.' },
      tex: 'y = a\\sin(bx) + d: \\quad \\text{진폭 } |a|, \\; \\text{주기 } \\frac{2\\pi}{|b|}, \\; \\text{중심선 } y = d',
      why: '진폭 a = 반지름, 중심선 d = 바퀴 중심의 높이, 주기 = 한 바퀴 시간. t분 동안 돈 각은 2πt/20이고, 맨 아래에서 출발하므로 cos 앞에 −를 붙인다. 최저 45 − 40 = 5 m, 최고 45 + 40 = 85 m.',
      ex: 't = 5분(1/4바퀴): cos(π/2) = 0 → 45 m. t = 10분: cos π = −1 → 85 m.',
      exTex: 'h(10) = 45 - 40\\cos\\pi = 85',
      graph: {
        x: [0, 40], y: [0, 95], xt: [0, 5, 10, 15, 20, 30, 40], yt: [0, 5, 45, 85], xl: '시간 t (분)', yl: '높이 (m)',
        slider: { label: '시간 t', min: 0, max: 40, step: 1, def: 7, fmt: v => v + '분' },
        items: p => [
          { fn: t => 45, c: 'ink', w: 1.2, dash: true, label: '중심 45 m', lx: 33 },
          { fn: h, c: 'brand', w: 2.6 },
          { pt: [p, h(p)], c: 'warn', label: Math.round(h(p)) + ' m', pos: 'ne', guide: true }
        ],
        info: p => `t = ${p}분 → 돈 각 ${(p % 20) * 18}° → 높이 45 − 40 cos(${(p % 20) * 18}°) = <b>${r2(h(p))} m</b>`,
        caption: '진폭 40, 중심선 45, 주기 20분. 처음 5분보다 5~15분 사이에 높이가 훨씬 빠르게 변한다.'
      }
    }
  ],
  insight: '각을 호의 길이로 재면(라디안) 180° = π, 호 = rθ. 단위원 위에서 θ만큼 돈 점의 좌표를 (cos θ, sin θ)로 정의하면 모든 각에서 sin, cos이 정해지고 sin²θ + cos²θ = 1이다. 한 바퀴마다 같은 값이 돌아오므로 주기는 2π. y = a sin(bx) + d는 진폭 |a|, 주기 2π/|b|, 중심선 d인 파동이다.',

  examples: [
    {
      tag: '호도법', title: '라디안으로 부채꼴 계산',
      problem: '반지름 6 cm, 중심각 π/3인 부채꼴의 호의 길이와 넓이를 구하여라.',
      steps: [
        { text: '호의 길이 l = rθ = 6 × π/3 = 2π cm.' },
        { text: '넓이 S = ½ r²θ = ½ × 36 × π/3 = 6π cm².' },
        { text: '도로 계산해도 같다: 60°이므로 12π × 1/6 = 2π, 36π × 1/6 = 6π.' }
      ],
      answer: '호 2π cm, 넓이 6π cm²',
      tip: '라디안을 쓰면 x/360을 곱할 필요 없이 θ만 곱하면 된다.'
    },
    {
      tag: '단위원', title: '210°의 삼각함수',
      problem: 'sin 210°, cos 210°, tan 210°의 값을 구하여라.',
      steps: [
        { text: '210° = 180° + 30° → 30°의 점을 원점에 대해 반대로 보낸 자리(3사분면).' },
        { text: '좌표 (−cos 30°, −sin 30°) = (−√3/2, −1/2).' },
        { text: 'sin 210° = −1/2, cos 210° = −√3/2, tan 210° = sin/cos = 1/√3.' }
      ],
      answer: 'sin −1/2, cos −√3/2, tan √3/3',
      tip: '3사분면에서는 sin, cos이 모두 음수라 tan은 양수다.'
    },
    {
      tag: '그래프', title: 'y = 3 sin 2x',
      problem: '함수 y = 3 sin 2x의 최댓값, 최솟값, 주기를 구하여라.',
      steps: [
        { text: 'sin 2x는 −1부터 1까지 → 3을 곱하면 −3부터 3까지.' },
        { text: '최댓값 3, 최솟값 −3 (진폭 3).' },
        { text: '주기 = 2π ÷ 2 = π. x가 π만큼 가면 2x는 2π만큼 간다.' }
      ],
      answer: '최댓값 3, 최솟값 −3, 주기 π',
      tip: '최댓값과 최솟값은 a와 d로, 주기는 b로만 정해진다.'
    },
    {
      tag: '모델링', title: '서울의 낮 길이',
      problem: '서울의 낮 길이(시간)를 L(d) = 12.2 + 2.6 sin(2π(d − 80)/365)로 나타낼 수 있다(d는 1월 1일부터 센 날짜). 가장 긴 날과 가장 짧은 날의 낮 길이는?',
      steps: [
        { text: 'sin이 1일 때 최대: 12.2 + 2.6 = 14.8시간(약 14시간 48분).' },
        { text: 'sin이 −1일 때 최소: 12.2 − 2.6 = 9.6시간(약 9시간 36분).' },
        { text: '최대는 2π(d − 80)/365 = π/2, 곧 d ≈ 171(6월 20일경, 하지).' }
      ],
      answer: '약 14.8시간, 약 9.6시간',
      tip: 'd = 80(3월 21일경, 춘분)에서 sin 0 = 0이라 낮 길이가 중심값 12.2시간이다.'
    }
  ],

  problems: [
    {
      level: 1, step: 1, unit: '°', answer: 120, tol: 0.001,
      gen: R => { const [n, d] = R.pick([[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6], [7, 6], [5, 4], [4, 3], [3, 2], [5, 3], [7, 4], [11, 6]]); return { text: `${n === 1 ? '' : n}π/${d} 라디안은 몇 도인가?`, answer: 180 * n / d, hints: ['π = 180°', `180 × ${n} ÷ ${d}`, '도로 바꾼다'], solution: `${180 * n / d}°` }; },
      text: '2π/3 라디안은 몇 도인가?',
      hints: ['π = 180°', '180 × 2 ÷ 3', '도로 바꾼다'],
      solution: '120°'
    },
    {
      level: 1, step: 1, unit: 'π', answer: 0.75, tol: 0.001,
      gen: R => { const deg = R.pick([45, 90, 135, 225, 270, 315, 18, 36, 72, 144, 270, 450]); return { text: `${deg}°는 □π 라디안이다. □를 소수로 쓰면?`, answer: deg / 180, hints: ['180° = π', `${deg} ÷ 180`, '소수로'], solution: `${deg / 180}π` }; },
      text: '135°는 □π 라디안이다. □를 소수로 쓰면?',
      hints: ['180° = π', '135 ÷ 180', '소수로'],
      solution: '0.75π (= 3π/4)'
    },
    {
      level: 2, step: 1, unit: 'π cm', answer: 3, tol: 0.001,
      gen: R => { const d = R.pick([2, 3, 4, 6]), r = d * R.int(1, 5); return { text: `반지름 ${r} cm, 중심각 π/${d}인 부채꼴의 호의 길이는 □π cm이다. □는?`, answer: r / d, hints: ['호 = 반지름 × 중심각(라디안)', `${r} × π/${d}`, `${r} ÷ ${d}`], solution: `${r / d}π cm` }; },
      text: '반지름 12 cm, 중심각 π/4인 부채꼴의 호의 길이는 □π cm이다. □는?',
      hints: ['호 = 반지름 × 중심각(라디안)', '12 × π/4', '12 ÷ 4'],
      solution: '3π cm'
    },
    {
      level: 2, step: 2, unit: '', answer: -0.5, tol: 0.001,
      gen: R => { const deg = R.pick([30, 150, 210, 330, 90, 270, 180, 390, 510]); const v = Math.round(Math.sin(deg * Math.PI / 180) * 100) / 100; return { text: `sin ${deg}°의 값은? (음수는 ± 버튼)`, answer: v, hints: ['단위원 위 점의 y좌표', `${deg}°는 몇 사분면?`, '기준각 30° 또는 90°'], solution: `sin ${deg}° = ${v}` }; },
      text: 'sin 210°의 값은? (음수는 ± 버튼)',
      hints: ['단위원 위 점의 y좌표', '210°는 3사분면', '기준각 30°'],
      solution: 'sin 210° = −0.5'
    },
    {
      level: 2, step: 2, unit: '', answer: -0.5, tol: 0.001,
      gen: R => { const deg = R.pick([60, 120, 240, 300, 0, 180, 420]); const v = Math.round(Math.cos(deg * Math.PI / 180) * 100) / 100 || 0; return { text: `cos ${deg}°의 값은? (음수는 ± 버튼)`, answer: v, hints: ['단위원 위 점의 x좌표', `${deg}°는 어디?`, '기준각 60°'], solution: `cos ${deg}° = ${v}` }; },
      text: 'cos 120°의 값은? (음수는 ± 버튼)',
      hints: ['단위원 위 점의 x좌표', '120°는 2사분면', '기준각 60°'],
      solution: 'cos 120° = −0.5'
    },
    {
      level: 2, step: 3, unit: 'π', answer: 1, tol: 0.001,
      gen: R => { const [b, txt] = R.pick([[2, '2'], [4, '4'], [3, '3'], [0.5, '½'], [1, '']]); return { text: `y = sin ${txt}x의 주기는 □π이다. □는?`, answer: r2(2 / b), hints: ['주기 = 2π ÷ b', `2π ÷ ${b}`, 'b가 클수록 짧다'], solution: `${r2(2 / b)}π` }; },
      text: 'y = sin 2x의 주기는 □π이다. □는?',
      hints: ['주기 = 2π ÷ b', '2π ÷ 2', 'b가 클수록 짧다'],
      solution: 'π (□ = 1)'
    },
    {
      level: 2, step: 4, unit: '', answer: 7, tol: 0.001,
      gen: R => { const a = R.int(1, 6), d = R.int(-3, 6); return { text: `y = ${a} sin x ${d < 0 ? '− ' + (-d) : '+ ' + d}의 최댓값은?`, answer: a + d, hints: ['sin x의 최댓값은 1', `${a} × 1 ${d < 0 ? '− ' + (-d) : '+ ' + d}`, '진폭 + 중심선'], solution: `${a + d}` }; },
      text: 'y = 4 sin x + 3의 최댓값은?',
      hints: ['sin x의 최댓값은 1', '4 × 1 + 3', '진폭 + 중심선'],
      solution: '7'
    },
    {
      level: 3, step: 2, unit: '', answer: -0.8, tol: 0.001,
      gen: R => { const [s, c] = R.pick([[0.6, 0.8], [0.8, 0.6], [0.28, 0.96], [0.96, 0.28]]); return { text: `θ가 2사분면의 각이고 sin θ = ${s}일 때, cos θ는? (음수는 ± 버튼)`, answer: -c, hints: ['sin²θ + cos²θ = 1', `cos²θ = 1 − ${r2(s * s)} = ${r2(c * c)}`, '2사분면에서 cos은 음수'], solution: `cos θ = ${-c}` }; },
      text: 'θ가 2사분면의 각이고 sin θ = 0.6일 때, cos θ는? (음수는 ± 버튼)',
      hints: ['sin²θ + cos²θ = 1', 'cos²θ = 1 − 0.36 = 0.64', '2사분면에서 cos은 음수'],
      solution: 'cos θ = −0.8'
    },
    {
      level: 1, step: 3, unit: '', tol: 0, choices: ['2π', 'π', 'π/2', '4π'], answer: 0,
      text: 'y = cos x의 주기는?',
      hints: ['단위원을 한 바퀴', '360°', '라디안으로'],
      solution: '한 바퀴 2π마다 같은 값이 반복된다'
    },
    {
      level: 4, step: 4, unit: 'm', answer: 65, tol: 0.01,
      passage: '대관람차의 칸은 반지름 a m인 원 위를 일정한 빠르기로 돈다. 바퀴 중심의 높이가 d m이고 한 바퀴에 T분이 걸리며 맨 아래에서 출발하면, t분 뒤 칸의 높이는 h(t) = d − a cos(2πt/T)이다. 1/4바퀴(T/4) 뒤에는 cos(π/2) = 0이라 중심 높이, 1/2바퀴 뒤에는 cos π = −1이라 꼭대기에 있다.',
      gen: R => { const a = R.pick([20, 30, 40, 50]), d = a + R.pick([5, 10]), T = R.pick([12, 18, 24, 30]); const [frac, cv, lab] = R.pick([[1 / 4, 0, '1/4'], [1 / 2, -1, '1/2'], [1 / 6, 0.5, '1/6'], [1 / 3, -0.5, '1/3'], [2 / 3, -0.5, '2/3']]); const t = T * frac; return { text: `반지름 ${a} m, 중심 높이 ${d} m, 한 바퀴 ${T}분인 대관람차에 맨 아래에서 탔다. ${t}분 뒤 높이는 몇 m인가?`, answer: d - a * cv, hints: [`${t}분 = ${lab}바퀴 → 돈 각 2π × ${lab}`, `cos(그 각) = ${cv}`, `${d} − ${a} × (${cv})`], solution: `${d - a * cv} m` }; },
      text: '반지름 40 m, 중심 높이 45 m, 한 바퀴 18분인 대관람차에 맨 아래에서 탔다. 6분 뒤 높이는 몇 m인가?',
      hints: ['6분 = 1/3바퀴 → 돈 각 2π/3', 'cos(2π/3) = −0.5', '45 − 40 × (−0.5)'],
      solution: '65 m'
    }
  ],

  application: {
    title: '대관람차에서 사진 찍기 좋은 시간',
    sim: 'plot',
    story: '반지름 40 m, 중심 높이 45 m, 한 바퀴에 20분 걸리는 대관람차에 맨 아래에서 탔다. 높이 70 m 이상에서는 강 건너 야경이 다 보여 사진이 잘 나온다. 타고 나서 몇 분부터 몇 분까지 사진을 찍을 수 있을까?',
    tex: 'h(t) = 45 - 40\\cos\\frac{2\\pi t}{20}',
    assumption: '대관람차는 일정한 빠르기로 돌고, 탑승 순간 칸은 맨 아래(높이 5 m)에 있다고 했다.',
    plot: {
      label: '탑승 후 시간 t', unit: '분', min: 0, max: 20, step: 0.25, def: 5,
      xTicks: [0, 5, 10, 15, 20], xFmt: t => t + '', yMax: 95, yLabel: '높이 (m)',
      f: h,
      good: t => h(t) >= 70 - 1e-9,
      lines: [{ y: 70, label: '야경 70 m' }],
      result: t => { const v = h(t); return { info: `t = ${t}분 → 높이 <b>${v.toFixed(1)} m</b>`, text: v >= 70 - 1e-9 ? '지금 찍자!' : t < 10 ? '아직 낮다 — 조금 기다리자' : '이미 내려가는 중', ok: v >= 70 - 1e-9 }; }
    },
    problem: {
      unit: 'm', answer: 85, tol: 0.01, step: 4, needs: ['tr'],
      gen: R => { const t = R.pick([0, 5, 10, 15, 20]); const v = Math.round(h(t)); return { text: `h(t) = 45 − 40 cos(2πt/20)일 때, 탑승 ${t}분 뒤 높이는 몇 m인가?`, answer: v, hints: [`돈 각 2π × ${t}/20`, `cos(${t * 18}°) = ${Math.round(Math.cos(t * 18 * D))}`, `45 − 40 × (${Math.round(Math.cos(t * 18 * D))})`], solution: `${v} m` }; },
      text: 'h(t) = 45 − 40 cos(2πt/20)일 때, 탑승 10분 뒤 높이는 몇 m인가?',
      hints: ['돈 각 2π × 10/20 = π', 'cos π = −1', '45 − 40 × (−1)'],
      solution: '85 m'
    },
    cases: [
      { title: '전기와 통신', body: '가정의 교류 전기는 1초에 60번 방향이 바뀌는 사인파이고, 라디오·휴대폰은 정해진 진동수의 사인파에 소리와 데이터를 실어 보낸다.' },
      { title: '계절과 기후 예측', body: '기온·낮 길이·전력 사용량처럼 1년 주기로 반복되는 자료는 사인 곡선으로 맞춘 뒤, 남는 차이를 따로 분석해 내년을 예측한다.' },
      { title: '게임과 애니메이션', body: '캐릭터가 둥둥 떠 있는 움직임, 물결, 흔들리는 나뭇잎은 높이 = a sin(bt)로 만든다. a로 흔들림 크기를, b로 빠르기를 정한다.' }
    ],
    conclusion: '45 − 40 cos(2πt/20) ≥ 70에서 cos(2πt/20) ≤ −0.625, 이를 만족하는 t는 약 7.1분부터 12.9분까지 — 한 바퀴 20분 중 약 5.7분이다. 꼭대기 근처에서는 높이가 천천히 변해 시간이 넉넉하다. 원운동의 높이를 시간의 함수로 쓰면 삼각함수가 되고, 진폭·주기·중심선만 알면 어떤 반복이든 식으로 그릴 수 있다.'
  },

  next: [
    { level: '고등', title: '미분', why: 'sin x의 기울기는 cos x.' },
    { level: '고등', title: '삼각함수의 덧셈정리', why: 'sin(a + b)를 sin, cos으로 푼다.' },
    { level: '대학', title: '푸리에 급수', why: '모든 주기 함수를 사인의 합으로.' }
  ]
  };
})();
