// 러닝 코스 계산 로직. 좌표는 모두 [lat, lon], 거리는 미터. 브라우저(window.Core)와 Node(require) 겸용.
(function (root) {
  const R = 6371000, rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;

  function haversine(a, b) {
    const dLa = rad(b[0] - a[0]), dLo = rad(b[1] - a[1]);
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLo / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function offset(p, bearingDeg, meters) {
    const d = meters / R, b = rad(bearingDeg), la = rad(p[0]), lo = rad(p[1]);
    const la2 = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(b));
    const lo2 = lo + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(la2));
    return [deg(la2), deg(lo2)];
  }

  // 6개 방향마다 출발지와 함께 삼각형을 이루는 경유지 2개
  function candidateWaypoints(start, targetM, k = 1, rot = 0) {
    const r = k * targetM / (2 * Math.PI) * 0.8;
    return [0, 60, 120, 180, 240, 300].map(b => b + rot).map(b => [offset(start, b - 35, r), offset(start, b + 35, r)]);
  }

  // 출발≠도착: 두 점을 초점으로 하는 타원(둘레 길이 ≈ 목표) 위 경유지 2개씩, 양쪽 3개씩 6개 후보
  function candidateWaypointsAB(start, end, targetM, k = 1, rot = 0) {
    const d = haversine(start, end);
    if (d < 50) return candidateWaypoints(start, targetM, k, rot);
    const P = projector(start[0]), s = P(start), e = P(end), toLL = q => [q[1] / (s[1] / start[0]), q[0] / (s[0] / start[1])];
    const a = Math.max(k * targetM * 0.8 / 2, d / 2), c = d / 2, b = Math.sqrt(a * a - c * c);
    const u = [(e[0] - s[0]) / d, (e[1] - s[1]) / d], v = [-u[1], u[0]], m = [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2];
    const pt = (th, side) => { const t = rad(th); return toLL([m[0] + a * Math.cos(t) * u[0] + side * b * Math.sin(t) * v[0], m[1] + a * Math.cos(t) * u[1] + side * b * Math.sin(t) * v[1]]); };
    const out = [];
    for (const side of [1, -1]) for (const al of [35, 55, 75]) out.push([pt(180 - al - rot / 3, side), pt(al + rot / 3, side)]);
    return out;
  }

  function routeLength(coords) {
    let s = 0;
    for (let i = 1; i < coords.length; i++) s += haversine(coords[i - 1], coords[i]);
    return s;
  }

  // 경로를 step 미터 간격 점으로 나눔(n=1000이면 1km 표시용)
  function along(coords, step, cb) {
    let acc = 0, next = step;
    for (let i = 1; i < coords.length; i++) {
      const a = coords[i - 1], b = coords[i], d = haversine(a, b);
      while (d > 0 && acc + d >= next) {
        const t = (next - acc) / d;
        cb([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], next);
        next += step;
      }
      acc += d;
    }
  }

  function kmMarks(coords) {
    const out = [];
    along(coords, 1000, (p, m) => out.push([p[0], p[1], Math.round(m / 1000)]));
    return out;
  }

  // 출발 근처 평면 근사(수 km 범위에서 오차 무시 가능)
  function projector(lat0) {
    const kx = R * Math.cos(rad(lat0)) * Math.PI / 180, ky = R * Math.PI / 180;
    return p => [p[1] * kx, p[0] * ky];
  }
  function segDist(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
    let t = L ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  }
  function inPoly(p, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  // 경로 중 보행로 tol(기본 15m) 이내이거나 공원 안인 구간의 비율(20m 간격 점 기준)
  function pathShare(coords, paths, parks, tol = 15) {
    if (!coords.length) return 0;
    const P = projector(coords[0][0]);
    const segs = [];
    for (const w of paths) for (let i = 1; i < w.length; i++) segs.push([P(w[i - 1]), P(w[i])]);
    const polys = parks.map(pl => pl.map(P));
    const pts = [coords[0]];
    along(coords, 20, p => pts.push(p));
    // shortcut: 모든 선분을 매번 훑음(점 수백 × 선분 수천), 느려지면 격자 색인으로 바꿀 것
    let hit = 0;
    for (const q of pts) {
      const p = P(q);
      if (polys.some(pl => inPoly(p, pl)) || segs.some(([a, b]) => segDist(p, a, b) <= tol)) hit++;
    }
    return hit / pts.length;
  }

  // 경로 a 중 경로 b와 겹치는 비율(중복 코스 거르기용)
  const overlap = (a, b) => pathShare(a, [b], []);

  // 보도 확인: 10m 간격 점마다 보행로 12m 안이거나 공원·해변 안이면 W, 아니고 큰길 15m 안이면 C(차도), 그 밖은 U(보도 미확인).
  // C·U가 이어진 구간(각 20m·40m 이상)을 좌표와 함께 돌려줌
  function walkCheck(coords, paths, parks, roads) {
    if (coords.length < 2) return { walk: 0, car: [], unk: [], carLen: 0, unkLen: 0 };
    const P = projector(coords[0][0]), pr = coords.map(P);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of pr) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const inBox = ([x, y]) => x > x0 - 30 && x < x1 + 30 && y > y0 - 30 && y < y1 + 30;
    const segsOf = ws => { const s = []; for (const w of ws) { const q = w.map(P); for (let i = 1; i < q.length; i++) if (inBox(q[i - 1]) || inBox(q[i])) s.push([q[i - 1], q[i]]); } return s; };
    const ps = segsOf(paths), rs = segsOf(roads), polys = parks.map(pl => pl.map(P)).filter(pl => pl.some(inBox));
    const pts = [[coords[0], 0]];
    along(coords, 10, (p, m) => pts.push([p, m]));
    const kind = q => { const p = P(q); return polys.some(pl => inPoly(p, pl)) || ps.some(([a, b]) => segDist(p, a, b) <= 12) ? 'W' : rs.some(([a, b]) => segDist(p, a, b) <= 15) ? 'C' : 'U'; };
    const runs = { C: [], U: [] }; let cur = null, w = 0;
    for (const [q, m] of pts) {
      const k = kind(q); if (k === 'W') w++;
      if (k === 'W') { cur = null; continue; }
      if (!cur || cur.k !== k) { cur = { k, from: m, len: 0, coords: [] }; runs[k].push(cur); }
      cur.coords.push(q); cur.len = m - cur.from + 10;
    }
    const car = runs.C.filter(r => r.len >= 20), unk = runs.U.filter(r => r.len >= 40);
    const sum = a => a.reduce((s, r) => s + r.len, 0);
    return { walk: w / pts.length, car, unk, carLen: sum(car), unkLen: sum(unk) };
  }

  // 같은 길을 되돌아오는 비율: 경로상 200m 넘게 떨어진 다른 지점과 15m 안에서 겹치는 점의 비율(왕복·막다른 길 감지)
  function repeatShare(coords) {
    if (coords.length < 2) return 0;
    const P = projector(coords[0][0]), pts = [[P(coords[0]), 0]];
    along(coords, 20, (p, m) => pts.push([P(p), m]));
    let hit = 0;
    for (const [p, m] of pts) if (pts.some(([q, n]) => Math.abs(m - n) > 200 && Math.hypot(p[0] - q[0], p[1] - q[1]) <= 15)) hit++;
    return hit / pts.length;
  }

  // 출발지에서 본 코스 중심의 방향(8방위)
  function mainDirection(start, coords) {
    const c = coords.reduce((s, p) => [s[0] + p[0] / coords.length, s[1] + p[1] / coords.length], [0, 0]);
    const b = (deg(Math.atan2(rad(c[1] - start[1]) * Math.cos(rad(start[0])), rad(c[0] - start[0]))) + 360) % 360;
    return ['북', '북동', '동', '남동', '남', '남서', '서', '북서'][Math.round(b / 45) % 8];
  }

  // 시계·러닝 앱에 넣을 GPX 1.1 트랙
  function gpx(name, coords) {
    const x = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    return '<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="running-course" xmlns="http://www.topografix.com/GPX/1/1">\n<trk><name>' + x(name) + '</name><trkseg>\n' +
      coords.map(([la, lo]) => `<trkpt lat="${la.toFixed(6)}" lon="${lo.toFixed(6)}"/>`).join('\n') + '\n</trkseg></trk>\n</gpx>\n';
  }

  const Core = { haversine, offset, candidateWaypoints, candidateWaypointsAB, walkCheck, routeLength, kmMarks, pathShare, overlap, repeatShare, mainDirection, gpx };
  if (typeof module !== 'undefined') module.exports = Core; else root.Core = Core;
})(this);
