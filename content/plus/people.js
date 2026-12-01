// 역사 인물 초상: 저작권이 끝난 옛 초상화(위키미디어 커먼즈)를 연결한다.
// 앱 폴더 img/people/ 에 같은 이름의 파일이 있으면 그것을 먼저 쓰고, 없으면 원본 주소에서 불러온다.
// tools/download-history-images.bat 를 실행하면 img/people/ 로 내려받는다.
(function () {
  const P = {
    descartes: { name: '데카르트', life: '1596 – 1650', file: 'descartes.jpg', remote: 'https://commons.wikimedia.org/wiki/Special:FilePath/Frans_Hals_-_Portret_van_Ren%C3%A9_Descartes.jpg?width=300', credit: '프란스 할스 원작을 따른 초상(1649년경) · 루브르 · 퍼블릭 도메인' },
    fermat: { name: '페르마', life: '1601 – 1665', file: 'fermat.jpg', remote: 'https://commons.wikimedia.org/wiki/Special:FilePath/Pierre_de_Fermat.jpg?width=300', credit: '17세기 초상 · 퍼블릭 도메인' },
    newton: { name: '뉴턴', life: '1643 – 1727', file: 'newton.jpg', remote: 'https://commons.wikimedia.org/wiki/Special:FilePath/GodfreyKneller-IsaacNewton-1689.jpg?width=300', credit: '고드프리 넬러 원작(1689)을 따른 초상 · 퍼블릭 도메인' },
    leibniz: { name: '라이프니츠', life: '1646 – 1716', file: 'leibniz.jpg', remote: 'https://commons.wikimedia.org/wiki/Special:FilePath/Christoph_Bernhard_Francke_-_Bildnis_des_Philosophen_Leibniz_(ca._1695).jpg?width=300', credit: '크리스토프 베른하르트 프랑케(1695년경) · 헤어초크 안톤 울리히 미술관 · 퍼블릭 도메인' },
    berkeley: { name: '버클리', life: '1685 – 1753', file: 'berkeley.jpg', remote: 'https://commons.wikimedia.org/wiki/Special:FilePath/John_Smibert_-_Bishop_George_Berkeley_-_Google_Art_Project.jpg?width=300', credit: '존 스마이버트(1727년경) · 스미스소니언 국립초상화미술관 · 퍼블릭 도메인' },
    cauchy: { name: '코시', life: '1789 – 1857', file: 'cauchy.jpg', remote: 'https://commons.wikimedia.org/wiki/Special:FilePath/Augustin-Louis_Cauchy_1901.jpg?width=300', credit: '제피랭 벨리아르 석판화(1840년경) · 퍼블릭 도메인' },
    galileo: { name: '갈릴레이', life: '1564 – 1642', file: 'galileo.jpg', remote: 'https://commons.wikimedia.org/wiki/Special:FilePath/Justus_Sustermans_-_Portrait_of_Galileo_Galilei,_1636.jpg?width=300', credit: '유스투스 서스테르만스(1636) · 퍼블릭 도메인' },
    pascal: { name: '파스칼', life: '1623 – 1662', file: 'pascal.jpg', remote: 'https://commons.wikimedia.org/wiki/Special:FilePath/Blaise_Pascal_Versailles.JPG?width=300', credit: '1691년경 초상 · 베르사유 궁전 · 퍼블릭 도메인' },
    euler: { name: '오일러', life: '1707 – 1783', file: 'euler.jpg', remote: 'https://commons.wikimedia.org/wiki/Special:FilePath/Leonhard_Euler.jpg?width=300', credit: '야코프 에마누엘 한트만(1753) · 바젤 미술관 · 퍼블릭 도메인' },
    boyle: { name: '보일', life: '1627 – 1691', file: 'boyle.jpg', remote: 'https://commons.wikimedia.org/wiki/Special:FilePath/The_Shannon_Portrait_of_the_Hon_Robert_Boyle.jpg?width=300', credit: '요한 케르세봄(1689) · 퍼블릭 도메인' },
    cavendish: { name: '캐번디시', life: '1731 – 1810', file: 'cavendish.jpg', remote: 'https://commons.wikimedia.org/wiki/Special:FilePath/LifeHonHenryCavendishFrntspc.jpg?width=300', credit: '윌리엄 알렉산더의 스케치를 옮긴 판화(1851) · 퍼블릭 도메인' },
    cardano: { name: '카르다노', life: '1501 – 1576', file: 'cardano.jpg', remote: 'https://commons.wikimedia.org/wiki/Special:FilePath/Girolamo_Cardano._Stipple_engraving_by_R._Cooper._Wellcome_V0001004.jpg?width=300', credit: 'R. 쿠퍼 점각 판화 · 웰컴 컬렉션 · 퍼블릭 도메인' }
  };
  window.PEOPLE = P;
  // 단원 id → { 역사 항목 제목: 인물 }
  const MAP = {
    'derivative': { '접선과 최댓값': 'fermat', '흐르는 양의 계산': 'newton', '첫 미분 논문과 dy/dx': 'leibniz', '"사라진 양의 유령"': 'berkeley', '극한으로 엄밀하게': 'cauchy' },
    'integers': { '"거짓 수"라는 오해': 'descartes' },
    'algebraic-expr': { 'x, y, z와 a, b, c': 'descartes' },
    'coordinate': { '『기하학』': 'descartes', '같은 생각, 다른 사람': 'fermat' },
    'direct-inverse': { '비례로 쓴 운동 법칙': 'galileo', '압력 × 부피 = 일정': 'boyle', '"함수"라는 말': 'euler' },
    'linear-function': { '직선의 식': 'descartes', '함수의 정의': 'euler' },
    'free-fall': { '빗면으로 늦춘 낙하': 'galileo', '왜 모두 같은 가속도일까': 'newton' },
    'speed': { '시간을 재서 빠르기를 쟀다': 'galileo' },
    'weight-mass': { '만유인력': 'newton', '지구의 무게를 달다': 'cavendish' },
    'counting-basic': { '『조합술에 관하여』': 'leibniz' },
    'probability-basic': { '『주사위 놀이에 관한 책』': 'cardano', '9와 10의 수수께끼': 'galileo', '편지로 시작된 확률론': 'pascal' }
  };
  const U = window.UNITS || {};
  Object.keys(MAP).forEach(id => {
    const u = U[id]; if (!u || !u.story || !u.story.history) return;
    u.story.history.forEach(h => { const k = MAP[id][h.title]; if (k && P[k]) h.person = P[k]; });
  });
})();
