// 단원 콘텐츠: 고등 수학 — 미분
window.UNITS = window.UNITS || {};
window.UNITS['derivative'] = {
  id: 'derivative',
  subject: 'math',
  level: 'high',
  title: '미분',
  summaryTex: "\\begin{gathered} f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h} \\\\ (x^n)' = n x^{n-1} \\end{gathered}",
  style: 'sketch',
  question: {
    title: '"지금 이 순간의 속도"는 어떻게 잴 수 있을까?',
    body: '속도는 거리 ÷ 시간이다. 그런데 "바로 이 순간"은 시간이 0이다. 0으로 나눌 수는 없는데, 자동차 속도계는 어떻게 지금 이 순간의 속도를 보여 줄까? 2천 년 넘게 철학자들을 괴롭힌 이 질문의 답이 미분이다.',
    art: 'instant-sketch-graph',
    artCaption: '2초 순간을 가운데 두고 1초, 0.5초, 0.1초로 구간을 줄이면 평균 속도(할선의 기울기)가 25 → 22.5 → 20.5 m/s로 줄어 접선의 기울기 20 m/s에 다가간다. 이 값이 속도계가 보여 주는 순간 속도, 곧 미분이다. (그래프는 s = 5t², 유도 단계와 같은 식)'
  },

  prerequisites: [
    {
      id: 'slope', title: '일차함수의 기울기', level: '중등', unitId: 'linear-function',
      why: '유도 1·3단계: 평균 속도는 두 점을 이은 직선의 기울기이고, 순간 속도는 접선의 기울기다.',
      refresher: '두 점 (x₁, y₁), (x₂, y₂) 를 지나는 직선의 기울기는 y가 늘어난 양 ÷ x가 늘어난 양이다.',
      tex: '\\text{기울기} = \\frac{y_2 - y_1}{x_2 - x_1}',
      check: { q: '(1, 3) 과 (3, 11) 을 지나는 직선의 기울기는?', options: ['4', '8', '2', '7'], answer: 0, explain: '(11 − 3) ÷ (3 − 1) = 8 ÷ 2 = 4' }
    },
    {
      id: 'expand2', title: '(a + h)² 전개', level: '중등', unitId: 'exponent-laws',
      why: '유도 2단계: 5(1 + h)² 를 풀어야 평균 속도가 h 에 대한 식으로 정리된다.',
      refresher: '(a + h)² = a² + 2ah + h². 가운데 항이 두 번 생긴다는 것을 잊지 말자.',
      tex: '(a + h)^2 = a^2 + 2ah + h^2',
      check: { q: '(1 + h)² 을 전개하면?', options: ['1 + 2h + h²', '1 + h²', '1 + h + h²', '2 + 2h'], answer: 0, explain: '1² + 2 × 1 × h + h²' }
    },
    {
      id: 'speed-avg', title: '평균 속력', level: '중등', unitId: 'speed',
      why: '유도 1단계: 평균 속력 = 간 거리 ÷ 걸린 시간에서 출발한다.',
      refresher: '1시간에 60 km를 갔다면, 중간에 빨랐다 느렸다 했어도 평균 속력은 60 km/h 다. 평균은 구간 전체만 보고 그 안의 사정은 모른다.',
      tex: '\\bar{v} = \\frac{\\Delta s}{\\Delta t}',
      check: { q: '2초부터 5초까지 거리가 10 m 에서 40 m 로 늘었다. 평균 속력은?', options: ['10 m/s', '8 m/s', '30 m/s', '6 m/s'], answer: 0, explain: '(40 − 10) ÷ (5 − 2) = 30 ÷ 3 = 10 m/s' }
    }
  ],
  chain: {
    before: [{ title: '일차함수', level: '중등', unitId: 'linear-function' }, { title: '함수의 극한과 연속', level: '고등', unitId: 'function-limit' }],
    after: [{ title: '적분', level: '고등', unitId: 'integral' }, { title: '미분방정식', level: '대학', unitId: 'ode' }]
  },

  story: {
    lead: '"날아가는 화살은 매 순간 멈춰 있다"는 역설에서, 인공지능이 배우는 방법까지.',
    terms: [
      { term: '미분', hanja: '微分 — 작을 미(微), 나눌 분(分)', meaning: '아주 작게 나눠서 변화를 본다는 뜻. 함수가 한 점에서 얼마나 빠르게 변하는지를 구한다.', trap: '미분은 "작게 나눈 조각"이 아니라 "조각이 0으로 줄어들 때 비율이 다가가는 값"이다.' },
      { term: '도함수', hanja: '導函數 — 이끌 도(導)', meaning: '원래 함수 f(x) 에서 "이끌어 낸" 새 함수 f\'(x). 각 x에서의 순간 변화율을 알려 준다.', trap: "f'(2) 는 x = 2 에서의 기울기 하나(숫자)이고, f'(x) 는 모든 점의 기울기를 담은 함수다." },
      { term: '극한', hanja: '極限 — 다할 극, 한계 한', meaning: '어떤 값에 한없이 가까이 다가갈 때 도착하는 목표 값. lim 으로 쓴다.', trap: '극한은 "그 값을 넣은 결과"가 아니다. h = 0 을 넣으면 0/0 이 되지만, h 가 0에 다가갈 때의 목표 값은 존재할 수 있다.' },
      { term: '접선', hanja: '接線 — 닿을 접(接)', meaning: '곡선에 한 점에서 살짝 닿는 직선. 그 기울기가 그 점의 미분값이다.', trap: '접선이 곡선과 딱 한 점에서만 만나야 하는 것은 아니다. 다른 곳에서 다시 만날 수도 있다.' }
    ],
    history: [
      { when: '기원전 5세기', who: '제논 (그리스)', title: '날아가는 화살의 역설', body: '"화살은 매 순간 한 자리에 있다. 한 자리에 있는 것은 멈춰 있다. 그러니 화살은 날지 않는다." 순간의 움직임을 설명할 말이 없던 시절의 수수께끼다.' },
      { when: '1630년대', who: '페르마 (프랑스)', title: '접선과 최댓값', body: '곡선의 접선을 긋고 함수가 가장 커지는 곳을 찾는 방법을 고안했다. 아주 작은 양을 더했다가 마지막에 없애는, 미분과 거의 같은 계산이었다.', art: 'secant-tangent', artCaption: '두 점을 잇는 할선(흐린 선)이 점이 다가갈수록 접선(진한 선)에 가까워진다. 페르마가 찾던 접선이 바로 이 선이다.' },
      { when: '1665 ~ 1666년', who: '아이작 뉴턴 (영국)', title: '흐르는 양의 계산', body: '흑사병으로 대학이 문을 닫은 동안 고향에서 "유율법"을 만들었다. 움직이는 점의 위치가 흐르듯 변하는 속도를 계산하는 방법이었다.', img: { file: 'derivative-newton-fluxions-1736.gif', remote: 'https://en.wikipedia.org/wiki/Special:FilePath/The_method_of_fluxions_and_infinite_series_p.20.gif?width=640', alt: '뉴턴 『유율법과 무한급수』 1736년 영어판 20쪽', caption: '뉴턴 『유율법과 무한급수』 영어판(1736) 20쪽 — 변하는 양을 "유량(fluent)", 그 변하는 빠르기를 "유율(fluxion)"이라 부르는 대목. 1671년에 썼지만 뉴턴이 죽은 뒤에야 출판되었다.', credit: '출처: 위키미디어 커먼즈 · 퍼블릭 도메인' } },
      { when: '1684년', who: '라이프니츠 (독일)', title: '첫 미분 논문과 dy/dx', body: '미분 계산법을 처음 논문으로 발표하고 dy/dx, ∫ 같은 기호를 만들었다. 오늘날 우리가 쓰는 기호는 대부분 라이프니츠의 것이다.', img: { file: 'derivative-leibniz-1684.jpg', remote: 'https://en.wikipedia.org/wiki/Special:FilePath/Leibniz-Acta-1684-NovaMethodus.jpg?width=640', alt: '라이프니츠 「극대와 극소에 관한 새로운 방법」 1684년 학술지 첫 쪽', caption: '라이프니츠 「극대와 극소에 관한 새로운 방법」(Nova Methodus), 학술지 『악타 에루디토룸』 1684년 10월호 467쪽. 미분을 처음 발표한 논문이다.', credit: '출처: 위키미디어 커먼즈 · 퍼블릭 도메인' } },
      { when: '1734년', who: '버클리 주교 (영국)', title: '"사라진 양의 유령"', body: '아주 작은 양을 "0이 아니라서 나눴다가, 0이라서 버리는" 계산은 모순이라고 날카롭게 비판했다. 이 비판에 답하는 데 100년이 걸렸다.', img: { file: 'derivative-berkeley-analyst-1734.jpg', remote: 'https://en.wikipedia.org/wiki/Special:FilePath/The_Analyst_(book_cover).jpg?width=640', alt: '버클리 『해석가』 1734년 초판 표지', caption: '버클리 『해석가』(The Analyst, 1734) 초판 표지. 부제는 "신앙 없는 수학자에게 보내는 글"이다.', credit: '출처: 위키미디어 커먼즈 · 퍼블릭 도메인' } },
      { when: '1821년 이후', who: '코시 · 바이어슈트라스', title: '극한으로 엄밀하게', body: '"아주 작은 양" 대신 "한없이 가까이 다가간다"는 극한 개념으로 미분을 다시 세웠다. 버클리의 비판에 대한 수학의 답이다.', img: { file: 'derivative-cauchy-1829.jpg', remote: 'https://en.wikipedia.org/wiki/Special:FilePath/Cauchy_-_Le%C3%A7ons_sur_le_calcul_diff%C3%A9rentiel,_1829_-_576181_F.jpg?width=640', alt: '코시 『미분학 강의』 1829년 표지', caption: '코시 『미분학 강의』(Leçons sur le calcul différentiel, 1829) 표지. 극한으로 미분을 정의하는 방식이 담긴 강의록이다.', credit: '출처: 위키미디어 커먼즈(BEIC 디지털 도서관) · 퍼블릭 도메인' } },
      { when: '지금', who: '공학 · 인공지능', title: '가장 가파른 내리막 찾기', body: '인공지능은 오차를 줄이는 방향을 미분으로 계산해 조금씩 내려가며 학습한다(경사하강법). 속도계, 로켓 궤도, 경제의 한계비용도 모두 미분이다.', art: 'gradient-descent', artCaption: '경사하강법: 지금 위치의 기울기(미분값)를 보고 내리막 쪽으로 조금씩 움직이면 오차가 가장 작은 곳에 다다른다.', tag: '지금' },
      { when: '앞으로', who: '대학 수학', title: '변수가 여러 개라면', body: '산의 높이처럼 위치(x, y)에 따라 변하는 양은 편미분과 기울기 벡터로 다룬다. 변화율 사이의 관계식은 미분방정식이 된다.', tag: '앞으로' }
    ],
    principles: [
      { q: '왜 h = 0 을 바로 넣으면 안 될까?', a: '(f(1 + h) − f(1)) / h 에 h = 0 을 넣으면 0/0 으로 의미가 없다. 그래서 먼저 식을 정리해 h 로 나누는 일을 끝낸 뒤(10 + 5h), 그다음에 h 를 0으로 보낸다. 순서가 중요하다.', art: 'p-zero-over-zero', artCaption: 'f(x) = 5x²의 x = 1에서: h를 줄일수록 10에 다가가지만, h = 0을 바로 넣으면 0/0이다.' },
      { q: '미분값은 그래프에서 무엇일까?', a: '두 점을 잇는 직선(할선)의 기울기가 평균 변화율이다. 두 번째 점을 첫 점 쪽으로 한없이 미끄러뜨리면 할선은 그 점의 접선이 된다. 미분값은 접선의 기울기다.', art: 'p-secant-sk' },
      { q: '최댓값에서는 왜 미분값이 0일까?', a: '산꼭대기에서는 오르막도 내리막도 아니라 접선이 수평이다. 그래서 "가장 큰 곳·가장 작은 곳"을 찾고 싶으면 미분해서 0이 되는 곳을 찾는다. 응용 문제에서 상자 부피를 최대로 만드는 것도 이 원리다.', art: 'p-max-zero' }
    ],
    funFacts: [
      { t: '뉴턴과 라이프니츠는 누가 먼저 미분을 발명했는지 격하게 다퉜다. 영국 왕립학회의 조사 보고서는 사실상 뉴턴 자신이 쓴 것으로 알려져 있다. 오늘날에는 두 사람이 각자 독립적으로 발명했다고 본다.', art: 'f-priority' },
      { t: '영국은 뉴턴의 불편한 기호를 고집하다가 대륙 수학에 한동안 뒤처졌다는 평가가 있다. 좋은 기호는 생각을 돕는다.', art: 'f-notation' },
      { t: "f' 처럼 작은 따옴표(프라임)를 붙이는 기호는 라그랑주가 퍼뜨렸다.", art: 'f-prime' }
    ]
  },

  derivation: [
    {
      title: '평균 속도부터',
      text: '공을 떨어뜨리면 t초 동안 떨어진 거리는 약 s = 5t² (m) 이다. 1초에서 2초 사이의 평균 속도는 간 거리 ÷ 걸린 시간이다.',
      needs: ['speed-avg', 'slope'],
      tex: '\\bar{v} = \\frac{s(2) - s(1)}{2 - 1} = \\frac{20 - 5}{1} = 15 \\text{ m/s}',
      why: '그래프로 보면 (1, 5) 와 (2, 20) 을 이은 직선의 기울기다. 하지만 1초 "순간"의 속도는 이보다 작을 것이다. 공은 점점 빨라지고 있으니까.'
    },
    {
      title: '구간을 h 로 좁히기',
      text: '1초에서 (1 + h)초까지로 구간을 줄여 보자. 평균 속도를 h 에 대한 식으로 정리하면?',
      needs: ['expand2'],
      blank: {
        options: ['10 + 5h', '10 + h', '5 + 5h', '10h + 5'],
        answer: 0,
        wrong: '5(1 + h)² = 5 + 10h + 5h² 이다. 여기서 s(1) = 5 를 빼면 10h + 5h², 이것을 h 로 나눈다.'
      },
      tex: '\\frac{5(1+h)^2 - 5}{h} = \\frac{10h + 5h^2}{h} = 10 + 5h',
      why: 'h 로 나누는 일을 먼저 끝냈다. 이제 식 어디에도 0으로 나누는 곳이 없다. h = 1 이면 15(1단계 답), h = 0.1 이면 10.5, h = 0.01 이면 10.05…'
    },
    {
      title: 'h 를 0으로: 순간 속도',
      text: 'h 가 0에 한없이 다가가면 10 + 5h 는 10 에 다가간다. 이것이 1초 순간의 속도다.',
      needs: ['slope'],
      tex: 'v(1) = \\lim_{h \\to 0} (10 + 5h) = 10 \\text{ m/s}',
      why: 'h 를 0으로 "놓는" 것이 아니라 0으로 "보낸다". 10.5, 10.05, 10.005… 가 다가가는 목표가 10 이다. 버클리의 비판에 대한 극한의 답이 바로 이 생각이다.',
      history: '1684년 라이프니츠는 이 계산을 dy/dx 로 썼다. "y의 아주 작은 변화 ÷ x의 아주 작은 변화"라는 뜻이 기호에 그대로 담겨 있다.'
    },
    {
      title: '어떤 함수든: 도함수',
      text: '같은 방법을 f(x) 와 아무 점 x 에 적용한 것이 미분의 정의다. f(x) = x² 이면 (x + h)² − x² = 2xh + h² 이므로, 도함수 f\'(x) 는?',
      needs: ['expand2'],
      blank: {
        options: ['2x', 'x', '2', 'x^2 / 2'],
        answer: 0,
        wrong: '(2xh + h²) ÷ h = 2x + h. 이제 h 를 0으로 보내면?'
      },
      tex: "f'(x) = \\lim_{h \\to 0}\\frac{f(x+h) - f(x)}{h}, \\qquad (x^n)' = n x^{n-1}",
      why: '같은 계산을 x³, x⁴ … 에 하면 규칙이 보인다. 지수가 앞으로 내려오고 지수는 하나 줄어든다. 5t² 를 미분하면 10t, t = 1 이면 10. 앞의 계산과 같다.'
    }
  ],
  insight: '미분은 "아주 짧은 구간의 평균 변화율"을 구간이 0으로 줄어드는 끝까지 밀어붙인 것이다. 그래프에서는 접선의 기울기, 운동에서는 순간 속도다.',

  problems: [
    {
      level: 1, step: 1, unit: 'm/s', answer: 25, tol: 0.01,
      gen: R => { const a = R.int(1, 4), b = a + R.int(1, 2); return { text: `떨어진 거리가 s = 5t² 일 때, ${a}초에서 ${b}초 사이의 평균 속도는?`, answer: 5 * (a + b), hints: [`s(${a}) = ${5 * a * a}, s(${b}) = ${5 * b * b}`, '평균 속도 = 거리 차 ÷ 시간 차', `(${5 * b * b} − ${5 * a * a}) ÷ ${b - a}`], solution: `${5 * (b * b - a * a)} ÷ ${b - a} = ${5 * (a + b)} m/s` }; },
      text: '떨어진 거리가 s = 5t² 일 때, 2초에서 3초 사이의 평균 속도는?',
      hints: ['s(2) = 20, s(3) = 45', '평균 속도 = 거리 차 ÷ 시간 차', '(45 − 20) ÷ 1'],
      solution: '25 ÷ 1 = 25 m/s'
    },
    {
      level: 1, step: 4, unit: '', answer: 12, tol: 0.01,
      gen: R => { const n = R.int(2, 4), x = R.int(1, 3), v = n * Math.pow(x, n - 1); return { text: `f(x) = x${n === 2 ? '²' : n === 3 ? '³' : '⁴'} 일 때 f'(${x}) 의 값은?`, answer: v, hints: ['(xⁿ)\' = n xⁿ⁻¹', `f'(x) = ${n}x${n - 1 === 1 ? '' : n - 1 === 2 ? '²' : '³'}`, `x = ${x} 를 넣는다.`], solution: `f'(${x}) = ${n} × ${x}^${n - 1} = ${v}` }; },
      text: "f(x) = x³ 일 때 f'(2) 의 값은?",
      hints: ["(xⁿ)' = n xⁿ⁻¹", "f'(x) = 3x²", 'x = 2 를 넣는다.'],
      solution: "f'(2) = 3 × 4 = 12"
    },
    {
      level: 2, step: 4, unit: '', answer: 8, tol: 0.01,
      gen: R => { const a = R.int(2, 5), b = R.int(1, 6), x = R.int(1, 3), v = 2 * a * x + b; return { text: `f(x) = ${a}x² + ${b}x 일 때 f'(${x}) 의 값은?`, answer: v, hints: ['각 항을 따로 미분한다.', `f'(x) = ${2 * a}x + ${b}`, `x = ${x} 대입`], solution: `f'(${x}) = ${2 * a} × ${x} + ${b} = ${v}` }; },
      text: "f(x) = 3x² + 2x 일 때 f'(1) 의 값은?",
      hints: ['각 항을 따로 미분한다.', "f'(x) = 6x + 2", 'x = 1 대입'],
      solution: "f'(1) = 6 + 2 = 8"
    },
    {
      level: 2, step: 3, unit: 'm/s', answer: 30, tol: 0.01,
      gen: R => { const t = R.int(2, 6); return { text: `떨어진 거리가 s = 5t² 일 때, ${t}초 순간의 속도는?`, answer: 10 * t, hints: ['순간 속도 = s 를 미분한 값', "s' = 10t", `t = ${t}`], solution: `v = 10 × ${t} = ${10 * t} m/s` }; },
      text: '떨어진 거리가 s = 5t² 일 때, 3초 순간의 속도는?',
      hints: ['순간 속도 = s 를 미분한 값', "s' = 10t", 't = 3'],
      solution: 'v = 10 × 3 = 30 m/s'
    },
    {
      level: 3, step: 4, unit: 'm²', answer: 100, tol: 0.01,
      gen: R => { const P = R.pick([24, 32, 40, 48, 60]), s = P / 4; return { text: `길이 ${P} m 울타리로 직사각형 밭을 두르려 한다. 밭의 넓이가 가장 클 때 그 넓이는?`, answer: s * s, hints: [`가로를 x 라 하면 세로는 ${P / 2} − x`, `넓이 A = x(${P / 2} − x), A' = ${P / 2} − 2x`, `A' = 0 → x = ${s}`], solution: `x = ${s}, 세로 ${s} → 정사각형일 때 최대, 넓이 ${s * s} m²` }; },
      text: '길이 40 m 울타리로 직사각형 밭을 두르려 한다. 밭의 넓이가 가장 클 때 그 넓이는?',
      hints: ['가로를 x 라 하면 세로는 20 − x', "넓이 A = x(20 − x), A' = 20 − 2x", "A' = 0 → x = 10"],
      solution: 'x = 10, 세로 10 → 정사각형일 때 최대, 넓이 100 m²'
    }
  ],

  application: {
    title: '가장 많이 담기는 상자',
    sim: 'plot',
    story: '가로세로 30 cm 정사각형 판지의 네 귀퉁이에서 한 변이 x cm 인 정사각형을 잘라 내고 접으면 뚜껑 없는 상자가 된다. 너무 조금 자르면 납작하고, 너무 많이 자르면 바닥이 좁다. 부피가 가장 큰 x는 얼마일까? 포장 설계에서 실제로 쓰는 계산이다.',
    tex: 'V(x) = x(30 - 2x)^2 = 4x^3 - 120x^2 + 900x',
    assumption: '판지 두께와 접는 여유는 생략.',
    plot: {
      label: '잘라 낼 한 변 x 를 바꿔 보세요', unit: 'cm', min: 0.5, max: 14.5, step: 0.5, def: 3, xMin: 0, xMax: 15,
      xTicks: [0, 3, 6, 9, 12, 15], xFmt: t => t + 'cm', yMax: 2200, yLabel: '부피 (cm³)',
      f: x => x * (30 - 2 * x) * (30 - 2 * x),
      result: x => { const V = x * (30 - 2 * x) * (30 - 2 * x), d = 12 * x * x - 240 * x + 900; return { info: `바닥 ${30 - 2 * x} × ${30 - 2 * x} cm, 높이 ${x} cm → 부피 <b>${V.toFixed(0)} cm³</b> · V'(x) = ${d.toFixed(0)}`, text: Math.abs(d) < 1e-9 ? '접선이 수평! 여기가 최대입니다' : d > 0 ? '아직 오르막 — x를 늘려 보세요' : '내리막 — x를 줄여 보세요', ok: Math.abs(d) < 1e-9 }; }
    },
    problem: {
      unit: 'cm', answer: 5, tol: 0.01, step: 4, needs: ['slope'],
      gen: R => { const L = R.pick([12, 18, 24, 30, 36]), x = L / 6; return { text: `가로세로 ${L} cm 판지로 같은 상자를 만들 때, 부피가 가장 큰 x는 몇 cm일까?`, answer: x, hints: [`V = x(${L} − 2x)²`, `V' = (${L} − 2x)(${L} − 6x)`, `V' = 0 → x = ${L / 2} 또는 ${x}`], solution: `x = ${L / 2} 이면 바닥이 없으니 x = ${x} cm (판지 한 변의 1/6)` }; },
      text: '부피가 가장 큰 x는 몇 cm일까?',
      hints: ["V' = 12x² − 240x + 900", "V' = 12(x − 5)(x − 15)", "V' = 0 → x = 5 또는 15"],
      solution: 'x = 15 이면 바닥이 사라지므로 x = 5 cm. 이때 부피 5 × 20 × 20 = 2000 cm³'
    },
    conclusion: '부피 곡선의 꼭대기에서 접선은 수평이고 미분값은 0이다. 그래서 "가장 큰 값"을 찾는 문제는 "미분해서 0이 되는 곳"을 찾는 문제로 바뀐다. 판지 크기가 바뀌어도 답은 늘 한 변의 1/6이다.'
  },

  next: [
    { level: '고등', title: '적분', why: '미분을 거꾸로 하면 넓이가 나온다. 미적분학의 기본정리.' },
    { level: '대학', title: '테일러 급수', why: '미분값만 알면 sin x 같은 함수를 다항식으로 흉내 낼 수 있다.' },
    { level: '대학', title: '다변수 미적분', why: '산비탈에서 가장 가파른 방향은? 인공지능 학습의 원리.' }
  ]
};
