// 단원 콘텐츠: 고등 수학 — 근의 공식
window.UNITS = window.UNITS || {};
// 식 쓰기 도우미: 계수 b, c 를 " + 3x", " − 2" 처럼 부호와 함께 적는다
const qfTerm = (n, x) => (n < 0 ? ' − ' : ' + ') + (Math.abs(n) === 1 && x ? '' : Math.abs(n)) + (x || '');
window.UNITS['quadratic-formula'] = {
  id: 'quadratic-formula',
  subject: 'math',
  level: 'high',
  title: '근의 공식',
  summaryTex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
  style: 'sketch',
  question: {
    title: '이 긴 공식, 외우지 않고 만들 수 있을까?',
    body: '1200년 전 바그다드의 수학자는 "x² + 10x = 39"라는 문제를 정사각형 그림 하나로 풀었다. 문자도, 공식도 없이. 그 그림 속 아이디어를 따라가면 근의 공식이 저절로 나온다. 한 번 만들어 보면 다시는 외울 필요가 없다.',
    art: 'qf-intro',
    artCaption: '알콰리즈미는 x² + 10x = 39를 정사각형으로 풀었다. 빈 모서리 25를 채우면 넓이 64인 정사각형이 되어 x + 5 = 8, x = 3. 이 \'정사각형 완성하기\'가 근의 공식의 뿌리다.'
  },

  // ---------- 먼저 알아야 할 것 ----------
  prerequisites: [
    {
      id: 'square-area', title: '정사각형의 넓이와 한 변', level: '중등', unitId: 'square-root',
      why: '유도 1단계: 넓이를 보고 정사각형의 한 변을 거꾸로 알아낸다.',
      refresher: '한 변이 a인 정사각형의 넓이는 a × a = a²이다. 거꾸로, 넓이가 64인 정사각형의 한 변은 제곱해서 64가 되는 양수, 즉 8이다.',
      tex: 'S = a^2 \\quad\\Longleftrightarrow\\quad a = \\sqrt{S}',
      check: { q: '넓이가 64인 정사각형의 한 변은?', options: ['8', '32', '16', '4096'], answer: 0, explain: '8 × 8 = 64' }
    },
    {
      id: 'expand', title: '곱셈 공식: (x + p)²', level: '중등', unitId: 'exponent-laws',
      why: '유도 1·3단계: 정사각형을 "완성"한다는 것은 x² + 2px + p² 를 (x + p)² 로 묶는 일이다.',
      refresher: '(x + p)² 을 펼치면 가운데 항이 두 번 생긴다. 그래서 x² 다음에 2px, 마지막에 p² 가 온다. 그림으로 보면 큰 정사각형 하나, 직사각형 두 개, 작은 정사각형 하나다.',
      tex: '(x + p)^2 = x^2 + 2px + p^2',
      check: { q: '(x + 3)² 을 전개하면?', options: ['x² + 6x + 9', 'x² + 9', 'x² + 3x + 9', 'x² + 6x + 6'], answer: 0, explain: '가운데 항은 2 × 3 × x = 6x, 끝 항은 3² = 9' }
    },
    {
      id: 'equation', title: '등식의 성질', level: '중등', unitId: 'linear-equation',
      why: '유도 2단계: 양변을 a로 나누고 상수항을 오른쪽으로 옮겨도 등식은 그대로다.',
      refresher: '등식의 양변에 같은 수를 더하거나 빼거나 곱하거나(0이 아닌 수로) 나눠도 등식은 성립한다. 이항은 "양변에서 같은 수를 뺀 것"을 줄여 부르는 말이다.',
      tex: 'A = B \\;\\Rightarrow\\; A + k = B + k,\\;\\; \\tfrac{A}{a} = \\tfrac{B}{a}',
      check: { q: '3x + 6 = 0 의 양변을 3으로 나누면?', options: ['x + 2 = 0', 'x + 6 = 0', '3x + 2 = 0', 'x + 18 = 0'], answer: 0, explain: '3x ÷ 3 = x, 6 ÷ 3 = 2, 0 ÷ 3 = 0' }
    },
    {
      id: 'sqrt', title: '제곱근과 ±', level: '중등', unitId: 'square-root',
      why: '유도 4단계: (무엇)² = k 이면 그 무엇은 √k 또는 −√k 다. 근의 공식의 ± 가 여기서 나온다.',
      refresher: '제곱해서 9가 되는 수는 3과 −3 두 개다. 그래서 x² = 9 를 풀면 x = ±3 이다. 음수를 제곱해도 양수가 되기 때문이다.',
      tex: 'x^2 = k \\;(k > 0) \\;\\Rightarrow\\; x = \\pm\\sqrt{k}',
      check: { q: 'x² = 25 를 만족하는 x는?', options: ['5와 −5', '5', '25', '√5'], answer: 0, explain: '5² = 25, (−5)² = 25 이므로 둘 다 답이다.' }
    }
  ],
  chain: {
    before: [{ title: '이차방정식', level: '중등', unitId: 'quadratic-equation' }, { title: '인수분해', level: '중등', unitId: 'factorization' }],
    after: [{ title: '복소수', level: '고등', unitId: 'complex-number' }, { title: '이차방정식과 이차함수 (판별식)', level: '고등', unitId: 'discriminant' }]
  },

  // ---------- 이야기 ----------
  story: {
    lead: '점토판의 계산 절차에서 문자로 쓴 공식까지, 3천 년이 넘게 걸렸다.',
    terms: [
      {
        term: '이차방정식', hanja: '二次方程式 — 버금 이(二), 차례 차(次)',
        meaning: '모르는 수(x)의 가장 높은 차수가 2인 방정식. ax² + bx + c = 0 (a ≠ 0) 꼴로 정리할 수 있다.',
        trap: '"방정식(方程式)"의 "방정"은 중국 고대 수학책 『구장산술』의 장 이름 方程에서 왔다. "방정맞다"와는 관계가 없다.'
      },
      {
        term: '근', hanja: '根 — 뿌리 근',
        meaning: '방정식을 참으로 만드는 x의 값. "해"라고도 한다.',
        trap: '영어 root도 "뿌리"다. 아랍어 수학책에서 "뿌리"라고 부른 것이 라틴어 radix(뿌리)로 옮겨졌다.'
      },
      {
        term: '판별식', hanja: '判別式 — 가를 판(判), 나눌 별(別)',
        meaning: '근의 공식에서 √ 안에 들어가는 b² − 4ac. 이 값의 부호로 근이 몇 개인지 "판별"한다.',
        trap: 'b² − 4ac < 0 이면 근이 "없는" 게 아니라 "실수인 근"이 없다. 이때 근은 허수가 되고, 그 세계가 복소수다.'
      },
      {
        term: '완전제곱식', hanja: '完全 — 온전할 완, 온전할 전',
        meaning: '(x + p)² 처럼 어떤 식의 제곱으로 완전히 묶이는 식. 근의 공식은 식을 억지로 완전제곱식으로 만드는 데서 나온다.',
        trap: 'x² + 6x 는 완전제곱식이 아니다. 9를 더해 x² + 6x + 9 가 되어야 (x + 3)² 로 묶인다.'
      },
      {
        term: '계수', hanja: '係數 — 맬 계(係), 셀 수(數)',
        meaning: '문자 앞에 "매달린" 수. ax² + bx + c 에서 a, b가 계수이고 c는 상수항이다.',
        trap: 'x² 앞에 아무것도 안 쓰여 있으면 계수는 0이 아니라 1이다.'
      }
    ],
    history: [
      {
        when: '기원전 1800년경', who: '바빌로니아 서기관',
        title: '점토판 위의 계산 절차',
        body: '"정사각형의 넓이에서 한 변을 빼면 870" 같은 문제를 점토판에 적고, 단계별 계산 절차로 답을 냈다. 기호는 없었지만 절차는 오늘날의 완전제곱식 풀이와 같다.'
      },
      {
        when: '기원전 300년경', who: '유클리드 (그리스)',
        title: '넓이로 증명하다',
        body: '『원론』에서 직사각형과 정사각형의 넓이를 이어 붙이고 잘라 내는 방법으로, 이차방정식에 해당하는 문제를 도형으로 다뤘다.'
      },
      {
        when: '628년', who: '브라마굽타 (인도)',
        title: '말로 쓴 근의 공식',
        body: '이차방정식을 푸는 규칙을 문장으로 제시했다. 음수와 0을 수로 다룬 점에서도 앞선 사람이다.'
      },
      {
        when: '820년경', who: '알콰리즈미 (바그다드)',
        title: '정사각형을 완성하라',
        body: '『복원과 대비의 계산』에서 x² + 10x = 39 를 정사각형 그림으로 풀었다. 책 제목의 "복원(al-jabr)"이 algebra(대수학)의 어원이 되었다. 이 앱의 유도 1단계가 바로 이 그림이다.'
      },
      {
        when: '1545년', who: '카르다노 (이탈리아)',
        title: '삼차방정식과 허수',
        body: '『위대한 술법』에 삼차방정식의 풀이를 실었다. 풀이 도중 음수의 제곱근이 나타나, 수학자들이 허수를 마주하게 되었다.'
      },
      {
        when: '1637년', who: '데카르트 (프랑스)',
        title: '오늘날의 기호',
        body: '『기하학』에서 모르는 수는 x, y, z, 아는 수는 a, b, c 로 쓰는 약속을 퍼뜨렸다. 근의 공식이 지금 모양으로 쓰일 수 있게 된 것이다.'
      },
      {
        when: '1824년', who: '아벨 (노르웨이)',
        title: '공식에도 끝이 있다',
        body: '5차 이상 방정식은 일반적인 근의 공식(사칙연산과 거듭제곱근만으로 된 식)이 없다는 것을 증명했다. 2차·3차·4차까지만 이런 공식이 있다.'
      },
      {
        when: '지금', who: '컴퓨터 그래픽 · 경제',
        title: '매일 수백만 번 풀린다',
        body: '3D 게임과 영화 CG는 빛줄기가 둥근 물체에 닿는 지점을 이차방정식으로 계산한다. 가게의 손익분기점, 던진 공이 떨어지는 시각도 같은 식으로 구한다.',
        tag: '지금'
      },
      {
        when: '앞으로', who: '수치해석 · 대학 수학',
        title: '공식이 없을 때는?',
        body: '5차 이상이나 복잡한 방정식은 공식 대신 "근에 점점 가까워지는 계산"(뉴턴 방법 등)으로 푼다. 판별식이 음수일 때의 근은 복소수 단원으로 이어진다.',
        tag: '앞으로'
      }
    ],
    principles: [
      { q: '왜 ± 가 붙을까?', a: '유도 마지막에 (x + b/2a)² = (어떤 수) 꼴이 된다. 제곱해서 같은 수가 되는 값은 양수와 음수 두 개다. 그래서 x + b/2a 는 √(그 수) 일 수도, −√(그 수) 일 수도 있고, 근도 두 개가 된다.', art: 'qf-p-pm' },
      { q: '두 근은 왜 −b/2a 를 사이에 두고 있을까?', a: '근의 공식을 x = −b/2a ± √(b² − 4ac)/2a 로 나눠 쓰면 보인다. 두 근은 −b/2a 에서 왼쪽, 오른쪽으로 같은 거리만큼 떨어져 있다. 이 −b/2a 가 포물선(이차함수 그래프)의 대칭축이다.', art: 'qf-p-axis' },
      { q: '이 공식은 언제 못 쓸까?', a: 'a = 0 이면 x² 항이 사라져 이차방정식이 아니고, 공식에서도 0으로 나누게 된다. 또 b² − 4ac < 0 이면 실수 범위에서는 근이 없다. 5차 이상의 일반 방정식에는 이런 공식 자체가 존재하지 않는다(아벨, 1824).', art: 'qf-p-fail' }
    ],
    funFacts: [
      { t: '알고리즘(algorithm)이라는 말은 알콰리즈미(al-Khwārizmī)의 이름에서 나왔다. 그의 책이 라틴어로 옮겨지며 이름이 "계산 절차"라는 뜻으로 굳었다.', art: 'qf-f-algo' },
      { t: '근호 √ 는 라틴어 radix(뿌리)의 첫 글자 r 을 변형한 것이라는 설이 있다. 정확한 기원은 학자마다 의견이 다르다.', art: 'qf-f-root' },
      { t: '알콰리즈미는 음수 근을 답으로 인정하지 않았다. 그래서 x² + 10x = 39 의 답을 3 하나로만 적었다. 오늘날 우리는 −13 도 근이라고 말한다.', art: 'qf-f-neg' }
    ]
  },

  // ---------- 유도 ----------
  derivation: [
    {
      title: '그림으로 푸는 x² + 10x = 39',
      text: '알콰리즈미의 방법이다. x² 는 한 변이 x인 정사각형, 10x 는 반으로 쪼개 5x 직사각형 두 개로 만들어 정사각형의 오른쪽과 아래에 붙인다. 이 모양을 큰 정사각형으로 "완성"하려면 오른쪽 아래 빈 모서리에 넓이가 얼마인 조각이 필요할까?',
      svg: `
    <svg class="fig" viewBox="0 0 320 250" role="img" aria-label="정사각형 완성 그림: x² 정사각형, 5x 직사각형 두 개, 빈 모서리">
      <rect class="rect" x="60" y="40" width="130" height="130" stroke-width="1"/>
      <rect class="tri" x="190" y="40" width="50" height="130" stroke-width="1"/>
      <rect class="tri" x="60" y="170" width="130" height="50" stroke-width="1"/>
      <rect class="corner" x="190" y="170" width="50" height="50" stroke-width="1.5"/>
      <text class="rect-t" x="125" y="111" font-size="18" text-anchor="middle" font-weight="700">x²</text>
      <text class="tri-t" x="215" y="110" font-size="15" text-anchor="middle" font-weight="700">5x</text>
      <text class="tri-t" x="125" y="200" font-size="15" text-anchor="middle" font-weight="700">5x</text>
      <text class="axis-t" x="215" y="201" font-size="18" text-anchor="middle" font-weight="700">?</text>
      <text class="axis-t" x="125" y="30" font-size="13" text-anchor="middle">x</text>
      <text class="axis-t" x="215" y="30" font-size="13" text-anchor="middle">5</text>
      <text class="axis-t" x="48" y="110" font-size="13" text-anchor="middle">x</text>
      <text class="axis-t" x="48" y="200" font-size="13" text-anchor="middle">5</text>
    </svg>`,
      needs: ['square-area', 'expand'],
      blank: {
        options: ['25', '10', '5', '100'],
        answer: 0,
        wrong: '빈 모서리는 가로 5, 세로 5인 작은 정사각형이다. 넓이는 가로 × 세로.'
      },
      tex: '(x + 5)^2 = 39 + 25 = 64 \\;\\Rightarrow\\; x + 5 = 8 \\;\\Rightarrow\\; x = 3',
      why: '양변에 같은 25를 더했으므로 등식은 그대로다. 왼쪽은 한 변이 x + 5 인 정사각형이 되었고, 넓이가 64이니 한 변은 8이다.',
      history: '알콰리즈미가 820년경 책에 실은 바로 그 예제다. 그는 넓이가 음수일 수 없으므로 답을 3 하나로만 적었다.'
    },
    {
      title: '아무 이차방정식이나: 먼저 x² 만 남기기',
      text: '이제 숫자 대신 문자로 해 보자. ax² + bx + c = 0 에서 x² 앞의 a가 그림을 방해한다. 양변을 a로 나누고 상수항을 오른쪽으로 옮기면 1단계와 같은 모양이 된다.',
      needs: ['equation'],
      tex: 'x^2 + \\frac{b}{a}x = -\\frac{c}{a}',
      why: '1단계에서 x² + 10x 였던 자리에 x² + (b/a)x 가 왔다. "10"이 "b/a"로 바뀌었을 뿐 그림은 같다. 직사각형 두 개의 폭은 각각 그 절반인 b/2a 가 된다.'
    },
    {
      title: '빈 모서리 채우기',
      text: '1단계처럼 직사각형을 반씩 나눠 붙이면 빈 모서리는 한 변이 b/2a 인 정사각형이다. 양변에 그 넓이 (b/2a)² 를 더하고 정리하면?',
      needs: ['expand'],
      blank: {
        options: [
          '\\left(x + \\frac{b}{2a}\\right)^2 = \\frac{b^2 - 4ac}{4a^2}',
          '\\left(x + \\frac{b}{a}\\right)^2 = \\frac{b^2 - 4ac}{4a^2}',
          '\\left(x + \\frac{b}{2a}\\right)^2 = \\frac{b^2 + 4ac}{4a^2}',
          '\\left(x + \\frac{b}{2a}\\right)^2 = \\frac{b^2 - 4ac}{2a}'
        ],
        answer: 0,
        wrong: '오른쪽은 −c/a + b²/4a² 이다. 분모를 4a² 로 맞추면 −c/a = −4ac/4a². 왼쪽은 한 변이 x + b/2a 인 정사각형이다.'
      },
      tex: '\\left(x + \\frac{b}{2a}\\right)^2 = \\frac{b^2 - 4ac}{4a^2}',
      why: '1단계의 (x + 5)² = 64 와 똑같은 구조다. 5 자리에 b/2a, 64 자리에 (b² − 4ac)/4a² 가 들어갔다.'
    },
    {
      title: '제곱을 풀면 근의 공식',
      text: '(무엇)² = k 이면 그 무엇은 +√k 또는 −√k 다. 양변의 제곱근을 구하고 b/2a 를 오른쪽으로 옮기면 완성이다.',
      needs: ['sqrt'],
      tex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
      why: '√(4a²) = 2a 라서 분모가 깔끔하게 2a가 된다. 1단계에서는 √64 = 8 이었고 음수 −8 은 버렸지만, 지금은 ± 로 두 근을 모두 남긴다.',
      history: '이 모양으로 쓸 수 있게 된 것은 1637년 데카르트가 a, b, c 와 x 를 쓰는 약속을 퍼뜨린 뒤부터다. 그 전에는 같은 내용을 긴 문장으로 적었다.'
    }
  ],
  insight: '근의 공식은 "정사각형을 완성하라"는 아이디어 하나를 문자로 적은 것이다. 두 근은 −b/2a 를 가운데 두고 양쪽으로 같은 거리에 있다.',

  // ---------- 문제 ----------
  problems: [
    {
      level: 1, step: 1, unit: '', answer: 9, tol: 0.01,
      gen: R => { const p = R.int(2, 6), r = R.int(1, 5), q = r * r + 2 * p * r; return { text: `x² + ${2 * p}x = ${q} 을 정사각형 완성으로 풀려고 한다. 빈 모서리에 채워야 할 조각의 넓이는?`, answer: p * p, hints: [`${2 * p}x 를 반으로 나누면 ${p}x 직사각형 두 개다.`, `빈 모서리는 가로 ${p}, 세로 ${p}인 정사각형이다.`, `${p} × ${p}`], solution: `모서리 넓이 = ${p}² = ${p * p}` }; },
      text: 'x² + 6x = 16 을 정사각형 완성으로 풀려고 한다. 빈 모서리에 채워야 할 조각의 넓이는?',
      hints: ['6x 를 반으로 나누면 3x 직사각형 두 개다.', '빈 모서리는 가로 3, 세로 3인 정사각형이다.', '3 × 3'],
      solution: '모서리 넓이 = 3² = 9'
    },
    {
      level: 1, step: 1, unit: '', answer: 2, tol: 0.01,
      gen: R => { const p = R.int(2, 6), r = R.int(1, 5), q = r * r + 2 * p * r; return { text: `x² + ${2 * p}x = ${q} 의 양수인 근은?`, answer: r, hints: [`양변에 ${p * p}를 더한다.`, `(x + ${p})² = ${q + p * p}`, `x + ${p} = ${r + p}`], solution: `(x + ${p})² = ${(r + p) * (r + p)} → x + ${p} = ${r + p} → x = ${r} (음수 근은 ${-r - 2 * p})` }; },
      text: 'x² + 6x = 16 의 양수인 근은?',
      hints: ['양변에 9를 더한다.', '(x + 3)² = 25', 'x + 3 = 5'],
      solution: '(x + 3)² = 25 → x + 3 = 5 → x = 2 (음수 근은 −8)'
    },
    {
      level: 2, step: 4, unit: '', answer: 3, tol: 0.01,
      gen: R => { const m = R.int(3, 9), n = R.int(1, m - 1), b = -(m + n), c = m * n; return { text: `x²${qfTerm(b, 'x')}${qfTerm(c)} = 0 의 두 근 중 큰 근은?`, answer: m, hints: [`a = 1, b = ${b}, c = ${c}`, `b² − 4ac = ${b * b} − ${4 * c} = ${b * b - 4 * c}`, `x = (${-b} ± ${m - n}) / 2`], solution: `x = (${-b} ± ${m - n}) / 2 → ${m} 또는 ${n}. 큰 근은 ${m}` }; },
      text: 'x² − 5x + 6 = 0 의 두 근 중 큰 근은?',
      hints: ['a = 1, b = −5, c = 6', 'b² − 4ac = 25 − 24 = 1', 'x = (5 ± 1) / 2'],
      solution: 'x = (5 ± 1) / 2 → 3 또는 2. 큰 근은 3'
    },
    {
      level: 2, step: 4, unit: '', answer: 0.5, tol: 0.01,
      gen: R => { const p = R.pick([1, 3, 5]), k = R.int(1, 4), b = 2 * k - p, c = -p * k, D = b * b - 8 * c; return { text: `2x²${b === 0 ? '' : qfTerm(b, 'x')}${qfTerm(c)} = 0 의 양수인 근은? (소수로)`, answer: p / 2, hints: [`a = 2, b = ${b}, c = ${c}`, `b² − 4ac = ${b * b} + ${-8 * c} = ${D}`, `x = (${-b} ± ${Math.sqrt(D)}) / 4`], solution: `x = (${-b} + ${Math.sqrt(D)}) / 4 = ${p / 2} (다른 근은 ${-k})` }; },
      text: '2x² + 3x − 2 = 0 의 양수인 근은? (소수로)',
      hints: ['a = 2, b = 3, c = −2', 'b² − 4ac = 9 + 16 = 25', 'x = (−3 ± 5) / 4'],
      solution: 'x = (−3 + 5) / 4 = 0.5 (다른 근은 −2)'
    },
    {
      level: 3, step: 4, unit: '', answer: 4, tol: 0.01,
      gen: R => { const k = R.int(2, 7); return { text: `x² + ${2 * k}x + c = 0 의 근이 딱 하나(중근)이려면 c는 얼마여야 할까?`, answer: k * k, hints: ['√ 안이 0이면 + 와 − 가 같은 값이 된다.', 'b² − 4ac = 0', `${4 * k * k} − 4c = 0`], solution: `c = ${k * k}. 이때 (x + ${k})² = 0 이고 근은 ${-k} 하나다.` }; },
      text: 'x² + 4x + k = 0 의 근이 딱 하나(중근)이려면 k는 얼마여야 할까?',
      hints: ['± 뒤의 √ 안이 0이면 + 와 − 가 같은 값이 된다.', 'b² − 4ac = 0', '16 − 4k = 0'],
      solution: '16 − 4k = 0 → k = 4. 이때 x² + 4x + 4 = (x + 2)² 이고 근은 −2 하나다.'
    }
  ],

  // ---------- 사회 적용 ----------
  application: {
    title: '분식집 가격 정하기',
    sim: 'revenue',
    story: '떡볶이 한 그릇을 비싸게 받으면 한 그릇당 남는 돈은 크지만 손님이 줄고, 싸게 받으면 손님은 늘지만 남는 게 적다. 가격을 x천원으로 정하면 하루에 (100 − 10x)그릇이 팔린다고 하자. 하루 매출은 가격 × 판매량이고, 가게를 여는 데 하루 21만원이 든다. 손해를 보지 않으려면 가격을 얼마로 해야 할까?',
    tex: '\\text{매출} = x(100 - 10x) \\;\\ge\\; 210 \\quad (\\text{단위: 천원})',
    assumption: '교육용 가정값: 가격이 1천원 오를 때마다 하루 판매량이 10그릇 줄어든다. 하루 비용 21만원(210천원), 재료비 등 다른 비용은 생략.',
    cost: 210,
    problem: {
      unit: '천원', answer: 7, tol: 0.01, step: 4, needs: ['equation', 'sqrt'],
      gen: R => { const r1 = R.pick([2, 3, 4]), r2 = 10 - r1, C = 10 * r1 * r2; return { text: `하루 비용이 ${C / 10}만원(${C}천원)이라면, 손해를 보지 않는 가장 비싼 가격은 몇 천원일까? (판매량은 그대로 100 − 10x 그릇)`, answer: r2, hints: [`x(100 − 10x) = ${C}`, `x² − 10x + ${C / 10} = 0`, `x = (10 ± √(100 − ${4 * C / 10})) / 2`], solution: `x = ${r1} 또는 ${r2}. 가장 비싼 손익분기 가격은 ${r2}천원` }; },
      text: '손해를 보지 않는 가장 비싼 가격은 몇 천원일까? (매출 = 비용이 되는 큰 근)',
      hints: ['매출 = 비용: x(100 − 10x) = 210', '정리하면 10x² − 100x + 210 = 0, 양변을 10으로 나누면 x² − 10x + 21 = 0', 'x = (10 ± √(100 − 84)) / 2 = (10 ± 4) / 2'],
      solution: 'x = 3 또는 7. 7천원보다 비싸면 손님이 너무 줄어 손해다.'
    },
    conclusion: '매출이 비용과 같아지는 두 가격, 3천원과 7천원이 손익분기점이다. 이차방정식의 두 근이 "이익이 나는 가격 구간"의 양 끝을 알려 준다. 매출이 가장 큰 가격 5천원은 두 근의 한가운데, 즉 대칭축 x = −b/2a 다.'
  },

  next: [
    { level: '고등', title: '이차함수와 그래프', why: '두 근과 대칭축 −b/2a 가 포물선 위에서 어디에 있는지 본다.' },
    { level: '고등', title: '복소수', why: '판별식이 음수일 때 사라진 근은 어디로 갔을까?' },
    { level: '고등', title: '미분', why: '공식이 없는 방정식의 근은 미분(접선)을 이용한 뉴턴 방법으로 컴퓨터가 근사한다.' },
    { level: '대학원', title: '군론', why: '왜 5차 방정식에는 근의 공식이 없을까? 그 이유를 대칭으로 설명한다.' }
  ]
};
