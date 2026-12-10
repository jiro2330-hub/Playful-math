// 수학놀이 서비스 워커 — 오프라인 실행과 홈 화면 앱 지원
// 배포할 때마다 VERSION 이 바뀌어 새 파일을 받는다.
const VERSION = 'suhaknori-11af07e6';
const RUNTIME = 'suhaknori-runtime';
const PRECACHE = [
  "./",
  "content/catalog.js",
  "content/elementary/math/add-sub.js",
  "content/elementary/math/angles.js",
  "content/elementary/math/area-polygon.js",
  "content/elementary/math/circle-area.js",
  "content/elementary/math/congruence-symmetry.js",
  "content/elementary/math/decimal.js",
  "content/elementary/math/division.js",
  "content/elementary/math/divisor-multiple.js",
  "content/elementary/math/fraction-add.js",
  "content/elementary/math/fraction-basic.js",
  "content/elementary/math/fraction-mult.js",
  "content/elementary/math/measurement-units.js",
  "content/elementary/math/multiplication.js",
  "content/elementary/math/order-of-operations.js",
  "content/elementary/math/pattern-correspondence.js",
  "content/elementary/math/place-value.js",
  "content/elementary/math/proportion-elem.js",
  "content/elementary/math/ratio-percent.js",
  "content/elementary/math/rounding.js",
  "content/elementary/math/solids.js",
  "content/elementary/math/volume-cuboid.js",
  "content/elementary/physics/circuit.js",
  "content/elementary/physics/electromagnet.js",
  "content/elementary/physics/energy-forms.js",
  "content/elementary/physics/heat-elem.js",
  "content/elementary/physics/lens.js",
  "content/elementary/physics/light-shadow.js",
  "content/elementary/physics/magnet.js",
  "content/elementary/physics/motion-elem.js",
  "content/elementary/physics/sound.js",
  "content/elementary/physics/weight-lever.js",
  "content/elementary/stats/average.js",
  "content/elementary/stats/band-pie-graph.js",
  "content/elementary/stats/chance-elem.js",
  "content/elementary/stats/graphs-elem.js",
  "content/graduate/math/differential-geometry.js",
  "content/graduate/math/fourier.js",
  "content/graduate/math/group-theory.js",
  "content/graduate/math/lagrange-multiplier.js",
  "content/graduate/math/measure.js",
  "content/graduate/math/sde.js",
  "content/graduate/math/variational.js",
  "content/graduate/physics/navier-stokes.js",
  "content/graduate/physics/partition.js",
  "content/graduate/stats/bayesian-inference.js",
  "content/graduate/stats/mle.js",
  "content/high/math/bayes.js",
  "content/high/math/complex-number.js",
  "content/high/math/derivative.js",
  "content/high/math/exponential.js",
  "content/high/math/function-composition.js",
  "content/high/math/function-limit.js",
  "content/high/math/integral.js",
  "content/high/math/limit.js",
  "content/high/math/log-function.js",
  "content/high/math/matrix.js",
  "content/high/math/natural-e.js",
  "content/high/math/quadratic-formula.js",
  "content/high/math/rational-function.js",
  "content/high/math/remainder-theorem.js",
  "content/high/math/sequence.js",
  "content/high/math/sets-logic.js",
  "content/high/math/space-coordinates.js",
  "content/high/math/transformations.js",
  "content/high/math/trig-function.js",
  "content/high/math/vector.js",
  "content/high/physics/bohr-model.js",
  "content/high/physics/capacitor.js",
  "content/high/physics/circular-motion.js",
  "content/high/physics/coulomb.js",
  "content/high/physics/doppler.js",
  "content/high/physics/energy-conservation.js",
  "content/high/physics/gravitation.js",
  "content/high/physics/matter-wave.js",
  "content/high/physics/momentum.js",
  "content/high/physics/newton-second.js",
  "content/high/physics/photoelectric.js",
  "content/high/physics/projectile.js",
  "content/high/physics/thermo-first.js",
  "content/high/physics/thermo-second.js",
  "content/high/physics/total-reflection.js",
  "content/high/physics/uniform-acceleration.js",
  "content/high/physics/wave-interference.js",
  "content/high/stats/binomial-distribution.js",
  "content/high/stats/binomial-theorem.js",
  "content/high/stats/confidence-interval.js",
  "content/high/stats/normal-distribution.js",
  "content/high/stats/permutation-combination.js",
  "content/middle/math/algebraic-expr.js",
  "content/middle/math/constructions.js",
  "content/middle/math/coordinate.js",
  "content/middle/math/direct-inverse.js",
  "content/middle/math/exponent-laws.js",
  "content/middle/math/factorization.js",
  "content/middle/math/inequality.js",
  "content/middle/math/inscribed-angle.js",
  "content/middle/math/integers.js",
  "content/middle/math/linear-equation.js",
  "content/middle/math/linear-function.js",
  "content/middle/math/polygon-circle.js",
  "content/middle/math/prime-factorization.js",
  "content/middle/math/pythagoras.js",
  "content/middle/math/quadratic-equation.js",
  "content/middle/math/quadratic-function.js",
  "content/middle/math/quadrilaterals.js",
  "content/middle/math/repeating-decimal.js",
  "content/middle/math/similarity.js",
  "content/middle/math/simultaneous.js",
  "content/middle/math/solid-volume.js",
  "content/middle/math/square-root.js",
  "content/middle/math/triangle-properties.js",
  "content/middle/math/trig-ratio.js",
  "content/middle/physics/buoyancy.js",
  "content/middle/physics/color-light.js",
  "content/middle/physics/force-balance.js",
  "content/middle/physics/free-fall.js",
  "content/middle/physics/heat-transfer.js",
  "content/middle/physics/heat.js",
  "content/middle/physics/motor-principle.js",
  "content/middle/physics/ohm.js",
  "content/middle/physics/reflection-refraction.js",
  "content/middle/physics/simple-machines.js",
  "content/middle/physics/speed.js",
  "content/middle/physics/static-electricity.js",
  "content/middle/physics/wave-basic.js",
  "content/middle/physics/weight-mass.js",
  "content/middle/physics/work-energy.js",
  "content/middle/stats/box-plot.js",
  "content/middle/stats/counting-basic.js",
  "content/middle/stats/frequency.js",
  "content/middle/stats/probability-basic.js",
  "content/middle/stats/scatter-correlation.js",
  "content/middle/stats/statistics-basic.js",
  "content/plus/bayes.js",
  "content/plus/derivative-advanced.js",
  "content/plus/derivative.js",
  "content/plus/energy-conservation.js",
  "content/plus/exponential.js",
  "content/plus/gravitation.js",
  "content/plus/integral.js",
  "content/plus/momentum.js",
  "content/plus/newton-second.js",
  "content/plus/people.js",
  "content/plus/quadratic-formula.js",
  "content/plus/uniform-acceleration.js",
  "content/university/math/eigen.js",
  "content/university/math/euler-formula.js",
  "content/university/math/gradient.js",
  "content/university/math/ode.js",
  "content/university/math/taylor.js",
  "content/university/physics/entropy.js",
  "content/university/physics/harmonic.js",
  "content/university/physics/schrodinger.js",
  "content/university/physics/uncertainty.js",
  "content/university/physics/wave-equation.js",
  "content/university/stats/clt.js",
  "content/university/stats/hypothesis-test.js",
  "content/university/stats/least-squares.js",
  "css/style.css",
  "icons/apple-touch-icon.png",
  "icons/favicon-64.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "index.html",
  "js/app.js",
  "js/mathexpr.js",
  "js/notebook.js",
  "lib/katex/fonts/KaTeX_AMS-Regular.woff2",
  "lib/katex/fonts/KaTeX_Caligraphic-Bold.woff2",
  "lib/katex/fonts/KaTeX_Caligraphic-Regular.woff2",
  "lib/katex/fonts/KaTeX_Fraktur-Bold.woff2",
  "lib/katex/fonts/KaTeX_Fraktur-Regular.woff2",
  "lib/katex/fonts/KaTeX_Main-Bold.woff2",
  "lib/katex/fonts/KaTeX_Main-BoldItalic.woff2",
  "lib/katex/fonts/KaTeX_Main-Italic.woff2",
  "lib/katex/fonts/KaTeX_Main-Regular.woff2",
  "lib/katex/fonts/KaTeX_Math-BoldItalic.woff2",
  "lib/katex/fonts/KaTeX_Math-Italic.woff2",
  "lib/katex/fonts/KaTeX_SansSerif-Bold.woff2",
  "lib/katex/fonts/KaTeX_SansSerif-Italic.woff2",
  "lib/katex/fonts/KaTeX_SansSerif-Regular.woff2",
  "lib/katex/fonts/KaTeX_Script-Regular.woff2",
  "lib/katex/fonts/KaTeX_Size1-Regular.woff2",
  "lib/katex/fonts/KaTeX_Size2-Regular.woff2",
  "lib/katex/fonts/KaTeX_Size3-Regular.woff2",
  "lib/katex/fonts/KaTeX_Size4-Regular.woff2",
  "lib/katex/fonts/KaTeX_Typewriter-Regular.woff2",
  "lib/katex/katex.min.css",
  "lib/katex/katex.min.js",
  "manifest.webmanifest"
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== RUNTIME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 우리 앱 파일: 온라인이면 최신 파일, 오프라인이면 저장해 둔 파일
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./')))
    );
    return;
  }

  // 외부 글꼴(Pretendard 등): 저장본을 먼저 쓰고 뒤에서 갱신
  event.respondWith(
    caches.open(RUNTIME).then(cache =>
      cache.match(req).then(hit => {
        const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') cache.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || net;
      })
    )
  );
});
