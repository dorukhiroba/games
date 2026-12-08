// Agalarla Golf · Bulut Adaları (sky isles) pack: big courses of grassy islands floating in the sky. Holes go from easy to hard.
// Field notes: see "course packs" in ../index.html. void is the open sky between islands (the outer wall runs round it like a fence),
// bridge a rope bridge, boost a wind stream, slope a steady wind, posts are trees, blocks hedges, sliders drifting clouds.
// Local helpers:
//   I(cx, cy, rx, ry, wobble, k, phase) is a slightly wobbly oval island; isl.a(a0, a1) gives the points of its rim from angle a0 to a1
//     (degrees, 0 = right, 90 = down).
//   chain(L, N) is the outline of islands L joined one after another by necks; N[k] is the half-width of the neck from L[k] to L[k+1],
//     or [half-width, angle on L[k], angle on L[k+1]]. skyOf(L, N) is the sky (void) of every neck, span(L, N, k, w) a rope bridge over neck k.
//   ringV(cx, cy, r0x, r0y, r1x, r1y, a0, a1, cuts) is the sky between an inner and an outer oval from angle a0 to a1, reaching out past
//     the fence where a cut [c0, c1] is. sm(poly) rounds a polygon off. E(cx, cy, rx, ry, n, deg) is an ellipse.
(window.AG_PACKS = window.AG_PACKS || []).push({ k: 'sky', th: 'sky', holes: ({ R, RR, C, NG, bar, rot, move }) => {
  const D = Math.PI / 180, rd = v => Math.round(v * 10) / 10, cl = v => Math.max(-1, Math.min(1, v));
  const ea = (cx, cy, rx, ry, a0, a1, n, wb, k, ph) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * D, m = 1 + wb * Math.sin(k * a + ph); return [rd(cx + Math.cos(a) * rx * m), rd(cy + Math.sin(a) * ry * m)]; });
  const I = (cx, cy, rx, ry = rx, wb = 0.04, k = 3, ph = 0) => ({ cx, cy, rx, ry, a: (a0, a1, n) => ea(cx, cy, rx, ry, a0, a1, n || Math.max(2, Math.round(Math.abs(a1 - a0) / 17)), wb, k, ph) });
  const E = (cx, cy, rx, ry, n = 20, deg = 0) => rot(ea(cx, cy, rx, ry, 0, 360 - 360 / n, n - 1, 0, 0, 0), cx, cy, deg);
  const sm = (P, it = 2) => { for (let k = 0; k < it; k++) P = P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return [[rd(p[0] * 0.75 + q[0] * 0.25), rd(p[1] * 0.75 + q[1] * 0.25)], [rd(p[0] * 0.25 + q[0] * 0.75), rd(p[1] * 0.25 + q[1] * 0.75)]]; }); return P; };
  const rim = (S, a, d = 0) => [rd(S.cx + Math.cos(a * D) * (S.rx - d)), rd(S.cy + Math.sin(a * D) * (S.ry - d))];
  const nek = (L, N, k) => { const A = L[k], B = L[k + 1], n = [].concat(N[k]), w = n[0], ta = n[1] ?? Math.atan2(B.cy - A.cy, B.cx - A.cx) / D, tb = n[2] ?? ta + 180;
    return { A, B, ta, tb, al: Math.asin(cl(w / ((A.rx + A.ry) / 2))) / D, be: Math.asin(cl(w / ((B.rx + B.ry) / 2))) / D }; };
  const up = (s, e) => { while (e <= s) e += 360; while (e - s > 360) e -= 360; return e; };
  const chain = (L, N) => { const n = L.length, K = N.map((_, k) => nek(L, N, k)), s = [], arc = (S, a0, a1) => s.push(...S.a(a0, up(a0, a1)));
    for (let i = 1; i < n - 1; i++) arc(L[i], K[i - 1].tb + K[i - 1].be, K[i].ta - K[i].al);
    arc(L[n - 1], K[n - 2].tb + K[n - 2].be, K[n - 2].tb - K[n - 2].be);
    for (let i = n - 2; i > 0; i--) arc(L[i], K[i].ta + K[i].al, K[i - 1].tb - K[i - 1].be);
    arc(L[0], K[0].ta + K[0].al, K[0].ta - K[0].al);
    return s; };
  const V = p => ({ t: 'void', p }), BR = p => ({ t: 'bridge', p });
  const skyOf = (L, N) => N.map((_, k) => { const q = nek(L, N, k); return V([...q.A.a(q.ta - q.al, q.ta + q.al, 3), ...q.B.a(q.tb - q.be, q.tb + q.be, 3)]); });
  const span = (L, N, k, w = 80, d = 24) => { const q = nek(L, N, k); return BR(bar(...rim(q.A, q.ta, d), ...rim(q.B, q.tb, d), w)); };
  // ways: P is a polyline (smo rounds it off); at(P, s, o) is the point s along it, o to its right; tan(P, s) its direction there
  const smo = (P, it = 2) => { for (let k = 0; k < it; k++) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const p = P[i], q = P[i + 1]; Q.push([p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]); } Q.push(P[P.length - 1]); P = Q; } return P; };
  const plen = P => P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
  const along = (P, s) => { for (let i = 0; i < P.length - 1; i++) { const [x1, y1] = P[i], [x2, y2] = P[i + 1], l = Math.hypot(x2 - x1, y2 - y1); if (s <= l || i === P.length - 2) { const u = s / l; return [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, -(y2 - y1) / l, (x2 - x1) / l]; } s -= l; } };
  const at = (P, s, o = 0) => { const [x, y, nx, ny] = along(P, s); return [rd(x + nx * o), rd(y + ny * o)]; };
  const tan = (P, s) => { const [, , nx, ny] = along(P, s); return [rd(ny), rd(-nx)]; };
  // the band between offsets o1 and o2 from s0 to s1 along P; inside a cut [c0, c1] its first edge goes out to offset oc instead
  const strip = (P, o1, o2, s0 = 0, s1 = plen(P), cuts = [], oc = o1, st = 70) => {
    const ms = [s0, s1]; for (const c of cuts) ms.push(...c); for (let s = s0 + st; s < s1; s += st) ms.push(s);
    const S = [...new Set(ms.filter(s => s >= s0 && s <= s1).map(rd))].sort((a, b) => a - b), A = [], B = [];
    for (const s of S) { const c = cuts.find(([c0, c1]) => s >= c0 && s <= c1);
      if (!c) A.push(at(P, s, o1)); else if (s === c[0]) A.push(at(P, s, o1), at(P, s, oc)); else if (s === c[1]) A.push(at(P, s, oc), at(P, s, o1)); else A.push(at(P, s, oc));
      B.push(at(P, s, o2)); }
    return [...A, ...B.reverse()]; };
  // a ramp (or a wind stream) centred on (cx, cy) pointing deg, l long and w wide
  const rmp = (cx, cy, deg, l = 44, w = 90, t = 'ramp') => ({ t, p: rot(R(rd(cx - l / 2), rd(cy - w / 2), l, w), cx, cy, deg), d: [rd(Math.cos(deg * D)), rd(Math.sin(deg * D))] });
  // a windmill beside the mouth of neck k (on its first island, or its second when end is 1), its arms sweeping across the bridge
  const mill = (L, N, k, end, side, len, n, w, off = 90) => { const q = nek(L, N, k), S = end ? q.B : q.A, t = end ? q.tb : q.ta, [x, y] = rim(S, t, 48);
    return { x: rd(x - Math.sin(t * D) * side * off), y: rd(y + Math.cos(t * D) * side * off), L: len, n, w, t: 9 }; };
  // a light beam across the rope bridge of neck k, at fraction f along it
  const gk = (L, N, k, f, w, per, on, ph) => { const q = nek(L, N, k), [x1, y1] = rim(q.A, q.ta, 24), [x2, y2] = rim(q.B, q.tb, 24), l = Math.hypot(x2 - x1, y2 - y1),
    nx = -(y2 - y1) / l * (w / 2 + 6), ny = (x2 - x1) / l * (w / 2 + 6), mx = x1 + (x2 - x1) * f, my = y1 + (y2 - y1) * f; return [rd(mx + nx), rd(my + ny), rd(mx - nx), rd(my - ny), per, on, ph]; };
  const ringV = (cx, cy, r0x, r0y, r1x, r1y, a0, a1, cuts = [], ro = 1.7) => {
    const P = (a, kx, ky) => [rd(cx + Math.cos(a * D) * kx), rd(cy + Math.sin(a * D) * ky)], out = [], ms = [a0, a1];
    for (const c of cuts) ms.push(...c); for (let a = a0 + 6; a < a1; a += 6) ms.push(a);
    [...new Set(ms.filter(a => a >= a0 && a <= a1))].sort((x, y) => x - y).forEach(a => { const c = cuts.find(([c0, c1]) => a >= c0 && a <= c1);
      if (!c) out.push(P(a, r1x, r1y)); else if (a === c[0]) out.push(P(a, r1x, r1y), P(a, r1x * ro, r1y * ro)); else if (a === c[1]) out.push(P(a, r1x * ro, r1y * ro), P(a, r1x, r1y)); else out.push(P(a, r1x * ro, r1y * ro)); });
    const n = Math.max(2, Math.ceil((a1 - a0) / 9)); for (let i = 0; i <= n; i++) out.push(P(a1 - (a1 - a0) * i / n, r0x, r0y));
    return out; };
  const H = [];

  { // 1: two islands and a rope bridge
    const L = [I(310, 380, 250, 250, 0.04, 3, 0.5), I(1060, 380, 300, 260, 0.04, 4, 1)], N = [85];
    H.push({ name: { tr: 'Gökyüzü Kapısı', en: 'Sky Gate' }, par: 3, w: 1400, h: 760, tee: [140, 380], cup: [1210, 300], shape: chain(L, N),
      zones: [...skyOf(L, N), span(L, N, 0, 84), { t: 'water', p: E(1100, 510, 85, 52) }, { t: 'hill', c: [1210, 300, 56], k: -110 }],
      posts: [[420, 255, 18], [420, 505, 18], [975, 290, 20], [1290, 440, 16]], coins: [[660, 380], [230, 215], [1095, 425], [1220, 190]] });
  }
  { // 2: a wind lane: wind streams on two islets carry the ball across three bridges
    const L = [I(240, 420, 190, 230, 0.05, 3, 1), I(760, 420, 115, 125, 0.05, 2, 0), I(1200, 420, 115, 125, 0.05, 2, 2), I(1660, 420, 240, 270, 0.05, 4, 2)], N = [64, 64, 64];
    H.push({ name: { tr: 'Kuş Yolu', en: 'Bird Lane' }, th: 'dusk', par: 3, w: 1940, h: 840, tee: [120, 420], cup: [1760, 290], shape: chain(L, N),
      zones: [...skyOf(L, N), span(L, N, 0, 76), span(L, N, 1, 76), span(L, N, 2, 76), { t: 'boost', p: RR(700, 390, 120, 60, 12), d: [1, 0] }, { t: 'boost', p: RR(1140, 390, 120, 60, 12), d: [1, 0] },
        { t: 'sand', p: E(1600, 420, 62, 90, 16) }, { t: 'water', p: E(1740, 560, 90, 55, 18, 10) }, { t: 'hill', c: [1760, 290, 54], k: -100 }],
      posts: [[1680, 250, 18], [260, 270, 16], [260, 570, 16]], coins: [[760, 340], [1200, 500], [1530, 575], [1850, 420]] });
  }
  { // 3: a windmill islet between two bridges
    const L = [I(260, 400, 210, 240, 0.05, 3, 2), I(900, 400, 215, 205, 0.03, 5, 0), I(1540, 400, 225, 250, 0.05, 3, 4)], N = [[65, -25, 205], [65, 25, 155]];
    H.push({ name: { tr: 'Değirmen Köprüsü', en: 'Windmill Bridge' }, par: 3, w: 1800, h: 800, tee: [150, 310], cup: [1630, 360], shape: chain(L, N),
      zones: [...skyOf(L, N), span(L, N, 0), span(L, N, 1), { t: 'sand', p: E(1520, 250, 70, 40, 14, -20) }, { t: 'hill', c: [1630, 360, 54], k: -100 }],
      spinners: [{ x: 900, y: 400, L: 110, n: 2, w: 0.9, t: 9 }],
      posts: [[300, 560, 18], [1500, 560, 20]], coins: [[600, 305], [900, 250], [900, 560], [1200, 500], [1700, 520]] });
  }
  { // 4: island hopping: ramps jump the gaps, bridges go round
    const L = [I(260, 420, 210, 250, 0.05, 3, 1), I(980, 420, 260, 280, 0.04, 4, 0), I(1730, 420, 220, 260, 0.05, 3, 3)], N = [220, 220];
    H.push({ name: { tr: 'Basamak Taşları', en: 'Stepping Stones' }, par: 4, w: 2000, h: 840, tee: [140, 420], cup: [1790, 330], shape: chain(L, N),
      zones: [...skyOf(L, N), BR(bar(320, 232, 850, 238, 70)), BR(bar(1110, 606, 1650, 600, 70)),
        { t: 'ramp', p: R(398, 375, 46, 90), d: [1, 0] }, { t: 'ramp', p: R(1166, 375, 46, 90), d: [1, 0] },
        { t: 'sand', p: E(1110, 420, 44, 62, 14) }, { t: 'sand', p: E(1640, 500, 70, 45, 14, 15) }, { t: 'hill', c: [1790, 330, 56], k: -110 }],
      posts: [[250, 260, 16], [250, 580, 16], [960, 300, 20], [960, 540, 20]], coins: [[1902, 520], [880, 420], [1390, 603], [1600, 250]] });
  }
  { // 5: a ring of islands round a central pond island; jump in and out across the sky
    const cx = 820, cy = 660;
    H.push({ name: { tr: 'Göl Halkası', en: 'Pond Ring' }, th: 'dusk', par: 4, w: 1640, h: 1320, tee: [150, 660], cup: [1420, 790],
      shape: ea(cx, cy, 760, 600, 0, 351, 39, 0.03, 5, 0),
      zones: [V(ringV(cx, cy, 255, 205, 505, 400, 94, 446, [[256, 284], [390, 408]])), BR(bar(cx, cy + 180, cx, cy + 430, 90)), BR(bar(660, 160, 980, 160, 80)), BR(bar(1400, 880, 1215, 1065, 80)),
        { t: 'water', p: E(cx, cy, 120, 80, 18) }, { t: 'ramp', p: R(258, 615, 42, 90), d: [1, 0] }, { t: 'ramp', p: R(1030, 610, 42, 90), d: [1, 0] },
        { t: 'hill', c: [1420, 790, 56], k: -110 }],
      posts: [[300, 330, 20], [1300, 330, 20], [500, 1080, 18], [1380, 640, 16]], coins: [[820, 160], [413, 925], [990, 600], [1329, 996], [1150, 1050]] });
  }
  { // 6: a fork: the safe way runs round the bottom on a wind stream, the bold one jumps to a sandy peninsula and takes its short bridge
    H.push({ name: { tr: 'Çatal Ada', en: 'Forked Isle' }, par: 4, w: 2200, h: 1100, tee: [250, 345], cup: [1880, 200],
      shape: sm([[60, 140], [600, 70], [1250, 100], [1800, 60], [2140, 160], [2150, 600], [2080, 1010], [1300, 1050], [600, 1020], [80, 1000], [40, 600]]),
      zones: [V(sm([[640, -20], [900, -20], [895, 300], [940, 450], [1180, 450], [1225, 300], [1220, -20], [1480, -20], [1470, 330], [1540, 530], [2300, 545], [2300, 700], [1600, 700], [1100, 660], [700, 650], [600, 530], [625, 260]])),
        { t: 'ramp', p: R(556, 300, 40, 90), d: [1, 0] }, { t: 'sand', p: E(1080, 345, 80, 52, 18) }, BR(bar(1185, 345, 1500, 345, 80)), BR(bar(1900, 480, 1900, 760, 84)),
        { t: 'boost', p: RR(900, 820, 160, 70, 14), d: [1, 0] }, { t: 'hill', c: [1880, 200, 56], k: -110 }],
      posts: [[1720, 300, 20], [1980, 340, 18], [1300, 780, 20], [1550, 960, 18], [350, 560, 18]],
      coins: [[1000, 250], [1330, 345], [1655, 259], [1495, 306], [529, 344]] });
  }
  { // 7: a U of islands; the sky gate on the far island skips the long way round
    const L = [I(250, 320, 190, 210, 0.05, 3, 1), I(800, 300, 220, 200, 0.04, 4, 0), I(1450, 310, 240, 220, 0.05, 3, 2), I(1650, 900, 220, 200, 0.05, 3, 1), I(900, 910, 300, 220, 0.04, 4, 3)], N = [60, 60, 60, 64];
    H.push({ name: { tr: 'Gök Geçidi', en: 'Sky Passage' }, th: 'dusk', par: 4, w: 2000, h: 1200, tee: [140, 320], cup: [1000, 1040], shape: chain(L, N),
      zones: [...skyOf(L, N), span(L, N, 0), span(L, N, 1), span(L, N, 2), span(L, N, 3), { t: 'sand', p: E(800, 170, 80, 40) }, { t: 'water', p: E(720, 1010, 60, 40) }, { t: 'hill', c: [1000, 1040, 56], k: -110 }],
      portals: [[1600, 310, 700, 820]], posts: [[1440, 230, 18], [1440, 390, 18], [1650, 820, 18], [1120, 830, 18]],
      coins: [[520, 310], [1580, 200], [873, 776], [1051, 318], [1334, 319]] });
  }
  { // 8: a star of five points round a windmill hub; ramps and rim bridges hop from point to point across the sky between
    const sx = 1.25, P = (a, r) => [rd(1050 + Math.cos(a * D) * r * sx), rd(850 + Math.sin(a * D) * r)];
    const wedge = a => V(sm([P(a - 10, 285), P(a, 262), P(a + 10, 285), P(a + 21, 560), P(a + 23, 1050), P(a - 23, 1050), P(a - 21, 560)], 1));
    H.push({ name: { tr: 'Yıldız Adası', en: 'Star Isle' }, par: 4, w: 2100, h: 1700, tee: P(-90, 690), cup: P(54, 650),
      shape: ea(1050, 850, 1000, 800, 0, 352, 44, 0.025, 5, 0), zones: [wedge(-54), wedge(18), wedge(90), wedge(162), wedge(234),
        BR(bar(...P(-80, 645), ...P(-28, 645), 80)), BR(bar(...P(-8, 645), ...P(44, 645), 80)), rmp(...P(-80, 390), 30), rmp(...P(-7, 390), 104),
        { t: 'water', p: E(...P(198, 560), 80, 50) }, { t: 'sand', p: E(...P(126, 560), 80, 50) }, { t: 'hill', c: [...P(54, 650), 56], k: -110 }],
      spinners: [{ x: 1050, y: 850, L: 130, n: 4, w: 0.9, t: 9 }], bumpers: [[...P(-54, 215), 16], [...P(90, 215), 16], [...P(162, 215), 16], [...P(234, 215), 16]],
      blocks: [bar(...P(43, 470), ...P(65, 470), 18)], posts: [[...P(-18, 560), 18], [...P(-90, 470), 16]], coins: [[1476, 381], [1443, 1065], [1532, 1155], [1385, 1006], [1062, 750], [1344, 1174]] });
  }
  { // 9: a figure eight round two holes in the sky; a bridge cuts the first, a ramp jumps into the island in the second
    const sh = [...ea(700, 680, 600, 520, 24, 336, 22, 0.03, 4, 0), ...ea(1800, 680, 600, 520, 204, 516, 22, 0.03, 4, 1)];
    H.push({ name: { tr: 'Sekiz Adası', en: 'Figure Eight' }, th: 'dusk', par: 4, w: 2500, h: 1360, tee: [150, 680], cup: [1830, 690], shape: sh,
      zones: [V(E(700, 680, 330, 250, 28)), V(ringV(1800, 680, 150, 115, 330, 250, 270, 630)), BR(bar(470, 480, 930, 880, 84)), BR(bar(1800, 395, 1800, 600, 84)),
        { t: 'ramp', p: R(1395, 635, 44, 90), d: [1, 0] }, { t: 'water', p: E(700, 300, 95, 42) }, { t: 'sand', p: E(1800, 1060, 90, 45) }, { t: 'hill', c: [1830, 690, 50], k: -100 }],
      bumpers: [[1250, 540, 16], [1250, 820, 16]], posts: [[400, 1000, 18], [2150, 380, 18], [2200, 950, 18]],
      coins: [[920, 466], [1250, 680], [1800, 300], [2330, 680], [700, 1080]] });
  }
  { // 10: long rope bridges with clouds drifting across them
    const L = [I(230, 450, 180, 220, 0.05, 3, 1), I(1150, 450, 230, 260, 0.04, 4, 0), I(2050, 450, 200, 230, 0.05, 3, 2)], N = [170, 170];
    H.push({ name: { tr: 'Bulut Sürüsü', en: 'Cloud Drift' }, par: 5, w: 2300, h: 900, tee: [120, 450], cup: [2120, 380], shape: chain(L, N),
      zones: [...skyOf(L, N), span(L, N, 0, 84), span(L, N, 1, 84), { t: 'water', p: E(1160, 610, 90, 50) }, { t: 'sand', p: E(1950, 570, 70, 45) }, { t: 'hill', c: [2120, 380, 56], k: -110 }],
      sliders: [{ x: 540, y: 300, w: 80, h: 50, dx: 0, dy: 260, T: 3.4 }, { x: 760, y: 560, w: 80, h: 50, dx: 0, dy: -260, T: 2.8 }, { x: 1580, y: 300, w: 80, h: 50, dx: 0, dy: 260, T: 3 }],
      posts: [[1100, 330, 20], [1260, 520, 18], [250, 300, 16], [250, 600, 16]], coins: [[680, 450], [1773, 452], [1650, 450], [2000, 650]] });
  }
  { // 11: light beams flicker across the bridges; a ramp jumps the middle gap instead
    const L = [I(230, 450, 170, 220, 0.05, 3, 1), I(820, 450, 200, 230, 0.04, 4, 0), I(1450, 440, 210, 240, 0.05, 3, 2), I(2120, 830, 240, 230, 0.04, 5, 1)], N = [64, 200, [62, 80, 205]];
    H.push({ name: { tr: 'Işık Perdesi', en: 'Light Curtain' }, th: 'dusk', par: 5, w: 2440, h: 1100, tee: [120, 450], cup: [2200, 880], shape: chain(L, N),
      zones: [...skyOf(L, N), span(L, N, 0), BR(bar(880, 290, 1370, 290, 76)), span(L, N, 2), { t: 'ramp', p: R(958, 405, 44, 90), d: [1, 0] },
        { t: 'sand', p: E(1450, 440, 110, 95, 18) }, { t: 'water', p: E(2010, 960, 70, 45) }, { t: 'hill', c: [2200, 880, 56], k: -110 }],
      gates: [gk(L, N, 0, 0.5, 80, 2.4, 0.45, 0), [1125, 246, 1125, 334, 2.6, 0.5, 0.3], gk(L, N, 2, 0.35, 80, 2.2, 0.45, 0.1), gk(L, N, 2, 0.65, 80, 2.2, 0.45, 0.6)],
      blocks: [bar(1336, 535, 1398, 676, 18)], posts: [[800, 300, 18], [800, 600, 18], [1580, 300, 18], [2080, 720, 18]], coins: [[525, 450], [1125, 290], [1120, 450], [1700, 700], [2280, 740]] });
  }
  { // 12: a row of islands up a long diagonal, a windmill sweeping across every bridge mouth
    const L = [I(260, 1040, 200, 180, 0.05, 3, 1), I(850, 760, 220, 190, 0.04, 4, 0), I(1450, 500, 220, 190, 0.05, 3, 2), I(2030, 260, 210, 180, 0.04, 5, 1)], N = [64, 64, 64];
    H.push({ name: { tr: 'Yel Değirmenleri', en: 'Windmill Row' }, th: 'dusk', par: 5, w: 2300, h: 1260, tee: [130, 1100], cup: [2070, 140], shape: chain(L, N),
      zones: [...skyOf(L, N), span(L, N, 0, 84), span(L, N, 1, 84), span(L, N, 2, 84), { t: 'sand', p: E(1440, 600, 70, 40, 14, -20) }, { t: 'hill', c: [2070, 140, 54], k: -100 }],
      spinners: [mill(L, N, 0, 1, -1, 125, 3, 1.1), mill(L, N, 1, 1, 1, 125, 3, -1.2), mill(L, N, 2, 1, -1, 125, 2, 1.3)],
      bumpers: [[820, 880, 16], [1520, 380, 16]], blocks: [bar(1925, 215, 2140, 232, 18)],
      posts: [[300, 920, 18], [1000, 860, 18]], coins: [[560, 900], [930, 640], [1150, 640], [1740, 380], [1960, 330]] });
  }
  { // 13: a long corridor in a storm: the wind blows towards the open sky, two gaps to bridge or jump, hedges as windbreaks
    const P = smo([[120, 330], [700, 330], [1250, 640], [1850, 900], [2480, 940]]), L = plen(P);
    const wind = (a, b) => { const [, , nx, ny] = along(P, (a + b) / 2); return { t: 'slope', p: strip(P, -275, 100, a, b), f: [rd(nx * 95), rd(ny * 95)] }; };
    H.push({ name: { tr: 'Fırtına Koridoru', en: 'Storm Corridor' }, par: 5, w: 2600, h: 1260, tee: at(P, 130, -90), cup: at(P, L - 170, -70),
      shape: sm(strip(P, -280, 280, 0, L, [], -280, 120), 1),
      zones: [V(strip(P, 110, 440, 0, L, [[780, 940], [1620, 1780]], -440)), wind(260, 740), wind(980, 1520), wind(1820, 2200),
        BR(bar(...at(P, 750, -170), ...at(P, 970, -170), 90)), BR(bar(...at(P, 1590, -170), ...at(P, 1810, -170), 90)),
        { t: 'ramp', p: strip(P, -80, 60, 1570, 1610), d: tan(P, 1590) }, { t: 'hill', c: [...at(P, L - 170, -70), 56], k: -110 }],
      blocks: [bar(...at(P, 420, 78), ...at(P, 600, 78), 16), bar(...at(P, 1180, 78), ...at(P, 1380, 78), 16)], spinners: [{ x: at(P, 2060, -100)[0], y: at(P, 2060, -100)[1], L: 105, n: 3, w: 1.0, t: 9 }],
      posts: [[...at(P, 1050, -190), 18], [...at(P, 2000, -170), 18], [...at(P, 2300, 40), 16]],
      coins: [at(P, 860, -170), at(P, 650, 70), at(P, 1700, -170), at(P, 1300, 0), at(P, 2120, 60)] });
  }
  { // 14: an S-shaped trail: wind streams speed you along it, ramps drop you straight down across the two arms of sky
    H.push({ name: { tr: 'Gün Batımı Yolu', en: 'Sunset Trail' }, th: 'dusk', par: 5, w: 2100, h: 1560, tee: [1700, 260], cup: [250, 1330],
      shape: sm([[100, 240], [500, 90], [1000, 150], [1500, 70], [1950, 190], [2010, 390], [1770, 530], [1970, 690], [1910, 850], [2010, 1120], [1880, 1450], [1400, 1490], [900, 1410], [450, 1490], [90, 1370], [120, 1210], [340, 1080], [110, 940], [60, 760], [150, 480]]),
      zones: [V(sm([[470, 470], [800, 430], [1300, 465], [2150, 430], [2150, 610], [1300, 610], [800, 630], [510, 600]])),
        V(sm([[-100, 990], [600, 1010], [1100, 975], [1560, 1015], [1580, 1130], [1100, 1165], [600, 1155], [-100, 1170]])),
        { t: 'boost', p: RR(950, 220, 160, 70, 14), d: [-1, 0] }, { t: 'boost', p: RR(700, 770, 160, 70, 14), d: [1, 0] }, { t: 'boost', p: RR(780, 1295, 160, 70, 14), d: [-1, 0] },
        { t: 'ramp', p: R(1250, 390, 120, 40), d: [0, 1] }, { t: 'ramp', p: R(450, 938, 120, 40), d: [0, 1] },
        { t: 'sand', p: E(1300, 690, 90, 45) }, { t: 'hill', c: [250, 1330, 56], k: -110 }],
      bumpers: [[260, 560, 16], [380, 860, 16], [1800, 720, 16], [1760, 1000, 16]], posts: [[1500, 200, 18], [300, 1200, 16], [1420, 1420, 20]],
      coins: [[1030, 255], [600, 280], [201, 969], [137, 571], [464, 507], [1402, 121]] });
  }
  { // 15: a climb up four tiers: the bridges switch back, ramps jump straight up the gaps
    const band = (y, a, b) => V(sm([[-60, y - a], [300, y - a - 25], [650, y - a + 10], [1000, y - a - 20], [1360, y - a], [1360, y + b], [1000, y + b - 15], [650, y + b + 15], [300, y + b - 10], [-60, y + b]]));
    H.push({ name: { tr: 'Kartal Yuvası', en: "Eagle's Nest" }, par: 5, w: 1300, h: 2500, tee: [650, 2310], cup: [650, 280],
      shape: sm([[220, 90], [640, 40], [1100, 130], [1240, 520], [1120, 900], [1260, 1250], [1150, 1650], [1260, 2000], [1000, 2440], [420, 2460], [80, 2150], [180, 1750], [60, 1350], [170, 1000], [50, 620]]),
      zones: [band(1950, 80, 80), band(1360, 90, 90), band(760, 100, 100), BR(bar(1000, 2080, 1000, 1820, 84)), BR(bar(300, 1490, 300, 1230, 84)), BR(bar(950, 900, 950, 620, 84)),
        { t: 'ramp', p: R(330, 2048, 150, 40), d: [0, -1] }, { t: 'ramp', p: R(780, 1468, 150, 40), d: [0, -1] }, { t: 'ramp', p: R(380, 878, 150, 40), d: [0, -1] },
        { t: 'hill', c: [650, 280, 56], k: -110 }],
      spinners: [{ x: 650, y: 1680, L: 95, n: 3, w: 1.1, t: 9 }], bumpers: [[560, 1060, 16], [820, 1110, 16]],
      posts: [[520, 290, 18], [780, 290, 18], [650, 420, 16], [290, 2200, 18], [1010, 2240, 18]],
      coins: [[1000, 1950], [300, 1360], [950, 760], [650, 1520], [405, 1800], [1062, 1465]] });
  }
  { // 16: a stair of islands zig-zagging down, a windmill halfway
    const L = [I(300, 220, 210, 150, 0.05, 3, 0), I(880, 480, 200, 150, 0.05, 3, 1), I(320, 820, 210, 150, 0.05, 3, 2), I(880, 1150, 200, 150, 0.05, 3, 3), I(520, 1480, 300, 170, 0.05, 4, 1)], N = [60, 60, 60, 60];
    H.push({ name: { tr: 'Bulut Merdiveni', en: 'Cloud Stair' }, par: 6, w: 1200, h: 1700, tee: [170, 165], cup: [400, 1500], shape: chain(L, N),
      zones: [...skyOf(L, N), span(L, N, 0), span(L, N, 1), span(L, N, 2), span(L, N, 3), { t: 'sand', p: E(950, 400, 60, 34) }, { t: 'sand', p: E(250, 920, 70, 34) },
        { t: 'slope', p: E(860, 500, 130, 90, 16), f: [-86, 52] }, { t: 'slope', p: E(330, 810, 130, 90, 16), f: [86, 51] }, { t: 'slope', p: E(870, 1150, 130, 90, 16), f: [-74, 68] },
        { t: 'water', p: E(600, 1530, 90, 50) }, { t: 'hill', c: [400, 1500, 56], k: -110 }],
      spinners: [{ x: 360, y: 790, L: 85, n: 2, w: -1.2, t: 9 }], posts: [[860, 1100, 20], [300, 1420, 16]],
      coins: [[580, 340], [960, 520], [600, 650], [600, 990], [760, 1250], [700, 1430]] });
  }
  { // 17: an archipelago of six islands round a cross of sky; every crossing has its own trick
    const sea = sm([[920, -60], [940, 400], [910, 760], [-60, 780], [-60, 950], [500, 960], [900, 930], [930, 1300], [900, 1760], [1090, 1760], [1110, 1300], [1080, 940], [1400, 960], [1790, 930],
      [1820, 1300], [1790, 1760], [1980, 1760], [2000, 1300], [1970, 940], [2400, 950], [2860, 930], [2860, 760], [2400, 750], [1980, 770], [1990, 400], [1980, -60], [1800, -60], [1820, 400],
      [1790, 760], [1400, 740], [1100, 770], [1110, 400], [1090, -60]]);
    H.push({ name: { tr: 'Takımada', en: 'Archipelago' }, th: 'dusk', par: 6, w: 2800, h: 1700, tee: [300, 380], cup: [2420, 1320],
      shape: sm([[90, 330], [300, 120], [700, 170], [1100, 60], [1500, 140], [1900, 70], [2350, 130], [2720, 300], [2680, 620], [2770, 950], [2700, 1350], [2450, 1640], [2000, 1580], [1600, 1650], [1150, 1590], [700, 1660], [300, 1600], [60, 1380], [120, 1050], [40, 700]]),
      zones: [V(sea), BR(bar(870, 250, 1140, 250, 84)), BR(bar(1760, 520, 2030, 520, 84)), BR(bar(2450, 700, 2450, 1000, 84)), BR(bar(300, 720, 300, 1010, 84)), BR(bar(860, 1350, 1150, 1350, 84)),
        BR(bar(1750, 1470, 2040, 1470, 72)), { t: 'ramp', p: R(1655, 1150, 44, 90), d: [1, 0] }, { t: 'ramp', p: R(1400, 640, 110, 40), d: [0, 1] },
        { t: 'water', p: E(500, 1300, 110, 60) }, { t: 'sand', p: E(2350, 380, 90, 50) }, { t: 'hill', c: [2420, 1320, 56], k: -110 }],
      spinners: [{ x: 1450, y: 380, L: 110, n: 4, w: 0.9, t: 9 }], sliders: [{ x: 960, y: 1210, w: 80, h: 50, dx: 0, dy: 230, T: 3.2 }],
      gates: [[1895, 472, 1895, 568, 2.4, 0.5, 0]], bumpers: [[1300, 1150, 16], [1500, 1400, 16]],
      blocks: [bar(2300, 1200, 2540, 1200, 16), bar(2540, 1200, 2540, 1420, 16)], posts: [[600, 300, 20], [600, 560, 20], [2200, 300, 18], [700, 1500, 18]],
      coins: [[1000, 250], [1450, 580], [2486, 1546], [2209, 1392], [1000, 1350], [1900, 1470]] });
  }
  { // 18: the grand tour: five islands in a W, each crossing its own trial: windmill, clouds, beams, and a wind launch to the last
    const L = [I(230, 420, 190, 230, 0.05, 3, 1), I(730, 980, 230, 220, 0.04, 4, 0), I(1250, 420, 230, 230, 0.05, 3, 2), I(1770, 980, 230, 210, 0.04, 5, 1), I(2280, 420, 210, 240, 0.05, 3, 3)], N = [64, 150, 64, 150];
    const u = Math.atan2(420 - 980, 2280 - 1770) / D, on = d => [rd(1770 + Math.cos(u * D) * d), rd(980 + Math.sin(u * D) * d)];
    H.push({ name: { tr: 'Bulutların Efendisi', en: 'Lord of the Clouds' }, th: 'dusk', par: 6, w: 2540, h: 1260, tee: [205, 395], cup: [2330, 330], shape: chain(L, N),
      zones: [...skyOf(L, N), span(L, N, 0), span(L, N, 1), span(L, N, 2), BR(bar(...rim(L[3], u + 24, 26), ...rim(L[4], u + 180 - 24, 26), 64)),
        { t: 'boost', p: rot(RR(on(100)[0] - 60, on(100)[1] - 30, 120, 60, 14), ...on(100), u), d: [rd(Math.cos(u * D)), rd(Math.sin(u * D))] }, rmp(...on(178), u),
        { t: 'sand', p: E(1250, 300, 80, 40) }, { t: 'water', p: E(650, 1090, 70, 45) }, { t: 'hill', c: [2330, 330, 56], k: -110 }],
      spinners: [mill(L, N, 0, 1, 1, 125, 2, 1.1)], sliders: [{ x: 880, y: 614, w: 80, h: 50, dx: 140, dy: 130, T: 3 }],
      gates: [gk(L, N, 2, 0.5, 80, 2.4, 0.45, 0)],
      bumpers: [[2240, 280, 15], [2420, 300, 15], [2330, 450, 15]], posts: [[300, 600, 18], [1160, 560, 18], [1800, 1120, 18]],
      coins: [[467, 704], [990, 704], [1510, 704], [on(330)[0], on(330)[1]], [1340, 520], [2380, 600]] });
  }
  return H;
} });
