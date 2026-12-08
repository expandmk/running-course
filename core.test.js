const test = require('node:test');
const assert = require('node:assert');
const C = require('./core.js');
const P0 = [25.36822, 51.55113]; // 기준점: 메디나 센트랄레

test('haversine ~1006m for 0.01 deg lon', () => {
  const d = C.haversine(P0, [25.36822, 51.56113]);
  assert.ok(Math.abs(d - 1006) < 5, d);
});
test('offset lands at the requested distance', () => {
  for (const b of [0, 77, 180, 300]) {
    const p = C.offset(P0, b, 1234);
    assert.ok(Math.abs(C.haversine(P0, p) - 1234) < 1);
  }
});
test('candidateWaypoints: 6 candidates of 2 points', () => {
  const c = C.candidateWaypoints(P0, 5000);
  assert.strictEqual(c.length, 6);
  for (const w of c) assert.strictEqual(w.length, 2);
});
test('kmMarks: 2.5km line gives 2 marks', () => {
  const line = [P0, C.offset(P0, 90, 2500)];
  const m = C.kmMarks(line);
  assert.strictEqual(m.length, 2);
  assert.deepStrictEqual(m.map(x => x[2]), [1, 2]);
});
test('pathShare: on path 1, far 0, inside park 1', () => {
  const a = P0, b = C.offset(P0, 90, 600);
  const route = [a, b];
  assert.strictEqual(C.pathShare(route, [[a, b]], []), 1);
  const far = [C.offset(a, 0, 500), C.offset(b, 0, 500)];
  assert.strictEqual(C.pathShare(far, [[a, b]], []), 0);
  const park = [C.offset(a, 225, 300), C.offset(b, 135, 300), C.offset(b, 45, 300), C.offset(a, 315, 300)];
  assert.strictEqual(C.pathShare(route, [], [park]), 1);
});
test('pathShare: half on path gives ~0.5', () => {
  const a = P0, m = C.offset(P0, 90, 500), e = C.offset(P0, 90, 1000);
  const s = C.pathShare([a, e], [[a, m]], []);
  assert.ok(s > 0.4 && s < 0.6, s);
});
test('overlap: same route 1, parallel 500m away 0', () => {
  const a = [P0, C.offset(P0, 90, 1000)];
  assert.ok(C.overlap(a, a) > 0.99);
  const b = [C.offset(P0, 0, 500), C.offset(C.offset(P0, 90, 1000), 0, 500)];
  assert.strictEqual(C.overlap(a, b), 0);
});
test('pathShare tol: 25m-away path counts only with tol 30', () => {
  const a = P0, b = C.offset(P0, 90, 600);
  const side = [C.offset(a, 0, 25), C.offset(b, 0, 25)];
  assert.strictEqual(C.pathShare([a, b], [side], []), 0);
  assert.strictEqual(C.pathShare([a, b], [side], [], 30), 1);
});
test('candidateWaypoints rot shifts bearings by rot degrees', () => {
  const r0 = C.candidateWaypoints(P0, 5000, 1, 0)[0][0];
  const r30 = C.candidateWaypoints(P0, 5000, 1, 30)[0][0];
  assert.ok(C.haversine(r30, C.offset(P0, -35 + 30, 5000 / (2 * Math.PI) * 0.8)) < 1);
  assert.ok(C.haversine(r0, r30) > 100);
});
test('repeatShare: loop ~0, out-and-back ~1', () => {
  const a = P0, b = C.offset(P0, 90, 600), c = C.offset(b, 0, 600), d = C.offset(P0, 0, 600);
  assert.ok(C.repeatShare([a, b, c, d, a]) < 0.05);
  assert.ok(C.repeatShare([a, b, a]) > 0.7); // 반환점 앞뒤 100m는 세지 않음
});
test('mainDirection: route to the north-east', () => {
  assert.strictEqual(C.mainDirection(P0, [P0, C.offset(P0, 45, 1000), P0]), '북동');
});
test('candidateWaypointsAB: S->W1->W2->E straight-line sum ~0.8*target', () => {
  const E = C.offset(P0, 0, 1500);
  const c = C.candidateWaypointsAB(P0, E, 5000);
  assert.strictEqual(c.length, 6);
  for (const [w1, w2] of c) {
    // 타원 위 점: 두 초점까지 거리 합 = 2a = 4000
    for (const w of [w1, w2]) assert.ok(Math.abs(C.haversine(P0, w) + C.haversine(w, E) - 4000) < 20);
  }
  // 목표가 직선거리보다 짧으면 직선 위(폭 0)
  for (const [w] of C.candidateWaypointsAB(P0, E, 1000)) assert.ok(C.haversine(P0, w) + C.haversine(w, E) < 1520);
  // 같은 점이면 순환 후보
  assert.deepStrictEqual(C.candidateWaypointsAB(P0, P0, 5000), C.candidateWaypoints(P0, 5000));
});
test('walkCheck: footway W, road-only C, nothing U', () => {
  const a = P0, b = C.offset(P0, 90, 300), c = C.offset(b, 90, 300), d = C.offset(c, 90, 300);
  const r = C.walkCheck([a, b, c, d], [[a, b]], [], [[b, c]]);
  assert.strictEqual(r.car.length, 1);
  assert.ok(Math.abs(r.carLen - 300) < 30, r.carLen);
  assert.strictEqual(r.unk.length, 1);
  assert.ok(Math.abs(r.walk - 1 / 3) < 0.06, r.walk);
  // 차도와 나란한 보도(8m 옆)가 있으면 차도로 치지 않음
  const side = [C.offset(b, 0, 8), C.offset(c, 0, 8)];
  assert.strictEqual(C.walkCheck([b, c], [side], [], [[b, c]]).car.length, 0);
});

test('gpx: 좌표 수만큼 trkpt, 이름 이스케이프', () => {
  const g = C.gpx('코스 <1>', [P0, C.offset(P0, 90, 500)]);
  assert.match(g, /^<\?xml/);
  assert.strictEqual((g.match(/<trkpt /g) || []).length, 2);
  assert.ok(g.includes('코스 &lt;1&gt;'));
  assert.ok(g.includes(`lat="${P0[0].toFixed(6)}"`));
});