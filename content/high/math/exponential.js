// 단원 콘텐츠: 고등 수학 — 지수·로그와 복리
window.UNITS = window.UNITS || {};
window.UNITS['exponential'] = {
  id: 'exponential',
  subject: 'math',
  level: 'high',
  title: '지수·로그와 복리',
  summaryTex: 'A = P(1+r)^n \\qquad n = \\log_{1+r} 2 \\approx \\frac{72}{r(\\%)}',
  style: 'sketch',
  question: {
    title: '돈이 두 배가 되려면 몇 년이 걸릴까?',
    body: '은행원들은 "72를 이자율로 나누면 된다"고 말한다. 연 6%면 12년, 연 8%면 9년. 이 이상한 계산법은 어디서 왔고, 왜 맞을까? 답을 찾으려면 "곱하기를 거꾸로 묻는" 새로운 도구, 로그가 필요하다.',
    art: 'ex-intro',
    artCaption: '연 6%면 72 ÷ 6 = 12년마다 두 배: 12년에 2배, 24년에 4배, 36년에 8배. 곱하기가 거듭될 때 \'몇 번 곱했나\'를 거꾸로 묻는 도구가 로그다.'
  },

  prerequisites: [
    {
      id: 'power', title: '거듭제곱과 지수법칙', level: '중등', unitId: 'exponent-laws',
      why: '유도 2단계: 매년 같은 수를 곱하는 것을 거듭제곱으로 쓴다.',
      refresher: '같은 수를 여러 번 곱한 것을 거듭제곱이라 한다. 2를 5번 곱하면 2⁵. 같은 밑끼리 곱하면 지수끼리 더한다.',
      tex: 'a^m \\times a^n = a^{m+n}',
      check: { q: '2³ × 2² 는?', options: ['32', '64', '10', '12'], answer: 0, explain: '2³ × 2² = 2⁵ = 32' }
    },
    {
      id: 'percent', title: '백분율과 증가율', level: '초등', unitId: 'ratio-percent',
      why: '유도 1단계: 연 r% 이자가 붙는다는 것은 1 + r 을 곱하는 것과 같다.',
      refresher: '5% 늘어나면 원래 값의 105%, 즉 × 1.05 다. 10% 늘어난 뒤 또 10% 늘어나면 × 1.1 × 1.1 = × 1.21 이다(20%가 아니다).',
      tex: 'x \\xrightarrow{+r\\%} x(1 + r)',
      check: { q: '100에서 10% 오른 뒤 다시 10% 오르면?', options: ['121', '120', '110', '200'], answer: 0, explain: '100 × 1.1 × 1.1 = 121' }
    },
    {
      id: 'exp-eq', title: '지수가 모르는 수인 방정식', level: '중등', unitId: 'linear-equation',
      why: '유도 3단계: (1 + r)ⁿ = 2 처럼 지수 자리에 모르는 수 n 이 있다.',
      refresher: '2ˣ = 8 이면 2를 몇 번 곱해야 8이 되는지 묻는 것이다. 2 × 2 × 2 = 8 이므로 x = 3. 이 "몇 번?"을 기호로 쓴 것이 로그다.',
      tex: '2^x = 8 \\;\\Longleftrightarrow\\; x = \\log_2 8 = 3',
      check: { q: '3ˣ = 81 이면 x는?', options: ['4', '27', '3', '9'], answer: 0, explain: '3 × 3 × 3 × 3 = 81' }
    }
  ],
  chain: {
    before: [{ title: '일차함수', level: '중등', unitId: 'linear-function' }, { title: '지수법칙과 다항식의 계산', level: '중등', unitId: 'exponent-laws' }],
    after: [{ title: '로그함수와 상용로그', level: '고등', unitId: 'log-function' }, { title: '자연상수 e와 여러 함수의 미분', level: '고등', unitId: 'natural-e' }]
  },

  story: {
    lead: '바빌로니아 점토판의 이자 문제에서 네이피어의 로그표까지, 사람들은 "곱하기"를 쉽게 만들려고 애썼다.',
    terms: [
      { term: '지수', hanja: '指數 — 가리킬 지(指)', meaning: '밑을 몇 번 곱하는지 "가리키는" 수. 2⁵ 에서 5가 지수다.', trap: '2⁵ 는 2 × 5 = 10 이 아니라 2 × 2 × 2 × 2 × 2 = 32 다.' },
      { term: '로그', hanja: 'logarithm — logos(비율) + arithmos(수)', meaning: '"밑을 몇 번 곱하면 이 수가 되나?"의 답. log₂ 8 = 3. 지수를 거꾸로 묻는 질문이다.', trap: 'log 는 곱셈이 아니라 하나의 "질문"이다. log₂ 8 을 "log × 2 × 8" 로 읽으면 안 된다.' },
      { term: '복리 · 단리', hanja: '複利 겹칠 복 · 單利 홑 단', meaning: '복리는 이자에도 다시 이자가 붙는 방식, 단리는 처음 원금에만 이자가 붙는 방식이다.', trap: '연 10% 복리로 2년이면 20%가 아니라 21% 늘어난다. 이자의 이자 1%가 더 붙기 때문이다.' }
    ],
    history: [
      { when: '기원전 1800년경', who: '바빌로니아', title: '두 배가 되는 기간을 묻다', body: '이자율 20%로 빌려준 돈이 언제 두 배가 되는지 묻는 문제가 점토판에 남아 있는 것으로 알려져 있다. 로그가 없던 시절이라 표를 만들어 어림했다.' },
      { when: '1494년', who: '루카 파치올리 (이탈리아)', title: '72의 법칙', body: '회계와 상업 수학을 정리한 『산술 총람』에 "72를 이자율로 나누면 두 배가 되는 햇수"라는 규칙이 실렸다. 이것이 72의 법칙에 대한 가장 오래된 기록으로 알려져 있다.' },
      { when: '1614년', who: '존 네이피어 (스코틀랜드)', title: '로그의 발명', body: '곱셈을 덧셈으로 바꿔 주는 로그를 발표했다. 천문학자들이 며칠씩 걸리던 곱셈을 표를 찾아 더하기만으로 끝낼 수 있게 되었다.' },
      { when: '1617 ~ 1624년', who: '헨리 브리그스 (영국)', title: '밑이 10인 로그표', body: '네이피어와 의논해 밑을 10으로 바꾼 상용로그표를 만들었다. 이후 300년 넘게 과학자와 기술자들은 로그표와 계산자로 곱셈을 했다.' },
      { when: '1683년', who: '야코프 베르누이 (스위스)', title: '이자를 한없이 자주 붙이면?', body: '1년에 한 번, 한 달에 한 번, 매일, 매 순간… 복리를 점점 잘게 나눠 계산하면 원금이 약 2.718배에서 멈춘다는 것을 연구했다. 이 수가 바로 자연상수 e 다.' },
      { when: '지금', who: '금융 · 과학 · 측정', title: '곱하기로 자라는 모든 것', body: '대출 이자, 인구와 바이러스의 증가, 방사성 탄소 연대측정(반감기)이 모두 지수로 계산된다. 지진 규모와 소리의 데시벨은 너무 큰 범위를 다루려고 로그 눈금을 쓴다.', tag: '지금' },
      { when: '앞으로', who: '대학 · 대학원 수학', title: '연속으로 자라는 세계', body: '이자가 매 순간 붙는 연속복리는 eˣ 와 미분으로 이어지고, 주가처럼 무작위로 출렁이며 자라는 값은 확률미분방정식(대학원)으로 다룬다.', tag: '앞으로' }
    ],
    principles: [
      { q: '로그는 왜 곱셈을 덧셈으로 바꿀까?', a: '지수법칙 aᵐ × aⁿ = aᵐ⁺ⁿ 을 거꾸로 읽은 것이다. 곱해서 생긴 수의 "지수"는 각각의 지수를 더한 값이다. 그래서 log(xy) = log x + log y. 로그표 시대에는 큰 수 두 개를 곱할 때 로그를 찾아 더한 뒤 다시 거꾸로 찾았다.', art: 'ex-p-log' },
      { q: '왜 하필 72일까?', a: '정확한 답은 n = ln 2 ÷ ln(1 + r) 이다. 이자율이 작으면 ln(1 + r) ≈ r 이고 ln 2 ≈ 0.693 이라서 n ≈ 69.3 ÷ r(%) 가 된다. 69.3 대신 72를 쓰는 이유는 72가 2, 3, 4, 6, 8, 9, 12로 모두 나누어떨어져 암산이 쉽고, 흔히 쓰는 6~10% 근처에서는 오히려 더 정확하기 때문이다.', art: 'ex-p-72' },
      { q: '이 계산은 언제 틀릴까?', a: '이자율이 매년 같고, 세금·수수료가 없고, 이자를 중간에 빼 쓰지 않는다는 가정 위에 서 있다. 실제 예금은 이자소득세가 붙고, 투자 수익률은 해마다 달라 이 식대로 자라지 않는다.', art: 'ex-p-limits' }
    ],
    funFacts: [
      { t: '네이피어는 로그표를 계산하는 데 약 20년을 들인 것으로 알려져 있다. 그 덕분에 다른 사람들은 몇 분 만에 곱셈을 끝냈다.', art: 'ex-f-napier' },
      { t: '프랑스 수학자 라플라스는 "로그는 천문학자의 수명을 두 배로 늘렸다"는 말을 했다고 전해진다.', art: 'ex-f-laplace' },
      { t: '계산기가 나오기 전 공학자들은 "계산자"라는 자를 들고 다녔다. 로그 눈금이 새겨진 두 자를 미끄러뜨려 길이를 더하면 곱셈이 되었다.', art: 'ex-f-sliderule' }
    ]
  },

  derivation: [
    {
      title: '1년 뒤: 이자가 붙으면 곱하기',
      text: '원금 P를 연이율 r로 맡기면 1년 뒤 이자 Pr 이 붙는다. 원금과 이자를 합치면 P를 (1 + r) 배 한 것과 같다.',
      needs: ['percent'],
      tex: 'A_1 = P + Pr = P(1 + r)',
      why: 'P 로 묶어 내면(분배법칙의 거꾸로) "더하기"가 "곱하기"로 바뀐다. 이 변신이 복리의 핵심이다.'
    },
    {
      title: 'n년 뒤: 같은 수를 n번 곱한다',
      text: '복리는 2년째에는 1년 뒤 금액 전체에 다시 (1 + r)를 곱한다. 이것을 n년 동안 반복하면 원리합계는?',
      needs: ['power', 'percent'],
      blank: {
        options: ['A = P(1 + r)^n', 'A = P(1 + nr)', 'A = P(1 + r)\\,n', 'A = P\\,r^n'],
        answer: 0,
        wrong: 'P(1 + nr) 는 단리다. 복리는 매년 바뀐 금액에 (1 + r)를 다시 곱하므로 (1 + r)가 n번 곱해진다.'
      },
      tex: 'A = P(1 + r)^n',
      why: '단리는 매년 같은 금액(Pr)을 "더하고", 복리는 매년 같은 비율을 "곱한다". 그래서 단리는 직선으로, 복리는 점점 가팔라지는 곡선으로 자란다.',
      history: '1683년 베르누이는 이자를 붙이는 횟수 n을 한없이 늘리면 (1 + 1/n)ⁿ 이 약 2.718 에 다가간다는 것을 연구했다. 자연상수 e 의 출발점이다.'
    },
    {
      title: '두 배가 되는 해: 로그로 묻기',
      text: '두 배가 되려면 (1 + r)ⁿ = 2 를 만족하는 n을 찾아야 한다. 모르는 수가 지수 자리에 있다. "1 + r 을 몇 번 곱하면 2가 되나?"를 로그로 쓰면?',
      needs: ['exp-eq'],
      blank: {
        options: ['n = \\frac{\\log 2}{\\log(1 + r)}', 'n = \\frac{2}{1 + r}', 'n = \\log\\big(2(1 + r)\\big)', 'n = \\frac{\\log(1 + r)}{\\log 2}'],
        answer: 0,
        wrong: '양변에 log 를 씌우면 n·log(1 + r) = log 2. 지수가 앞으로 나온다. 이제 양변을 log(1 + r) 로 나눈다.'
      },
      tex: 'n = \\log_{1+r} 2 = \\frac{\\log 2}{\\log(1+r)}',
      why: 'log(aⁿ) = n·log a 라는 성질 덕분에, 지수 자리에 숨어 있던 n 을 앞으로 끌어내 보통의 나눗셈으로 풀 수 있다.'
    },
    {
      title: '72의 법칙이 나오는 곳',
      text: '이자율이 작으면 ln(1 + r) 은 거의 r 과 같다. ln 2 ≈ 0.693 이므로 n ≈ 0.693 ÷ r. r 을 퍼센트로 쓰면 69.3 ÷ r(%), 암산하기 좋게 72로 바꾼 것이 72의 법칙이다.',
      needs: ['percent'],
      tex: 'n \\approx \\frac{0.693}{r} = \\frac{69.3}{r(\\%)} \\approx \\frac{72}{r(\\%)}',
      why: '72는 69.3보다 조금 크지만, 실제 ln(1 + r) 이 r 보다 약간 작아서 생기는 오차를 거의 메워 준다. 그래서 6~10% 근처에서는 72가 69.3보다 더 정확하다.'
    }
  ],
  insight: '복리는 "더하기"가 아니라 "곱하기"의 반복이다. 곱하기가 반복되는 현상에 "몇 번?"이라고 거꾸로 묻는 도구가 로그다.',

  problems: [
    {
      level: 1, step: 2, unit: '만원', answer: 121, tol: 0.1,
      gen: R => { const P = R.pick([100, 200, 500]), r = R.pick([5, 10, 20]), n = R.int(2, 3), A = R.round(P * Math.pow(1 + r / 100, n), 1); return { text: `${P}만원을 연 ${r}% 복리로 ${n}년 맡기면 원리합계는 몇 만원일까? (소수 첫째 자리까지)`, answer: A, hints: ['A = P(1 + r)ⁿ', `1 + r = ${1 + r / 100}`, `${P} × ${1 + r / 100}^${n}`], solution: `${P} × ${1 + r / 100}^${n} = ${A}만원` }; },
      text: '100만원을 연 10% 복리로 2년 맡기면 원리합계는 몇 만원일까?',
      hints: ['A = P(1 + r)ⁿ', '1 + r = 1.1', '100 × 1.1²'],
      solution: '100 × 1.21 = 121만원'
    },
    {
      level: 1, step: 2, unit: '만원', answer: 3.1, tol: 0.05,
      gen: R => { const P = R.pick([100, 1000]), r = R.pick([5, 10]), n = 3, c = P * Math.pow(1 + r / 100, n), s = P * (1 + n * r / 100), d = R.round(c - s, 2); return { text: `${P}만원을 연 ${r}%로 ${n}년 맡길 때, 복리와 단리의 원리합계 차이는 몇 만원일까? (소수 둘째 자리까지)`, answer: d, tol: 0.02, hints: [`복리: ${P} × ${1 + r / 100}³`, `단리: ${P} × (1 + 3 × ${r / 100})`, `${R.round(c, 2)} − ${R.round(s, 2)}`], solution: `복리 ${R.round(c, 2)} − 단리 ${R.round(s, 2)} = ${d}만원` }; },
      text: '100만원을 연 10%로 3년 맡길 때, 복리와 단리의 원리합계 차이는 몇 만원일까?',
      hints: ['복리: 100 × 1.1³ = 133.1', '단리: 100 × (1 + 3 × 0.1) = 130', '133.1 − 130'],
      solution: '133.1 − 130 = 3.1만원. "이자의 이자"만큼 차이가 난다.'
    },
    {
      level: 2, step: 3, unit: '', answer: 5, tol: 0.01,
      gen: R => { const b = R.pick([2, 3, 5]), k = b === 5 ? R.int(2, 4) : R.int(3, 6); return { text: `${b}ˣ = ${Math.pow(b, k)} 일 때 x는?`, answer: k, hints: [`${b}를 몇 번 곱하면 ${Math.pow(b, k)}가 되는가?`, `x = log${b === 2 ? '₂' : b === 3 ? '₃' : '₅'} ${Math.pow(b, k)}`, `${b}^${k - 1} = ${Math.pow(b, k - 1)}`], solution: `${b}^${k} = ${Math.pow(b, k)} 이므로 x = ${k}` }; },
      text: '2ˣ = 32 일 때 x는?',
      hints: ['2를 몇 번 곱하면 32가 되는가?', 'x = log₂ 32', '2⁴ = 16'],
      solution: '2⁵ = 32 이므로 x = 5'
    },
    {
      level: 2, step: 3, unit: '', answer: 5, tol: 0.01,
      gen: R => { const m = R.int(1, 5), k = R.int(1, 4); return { text: `log₂ ${Math.pow(2, m)} + log₂ ${Math.pow(2, k)} 의 값은?`, answer: m + k, hints: ['log₂ A 는 "2를 몇 번 곱하면 A?"', `log₂ ${Math.pow(2, m)} = ${m}`, 'log x + log y = log(xy) 로 확인해도 된다.'], solution: `${m} + ${k} = ${m + k} (= log₂ ${Math.pow(2, m + k)})` }; },
      text: 'log₂ 8 + log₂ 4 의 값은?',
      hints: ['log₂ A 는 "2를 몇 번 곱하면 A?"', 'log₂ 8 = 3', 'log x + log y = log(xy) 로 확인해도 된다.'],
      solution: '3 + 2 = 5 (= log₂ 32)'
    },
    {
      level: 3, step: 4, unit: '년', answer: 12, tol: 0.01,
      gen: R => { const r = R.pick([3, 4, 6, 8, 9, 12]); return { text: `연 ${r}% 복리일 때, 72의 법칙으로 어림하면 원금이 두 배가 되는 데 몇 년이 걸릴까?`, answer: 72 / r, hints: ['n ≈ 72 ÷ r(%)', `72 ÷ ${r}`, '정확한 값은 log 2 ÷ log(1 + r) 로 확인할 수 있다.'], solution: `72 ÷ ${r} = ${72 / r}년 (정확한 값 약 ${R.round(Math.log(2) / Math.log(1 + r / 100), 2)}년)` }; },
      text: '연 6% 복리일 때, 72의 법칙으로 어림하면 원금이 두 배가 되는 데 몇 년이 걸릴까?',
      hints: ['n ≈ 72 ÷ r(%)', '72 ÷ 6', '정확한 값은 log 2 ÷ log 1.06 으로 확인할 수 있다.'],
      solution: '72 ÷ 6 = 12년 (정확한 값 약 11.9년)'
    }
  ],

  application: {
    title: '적금 두 배 작전',
    sim: 'plot',
    story: '1000만원을 굴려 2000만원을 만들고 싶다. 이자율이 높을수록 빨리 두 배가 되겠지만, 얼마나 빨라질까? 이자율을 바꿔 가며 "두 배가 되는 햇수"가 어떻게 변하는지 보고, 72의 법칙이 얼마나 정확한지도 확인해 보자.',
    tex: 'n = \\frac{\\log 2}{\\log(1 + r)} \\quad\\text{vs}\\quad n \\approx \\frac{72}{r(\\%)}',
    assumption: '교육용 가정: 매년 같은 이자율, 1년에 한 번 복리, 세금과 수수료는 생략.',
    plot: {
      label: '연 이자율을 바꿔 보세요', unit: '%', min: 1, max: 12, step: 0.5, def: 6,
      xTicks: [2, 4, 6, 8, 10, 12], xFmt: t => t + '%', yMax: 72, yLabel: '두 배까지 (년)',
      f: r => Math.log(2) / Math.log(1 + r / 100),
      legend: '<span><i style="background:var(--sim-brake)"></i>정확한 햇수 log 2 ÷ log(1 + r)</span>',
      result: r => {
        const exact = Math.log(2) / Math.log(1 + r / 100), est = 72 / r;
        return { info: `연 ${r}% → 정확히 <b>${exact.toFixed(2)}년</b> · 72의 법칙 ${est.toFixed(2)}년 · 차이 ${Math.abs(est - exact).toFixed(2)}년`, text: `1000만원 → ${Math.ceil(exact)}년 뒤 ${(1000 * Math.pow(1 + r / 100, Math.ceil(exact))).toFixed(0)}만원`, ok: true };
      }
    },
    problem: {
      unit: '년', answer: 10, tol: 0, step: 3, needs: ['exp-eq', 'power'],
      gen: R => { const r = R.pick([6, 7, 8, 9, 10]), n = Math.ceil(Math.log(2) / Math.log(1 + r / 100)); return { text: `1000만원을 연 ${r}% 복리로 맡길 때, 2000만원 "이상"이 되려면 최소 몇 년이 필요할까? (햇수는 정수)`, answer: n, hints: [`1.${String(r).padStart(2, '0')}ⁿ ≥ 2`, `72의 법칙으로는 약 ${R.round(72 / r, 1)}년`, `1.${String(r).padStart(2, '0')}^${n - 1} = ${Math.pow(1 + r / 100, n - 1).toFixed(3)}, 1.${String(r).padStart(2, '0')}^${n} = ${Math.pow(1 + r / 100, n).toFixed(3)}`], solution: `${n - 1}년 뒤 ${(1000 * Math.pow(1 + r / 100, n - 1)).toFixed(0)}만원, ${n}년 뒤 ${(1000 * Math.pow(1 + r / 100, n)).toFixed(0)}만원. 최소 ${n}년` }; },
      text: '1000만원을 연 8% 복리로 맡길 때, 2000만원 "이상"이 되려면 최소 몇 년이 필요할까? (햇수는 정수)',
      hints: ['1.08ⁿ ≥ 2', '72의 법칙으로는 9년', '1.08⁹ = 1.999, 1.08¹⁰ = 2.159'],
      solution: '9년 뒤 1999만원으로 아주 조금 모자라고, 10년 뒤 2159만원. 최소 10년'
    },
    conclusion: '72의 법칙은 "9년"이라고 답하지만, 실제로 9년 뒤에는 1999만원으로 1만원이 모자란다. 어림 공식은 방향을 빠르게 잡는 데 쓰고, 마지막 판단은 정확한 계산으로 해야 한다. 로그는 그 정확한 계산을 가능하게 해 준다.'
  },

  next: [
    { level: '고등', title: '미분', why: '1년에 한 번이 아니라 매 순간 자라는 양은 어떻게 다룰까? eˣ 는 미분해도 자기 자신이다.' },
    { level: '고등', title: '정규분포', why: '종 모양 곡선 안에도 지수함수 e^(−x²) 가 숨어 있다.' },
    { level: '대학원', title: '확률미분방정식', why: '주가처럼 무작위로 출렁이며 복리로 자라는 값을 다룬다.' }
  ]
};
