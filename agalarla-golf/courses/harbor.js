// Agalarla Golf · Boğaz (harbour) pack: big courses of quays, piers and little park islands in a busy strait. Holes go from easy to hard.
// Field notes: see "course packs" in ../index.html. water is the sea (channels, basins, harbour mouths), bridge a plank gangway,
// sliders ferries and boats, bumpers life rings, posts mooring bollards, spinners harbour cranes, blocks crates and sheds,
// gates lighthouse beams, boost a fast current or a cargo belt, slope a tilted deck or a current, portals cargo chutes.
// Local helpers: arc(cx, cy, r, a0, a1, n) is the points of an arc (degrees, 0 = right, 90 = down), E(cx, cy, rx, ry, n, deg) an ellipse,
// ring(outer, inner) / ring2(outer, a, b) a water zone with one / two islands in it (the seams run outer[0] → a[0] → b[0]; hide them under bridges).
(window.AG_PACKS = window.AG_PACKS || []).push({ k: 'harbor', th: 'harbor', holes: ({ R, RR, C, NG, bar, rot, move }) => {
  const rd = v => Math.round(v * 10) / 10;
  const arc = (cx, cy, r, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [rd(cx + Math.cos(a) * r), rd(cy + Math.sin(a) * r)]; });
  const E = (cx, cy, rx, ry, n = 24, deg = 0) => rot(Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n; return [rd(cx + Math.cos(a) * rx), rd(cy + Math.sin(a) * ry)]; }), cx, cy, deg);
  // islands wind the other way round from the outline, so the drawn fill leaves them out too
  const area = p => p.reduce((s, [x, y], k) => { const [u, v] = p[(k + 1) % p.length]; return s + x * v - u * y; }, 0);
  const inv = (o, i) => Math.sign(area(o)) === Math.sign(area(i)) ? [i[0], ...i.slice(1).reverse()] : i;
  const ring = (o, i) => { const p = inv(o, i); return [...o, o[0], ...p, p[0]]; };
  const ring2 = (o, a, b) => { const p = inv(o, a), q = inv(o, b); return [...o, o[0], ...p, p[0], ...q, q[0], p[0]]; };
  const W = p => ({ t: 'water', p }), BR = p => ({ t: 'bridge', p }), cupBowl = (x, y, r = 56, k = -110) => ({ t: 'hill', c: [x, y, r], k });
  // lane(pts, hw, cap): a pier hw each side of the polyline pts; a point [x, y, r] rounds the outside of that bend with radius r
  // (more than hw makes a platform), and the two ends get round caps of radius cap (0 = square)
  const lane = (pts, hw, cap = hw) => {
    const L = [], Q = [], un = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const at = (p, a, r) => [rd(p[0] + Math.cos(a) * r), rd(p[1] + Math.sin(a) * r)], ang = v => Math.atan2(v[1], v[0]);
    const sweep = (p, a0, a1, r, n) => { let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return Array.from({ length: n + 1 }, (_, k) => at(p, a0 + d * k / n, r)); };
    pts.forEach((p, i) => {
      const dI = i > 0 ? un(pts[i - 1], p) : null, dO = i < pts.length - 1 ? un(p, pts[i + 1]) : null;
      if (!dI || !dO) { const d = dI || dO, nl = ang([d[1], -d[0]]);
        if (!cap) { L.push(at(p, nl, hw)); Q.push(at(p, nl + Math.PI, hw)); return; }
        const fw = ang(d) + (dI ? 0 : Math.PI);   // the arc round the end goes through the outward direction
        if (dI) { L.push(...sweep(p, nl, fw, cap, 4)); Q.push(...sweep(p, nl + Math.PI, fw, cap, 4)); }
        else { L.push(...sweep(p, fw, nl, cap, 4)); Q.push(...sweep(p, fw, nl + Math.PI, cap, 4)); }
        return; }
      const n1 = [dI[1], -dI[0]], n2 = [dO[1], -dO[0]], m = un([0, 0], [n1[0] + n2[0], n1[1] + n2[1]]), k = hw / (m[0] * n1[0] + m[1] * n1[1]);
      const r = p[2] || hw, right = dI[0] * dO[1] - dI[1] * dO[0] > 0;   // a right turn on screen: the left side is the outside
      if (right) { L.push(...sweep(p, ang(n1), ang(n2), r, 6)); Q.push([rd(p[0] - m[0] * k), rd(p[1] - m[1] * k)]); }
      else { Q.push(...sweep(p, ang(n1) + Math.PI, ang(n2) + Math.PI, r, 6)); L.push([rd(p[0] + m[0] * k), rd(p[1] + m[1] * k)]); }
    });
    return [...L, ...Q.reverse()];
  };
  return [
  // 1: a quay, a channel and a pier: a wide gangway round the side or a narrow plank straight on
  { name: { tr: 'Vapur İskelesi', en: 'Ferry Landing' }, par: 3, w: 1300, h: 720, tee: [130, 340], cup: [1150, 420],
    shape: [[40, 260], [300, 210], [560, 190], [680, 280], ...arc(1110, 420, 140, -90, 90, 8), [680, 560], [560, 690], [300, 640], [40, 590]],
    zones: [W([[560, 150], [680, 150], [680, 720], [560, 720]]), BR(R(546, 318, 148, 44)), BR(R(546, 466, 148, 80)), cupBowl(1150, 420)],
    posts: [[1000, 304, 13], [1000, 536, 13], [380, 520, 14]], coins: [[620, 340], [860, 530], [1220, 420]] },
  // 2: a park island in a bay: a long dogleg walkway by way of a rocky islet, or the narrow plank straight across
  { name: { tr: 'Martı Adası', en: 'Gull Island' }, par: 3, th: 'night', w: 1400, h: 800, tee: [150, 380], cup: [1110, 330],
    shape: [[40, 250], [160, 110], [460, 70], [880, 50], [1220, 90], [1360, 230], [1370, 560], [1250, 720], [880, 760], [460, 740], [160, 700], [40, 560]],
    zones: [W(ring2([[440, 610], [400, 480], [445, 380], [400, 200], [430, 30], [1390, 30], [1390, 780], [430, 780]], NG(640, 610, 60, 9, 180), E(1020, 380, 230, 170, 16, 150))),
      BR(bar(425, 612, 600, 612, 84)), BR(bar(660, 575, 835, 492, 84)), BR(bar(430, 380, 830, 380, 46)),
      { t: 'sand', p: E(1175, 290, 70, 40, 12, 60) }, cupBowl(1110, 330, 54)],
    bumpers: [[1111, 478, 14], [1010, 242, 14]], coins: [[630, 380], [851, 362], [498, 380], [797, 384]] },
  // 3: a long pier cut by two channels; in each a ferry shuttles between the two gangways
  { name: { tr: 'Karşıya Geçiş', en: 'Ferry Crossing' }, par: 4, w: 1800, h: 900, tee: [150, 470], cup: [1600, 440],
    shape: [[40, 300], [200, 200], [520, 190], [700, 230], [1100, 210], [1300, 160], [1600, 170], [1740, 300], [1750, 560], [1620, 700], [1300, 720], [1100, 680], [700, 700], [520, 740], [200, 750], [40, 640]],
    zones: [W(R(520, 150, 120, 620)), W(R(1100, 140, 120, 600)), BR(R(506, 285, 148, 70)), BR(R(506, 565, 148, 70)), BR(R(1086, 260, 148, 70)), BR(R(1086, 540, 148, 70)),
      { t: 'sand', p: E(1380, 600, 90, 45, 14, -8) }, cupBowl(1600, 440)],
    blocks: [RR(830, 395, 100, 130, 10, 2)],
    sliders: [{ x: 540, y: 255, w: 80, h: 125, dx: 0, dy: 280, T: 5 }, { x: 1120, y: 510, w: 80, h: 125, dx: 0, dy: -280, T: 4.3 }],
    posts: [[300, 330, 14], [300, 610, 14], [1450, 330, 15]], coins: [[580, 320], [880, 300], [1160, 575], [1680, 300]] },
  // 4: a U of quays round a fish-market basin: a cargo belt carries you round the bottom; the short cut is two planks
  // by way of a mooring islet, with a fishing boat crossing the second
  { name: { tr: 'Balık Hali', en: 'Fish Market' }, par: 4, th: 'night', w: 1600, h: 1100, tee: [228, 135], cup: [1420, 400],
    shape: [[60, 190], [170, 70], [540, 60], [1060, 60], [1420, 80], [1540, 200], [1520, 620], [1545, 900], [1400, 1040], [900, 1010], [400, 1040], [170, 1000], [60, 860], [80, 520]],
    zones: [W(ring([[475, 255], [500, 40], [1100, 40], [1130, 300], [1080, 560], [920, 720], [680, 720], [520, 560], [470, 300]], NG(800, 420, 70, 10, 207))),
      BR(bar(450, 250, 760, 410, 48)), BR(bar(840, 390, 1150, 230, 48)),
      { t: 'boost', p: [[480, 800], [1080, 800], [1120, 865], [1080, 930], [480, 930]], d: [1, 0] }, cupBowl(1420, 400)],
    blocks: [R(300, 520, 90, 60), R(1300, 600, 225, 50)],
    sliders: [{ x: 960, y: 110, w: 70, h: 110, dx: 0, dy: 330, T: 6 }],
    posts: [[150, 760, 14], [1250, 330, 14]], coins: [[600, 330], [800, 420], [780, 865], [1460, 760]] },
  // 5: a ramp at the quay edge jumps the channel; the safe way is the gangway at the far end
  { name: { tr: 'Kayık Atlayışı', en: 'Boat Hop' }, par: 3, w: 1300, h: 800, tee: [150, 400], cup: [1080, 180],
    shape: [[40, 250], [200, 160], [405, 150], [600, 110], [900, 70], [1180, 80], [1260, 180], [1250, 420], [1200, 640], [1000, 700], [600, 690], [405, 700], [200, 680], [40, 560]],
    zones: [W([[405, 90], [600, 70], [600, 740], [405, 740]]), { t: 'ramp', p: R(360, 300, 45, 200), d: [1, 0] }, BR(R(392, 570, 222, 74)), cupBowl(1080, 180)],
    blocks: [R(1000, 300, 70, 50)],
    posts: [[980, 230, 14], [1150, 300, 14], [800, 560, 14]], coins: [[500, 400], [500, 607], [1180, 600], [1180, 140]] },
  // 6: a winding spit out to the lighthouse, whose beam sweeps round the point; a long plank over the basin cuts the bends
  { name: { tr: 'Fener Burnu', en: 'Lighthouse Point' }, par: 4, th: 'night', w: 1100, h: 1700, tee: [330, 1540], cup: [823, 292],
    shape: [[90, 1650], [70, 1450], [220, 1400], [220, 995], [610, 705], ...arc(720, 330, 190, 125.4, 414.6, 12), [830, 815], [1010, 880], [1040, 1340], [1020, 1620], [900, 1660]],
    zones: [W([[470, 1330], [470, 1120], [830, 850], [1050, 880], [1060, 1330]]), BR(bar(930, 1350, 780, 840, 50)),
      { t: 'sand', p: E(190, 1580, 90, 40, 14, -10) }, cupBowl(823, 292, 50)],
    blocks: [NG(720, 330, 36, 10)],
    gates: [45, 135, 225, 315].map((a, i) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return [rd(720 + c * 40), rd(330 + s * 40), rd(720 + c * 192), rd(330 + s * 192), 4, 0.25, i * 0.25]; }),
    posts: [[330, 1180, 14], [520, 880, 14]], coins: [[855, 1100], [720, 160], [270, 1030], [900, 1560]] },
  // 7: a breakwater curves round the harbour basin; the short cut jumps the harbour mouth from the end of the quay
  { name: { tr: 'Mendirek', en: 'Breakwater' }, par: 4, w: 2000, h: 1060, tee: [330, 900], cup: [1760, 760],
    shape: [[80, 990], [60, 760], [200, 690], ...arc(1000, 640, 580, 180, 360, 14), [1800, 690], [1940, 780], [1920, 990]],
    zones: [W([...arc(1000, 640, 330, 180, 360, 12), [1100, 640], [1100, 1010], [870, 1010], [870, 640]]), { t: 'ramp', p: R(825, 850, 45, 120), d: [1, 0] },
      { t: 'sand', p: E(1500, 700, 90, 40, 14) }, { t: 'sand', p: E(1000, 150, 110, 40, 14) }, cupBowl(1760, 760)],
    blocks: [R(1620, 820, 60, 110)],
    posts: [[560, 380, 15], [1440, 380, 15], [1000, 230, 16], [700, 820, 14]], coins: [[1000, 100], [545, 520], [1460, 520], [1300, 900], [1190, 346]] },
  // 8: a marina of three jetties: down, along the boardwalk and up again, or straight over the planks when the boats let you
  { name: { tr: 'Yat Limanı', en: 'Marina' }, par: 4, th: 'night', w: 1940, h: 1300, tee: [190, 300], cup: [1670, 170],
    shape: [[80, 160], [190, 70], [300, 160], [820, 180], [930, 80], [1040, 180], [1560, 160], [1670, 70], [1780, 160], [1860, 1100], [1780, 1220], [160, 1220], [80, 1100]],
    zones: [W([[300, 140], [820, 140], [820, 980], [300, 980]]), W([[1040, 140], [1560, 140], [1560, 980], [1040, 980]]), BR(bar(290, 300, 830, 300, 50)), BR(bar(1030, 300, 1570, 300, 50)),
      { t: 'boost', p: R(400, 1040, 400, 120), d: [1, 0] }, { t: 'boost', p: R(1140, 1040, 400, 120), d: [1, 0] }, cupBowl(1670, 170, 50)],
    sliders: [{ x: 520, y: 170, w: 90, h: 170, dx: 0, dy: 600, T: 8 }, { x: 1260, y: 770, w: 90, h: 170, dx: 0, dy: -600, T: 7 }],
    posts: [[190, 700, 14], [930, 600, 14], [1670, 700, 14]], coins: [[560, 300], [930, 300], [1300, 300], [930, 1100], [1670, 1100]] },
  // 9: a container yard: the middle aisle is shut by a stack, so slip through a gap under a swinging crane; the open quay
  // edge has a cargo belt but no wall
  { name: { tr: 'Vinç Sahası', en: 'Crane Yard' }, par: 4, w: 1800, h: 1000, tee: [150, 420], cup: [1600, 420],
    shape: [[60, 170], [200, 70], [700, 90], [1100, 60], [1560, 90], [1740, 200], [1760, 660], [1700, 930], [1150, 960], [600, 950], [200, 960], [60, 860]],
    zones: [W([[40, 840], [400, 815], [800, 845], [1200, 810], [1780, 835], [1780, 990], [40, 990]]), { t: 'boost', p: R(900, 660, 420, 100), d: [1, 0] },
      { t: 'sand', p: E(1580, 180, 90, 45, 14, 10) }, cupBowl(1600, 420)],
    blocks: [R(300, 250, 340, 60), R(800, 250, 600, 60), R(200, 540, 500, 60), R(860, 540, 540, 60), R(1000, 300, 60, 250)],
    spinners: [{ x: 720, y: 280, L: 96, n: 2, w: 1.1, t: 9 }, { x: 780, y: 570, L: 96, n: 2, w: -1.0, t: 9 }, { x: 1500, y: 700, L: 90, n: 3, w: 0.8, t: 9 }],
    posts: [[1250, 150, 14], [420, 720, 14], [1230, 420, 14]], coins: [[720, 160], [1100, 710], [1300, 420], [400, 420]] },
  // 10: the tower islet off the far shore: the long gangway goes round, or jump to the sandbank and jump again
  { name: { tr: 'Kız Kulesi', en: "Maiden's Tower" }, par: 5, th: 'night', w: 2200, h: 1300, tee: [250, 760], cup: [1545, 590],
    shape: [[60, 200], [200, 80], [560, 60], [640, 120], [700, 210], [1000, 230], [1400, 210], [1680, 200], [1760, 110], [1900, 60], [2120, 180], [2140, 700], [2100, 1150], [1900, 1240],
      [1780, 1210], [1720, 1150], [1400, 1140], [1000, 1160], [660, 1150], [600, 1200], [500, 1240], [150, 1200], [60, 1000], [80, 600]],
    zones: [W(ring2([[1734, 545], [1760, 400], [1700, 30], [640, 30], [600, 500], [660, 900], [600, 1270], [1740, 1270], [1700, 800], [1720, 620]], E(1500, 520, 140, 120, 16), E(1040, 500, 230, 110, 18))),
      BR(bar(1810, 545, 1625, 525, 70)), BR(bar(600, 1057, 1780, 960, 100)),
      { t: 'boost', p: bar(410, 1072, 590, 1058, 70), d: [1220, -100] },
      { t: 'sand', p: E(960, 500, 140, 95, 16) }, { t: 'sand', p: E(1440, 515, 80, 78, 14) }, { t: 'ramp', p: R(560, 445, 45, 110), d: [1, 0] }, { t: 'ramp', p: R(1200, 475, 40, 50), d: [1, 0] },
      cupBowl(1545, 590, 46)],
    blocks: [NG(1580, 455, 30, 8)],
    posts: [[330, 560, 15], [1900, 300, 15], [1900, 900, 15]], coins: [[1150, 500], [1635, 952], [1950, 620], [400, 300]] },
  // 11: a container terminal: aisles between the stacks, cranes over the gaps, and on the quay edge a cargo belt into a chute
  // that drops you on the top aisle
  { name: { tr: 'Konteyner Limanı', en: 'Container Port' }, par: 5, w: 2200, h: 1300, tee: [150, 450], cup: [2010, 180],
    shape: [[80, 200], [200, 80], [1000, 70], [1800, 90], [2100, 170], [2130, 700], [2100, 1150], [1900, 1230], [1100, 1210], [300, 1230], [90, 1150], [60, 700]],
    zones: [W([[40, 1085], [500, 1065], [1000, 1095], [1500, 1065], [2150, 1090], [2150, 1260], [40, 1260]]), { t: 'boost', p: R(800, 950, 640, 90), d: [1, 0] },
      { t: 'sand', p: E(560, 160, 110, 45, 14) }, cupBowl(2010, 180, 50)],
    blocks: [R(300, 260, 420, 90), R(840, 260, 520, 90), R(1480, 260, 420, 90), R(180, 560, 520, 90), R(820, 560, 560, 90), R(1500, 560, 460, 90),
      R(300, 820, 600, 90), R(1020, 820, 520, 90), R(1660, 820, 300, 90), R(1200, 350, 60, 210), R(1600, 80, 60, 180), R(1960, 910, 40, 160), R(1250, 640, 60, 190)],
    spinners: [{ x: 780, y: 305, L: 82, n: 2, w: 1.2, t: 9 }, { x: 1440, y: 605, L: 82, n: 2, w: -1.1, t: 9 }, { x: 960, y: 865, L: 82, n: 2, w: 1.0, t: 9 }],
    portals: [[1900, 1000, 1700, 170]],
    posts: [[1030, 450, 14], [1700, 735, 14], [400, 1000, 14]], coins: [[669, 377], [348, 531], [1300, 1000], [405, 545], [150, 760]] },
  // 12: a car ferry docked across the channel: in over the stern, slide over its wet deck between the parked cars and the
  // forklift, out over the bow ramp and round the ticket office into the car pen
  { name: { tr: 'Araba Vapuru', en: 'Car Ferry' }, par: 5, th: 'night', w: 2100, h: 1200, tee: [250, 600], cup: [1930, 250],
    shape: [[60, 300], [180, 140], [460, 110], [540, 180], [600, 270], [1000, 290], [1500, 270], [1560, 180], [1640, 100], [1900, 90], [2040, 220], [2060, 800], [1940, 1080], [1640, 1100],
      [1560, 1010], [1500, 930], [1000, 910], [600, 930], [540, 1010], [460, 1090], [180, 1060], [60, 900]],
    zones: [W(ring([[540, 600], [540, 60], [1560, 60], [1560, 1140], [540, 1140]], [[660, 600], [660, 420], [1180, 400], [1340, 450], [1450, 600], [1340, 750], [1180, 800], [660, 780]])),
      { t: 'ice', p: [[672, 432], [1180, 412], [1330, 460], [1432, 600], [1330, 740], [1180, 788], [672, 768]] }, { t: 'slope', p: R(1000, 600, 300, 180), f: [0, 70] },
      BR(R(510, 560, 170, 80)), BR(R(1420, 565, 160, 70)), { t: 'sand', p: E(1720, 900, 110, 50, 14) }, cupBowl(1930, 250, 50)],
    blocks: [bar(660, 424, 1180, 404, 12), bar(1180, 404, 1340, 454, 12), bar(1340, 454, 1430, 576, 12), bar(660, 776, 1180, 796, 12), bar(1180, 796, 1340, 746, 12), bar(1340, 746, 1430, 624, 12),
      R(800, 450, 110, 50), R(800, 700, 110, 50), R(1080, 575, 110, 50), R(1680, 380, 366, 40), R(1760, 95, 40, 195)],
    sliders: [{ x: 950, y: 440, w: 60, h: 90, dx: 0, dy: 230, T: 4 }],
    posts: [[1700, 600, 15], [400, 400, 14], [400, 800, 14]], coins: [[1180, 470], [1180, 730], [1500, 600], [1950, 450]] },
  // 13: a drawbridge over the shipping channel: its barriers drop while the freighter passes; up north a ramp jumps the channel,
  // freighter or not
  { name: { tr: 'Açılır Köprü', en: 'Drawbridge' }, par: 5, w: 2400, h: 1100, tee: [200, 880], cup: [2150, 230],
    shape: [[60, 300], [160, 120], [600, 80], [900, 90], [960, 150], [990, 210], [1310, 210], [1340, 150], [1400, 80], [1800, 60], [2250, 120], [2340, 350], [2330, 800], [2240, 1000], [1800, 1050],
      [1400, 1040], [1340, 970], [1310, 900], [990, 900], [960, 970], [900, 1040], [500, 1040], [140, 980], [50, 700]],
    zones: [W([[1000, 40], [1300, 40], [1290, 300], [1310, 700], [1300, 1080], [1000, 1080], [990, 700], [1010, 300]]), BR(R(985, 500, 330, 90)),
      { t: 'ramp', p: R(950, 280, 45, 110), d: [1, 0] }, { t: 'sand', p: E(2050, 880, 150, 70, 16, -10) }, { t: 'sand', p: E(450, 180, 120, 50, 14) }, cupBowl(2150, 230)],
    blocks: [R(520, 420, 110, 300), R(1560, 250, 60, 440), R(1800, 700, 200, 50)],
    sliders: [{ x: 1080, y: 240, w: 140, h: 160, dx: 0, dy: 450, T: 8 }],
    gates: [[998, 500, 998, 590, 4, 0.45, 0.725], [1302, 500, 1302, 590, 4, 0.45, 0.725]],
    spinners: [{ x: 1960, y: 470, L: 100, n: 3, w: 0.9, t: 9 }],
    posts: [[800, 700, 15], [1420, 860, 15], [2230, 600, 14]], coins: [[1150, 545], [1150, 335], [1400, 335], [1047, 563], [300, 560]] },
  // 14: the current loops round a long cape: it carries you out along the north side and home along the south; the short
  // cut is a plank over the inlet, with a ferry working up and down it
  { name: { tr: 'Akıntı Burnu', en: 'Current Point' }, par: 5, th: 'night', w: 2400, h: 1300, tee: [250, 300], cup: [300, 990],
    shape: [[60, 160], [200, 70], [900, 90], [1500, 60], [1950, 80], ...E(1950, 640, 380, 560, 16, 0).filter(([x]) => x > 1960).sort((a, b) => a[1] - b[1]), [1950, 1200], [1500, 1220], [900, 1190], [200, 1230], [60, 1120]],
    zones: [W([[40, 500], [1880, 500], [1940, 640], [1880, 780], [40, 780]]), W([...arc(1950, 640, 420, -48, 48, 6), ...arc(1950, 640, 300, 48, -48, 6)]),
      BR(bar(1170, 480, 1170, 800, 50)), { t: 'boost', p: R(520, 230, 500, 140), d: [1, 0] }, { t: 'boost', p: R(900, 880, 800, 140), d: [-1, 0] },
      { t: 'slope', p: [[1980, 360], [2180, 360], [2240, 640], [2180, 920], [1980, 920]], f: [70, 0] }, { t: 'sand', p: E(1500, 180, 120, 50, 14) }, cupBowl(300, 990)],
    sliders: [{ x: 600, y: 590, w: 200, h: 100, dx: 1000, dy: 0, T: 9 }],
    posts: [[1300, 420, 15], [1300, 860, 15], [600, 1100, 14]], coins: [[1170, 640], [2000, 640], [1500, 300], [700, 960], [1800, 1100]] },
  // 15: the shipyard: cargo belts out of the workshop, gantry cranes over the walkway along the dry dock, then round the slipway
  // basin to the fitting-out quay, or jump it off the launching ramp; a chute at the end of the top belt skips the gantries
  { name: { tr: 'Tersane', en: 'Shipyard' }, par: 5, w: 2600, h: 1500, tee: [180, 1320], cup: [2300, 1200],
    shape: [[60, 200], [200, 80], [900, 100], [1700, 70], [2400, 100], [2540, 250], [2550, 1250], [2420, 1420], [1700, 1440], [900, 1420], [200, 1440], [60, 1300]],
    zones: [W([[900, 420], [1700, 420], [1700, 640], [2390, 640], [2430, 740], [2390, 840], [1700, 840], [1700, 1480], [900, 1480]]),
      { t: 'boost', p: R(200, 520, 120, 600), d: [0, -1] }, { t: 'boost', p: R(420, 140, 360, 110), d: [1, 0] },
      { t: 'ramp', p: R(2020, 595, 130, 45), d: [0, 1] }, { t: 'sand', p: E(2000, 1000, 120, 60, 14) }, cupBowl(2300, 1200)],
    blocks: [[[1000, 850], [1450, 850], [1560, 940], [1450, 1030], [1000, 1030]], R(420, 420, 400, 70), R(520, 760, 80, 520), R(2200, 960, 60, 160)],
    sliders: [{ x: 1100, y: 112, w: 60, h: 160, dx: 0, dy: 140, T: 3.6 }, { x: 1440, y: 252, w: 60, h: 160, dx: 0, dy: -140, T: 3.1 }],
    spinners: [{ x: 2470, y: 740, L: 82, n: 2, w: 1.0, t: 9 }, { x: 1900, y: 300, L: 110, n: 3, w: -0.8, t: 9 }],
    portals: [[860, 195, 1790, 195]],
    posts: [[400, 1300, 15], [750, 640, 15], [2380, 420, 15]], coins: [[2363, 1327], [1270, 260], [2085, 700], [2470, 1000], [2410, 1404]] },
  // 16: the inlet and its two side creeks cut the course in four: the long way is the gangway under the floating crane and the
  // far footbridge, the short way a plank over the near creek and a jump over the narrow head of the inlet
  { name: { tr: 'Haliç', en: 'Golden Horn' }, par: 6, th: 'night', w: 2700, h: 1500, tee: [650, 1150], cup: [1720, 300],
    shape: [[60, 160], [180, 60], [1000, 80], [1180, 110], [1250, 170], [1450, 170], [1520, 110], [1700, 60], [2500, 80], [2640, 200], [2650, 560], [2560, 640], [2510, 650], [2510, 850], [2560, 860],
      [2650, 940], [2620, 1350], [2500, 1440], [1700, 1450], [1600, 1400], [1550, 1330], [1150, 1330], [1100, 1400], [1000, 1430], [180, 1450], [60, 1340], [50, 940], [140, 860], [190, 850],
      [190, 650], [140, 640], [50, 560]],
    zones: [W([[1250, 40], [1450, 40], [1450, 400], [1550, 500], [1550, 650], [2680, 650], [2680, 850], [1550, 850], [1550, 1470], [1150, 1470], [1150, 850], [30, 850], [30, 650], [1150, 650], [1150, 500], [1250, 400]]),
      BR(R(1140, 1150, 420, 90)), BR(R(2380, 640, 100, 220)), BR(R(270, 640, 50, 220)), { t: 'boost', p: R(1070, 175, 130, 80), d: [1, 0] }, { t: 'ramp', p: R(1205, 160, 45, 110), d: [1, 0] },
      { t: 'sand', p: E(2200, 1250, 140, 60, 14) }, cupBowl(1720, 300, 50)],
    blocks: [R(700, 300, 80, 250), R(400, 950, 200, 60), R(1800, 420, 300, 50)],
    spinners: [{ x: 2000, y: 1050, L: 110, n: 3, w: 0.9, t: 9 }, { x: 1350, y: 1290, L: 160, n: 2, w: 0.7, t: 10 }],
    posts: [[1000, 300, 15], [2400, 300, 15], [900, 1300, 14]], coins: [[295, 750], [1350, 215], [2430, 750], [1350, 1195], [2000, 200]] },
  // 17: a zig-zag of long piers on the night shift: lighthouse beams sweep across the first, cranes work the corner platform and
  // the second, and the third has a gap with only a plank over it
  { name: { tr: 'Gece Vardiyası', en: 'Night Shift' }, par: 6, th: 'night', w: 2800, h: 1600, tee: [250, 1350], cup: [2450, 330],
    shape: lane([[250, 1350], [900, 330, 190], [1650, 1270, 190], [2450, 330]], 120, 150),
    zones: [W([[1789, 798], [1887, 683], [2191, 943], [2094, 1057]]), BR(bar(1929, 942, 2052, 798, 70)),
      { t: 'sand', p: E(1650, 1372, 110, 45, 14) }, cupBowl(2450, 330, 54)],
    gates: [380, 640, 900].map((s, i) => { const cx = 250 + 0.5374 * s, cy = 1350 - 0.8433 * s; return [rd(cx - 101.2), rd(cy - 64.5), rd(cx + 101.2), rd(cy + 64.5), 3, 0.45, i / 3]; }),
    spinners: [{ x: 900, y: 330, L: 105, n: 2, w: 0.9, t: 9 }, { x: 1162, y: 658, L: 100, n: 2, w: -1.1, t: 9 }, { x: 1412, y: 971, L: 100, n: 2, w: 1.0, t: 9 }],
    posts: [[2240, 560, 14], [520, 1000, 13]], coins: [[490, 980], [1385, 838], [1290, 810], [1990, 870], [1640, 1102]] },
  // 18: the two shores: the long bridge, or over the islands, jumping on and off them, with a ferry working between
  { name: { tr: 'İki Yaka', en: 'Two Shores' }, par: 6, w: 2800, h: 1700, tee: [300, 850], cup: [2500, 320],
    shape: [[80, 250], [250, 90], [700, 70], [780, 140], [820, 210], [1100, 230], [1400, 210], [1700, 235], [1990, 215], [2040, 140], [2100, 70], [2550, 90], [2730, 250], [2740, 900],
      [2700, 1450], [2550, 1630], [2100, 1640], [2050, 1560], [2010, 1470], [1700, 1450], [1400, 1480], [1100, 1450], [800, 1470], [760, 1560], [700, 1640], [250, 1620], [70, 1450], [50, 800]],
    zones: [W(ring2([[760, 480], [700, 250], [760, 40], [2060, 40], [2000, 400], [2060, 800], [2020, 1200], [2080, 1680], [740, 1680], [780, 1200], [720, 800]],
        E(1060, 480, 150, 120, 16, 180), E(1620, 640, 170, 140, 16, 193.6))),
      BR(bar(1170, 537, 1470, 603, 56)), BR(bar(690, 1250, 2110, 1100, 120)),
      { t: 'ramp', p: R(715, 430, 45, 100), d: [1, 0] }, { t: 'boost', p: R(1610, 620, 110, 60), d: [1, 0] }, { t: 'ramp', p: R(1722, 620, 36, 60), d: [1, 0] },
      { t: 'sand', p: E(2350, 560, 110, 50, 14) }, { t: 'sand', p: E(1000, 470, 70, 60, 12) }, cupBowl(2500, 320)],
    blocks: [R(400, 1150, 160, 60), R(2250, 150, 50, 260)],
    sliders: [{ x: 1280, y: 250, w: 80, h: 150, dx: 0, dy: 500, T: 7 }],
    spinners: [{ x: 2400, y: 900, L: 110, n: 3, w: 0.8, t: 9 }],
    posts: [[450, 500, 15], [2600, 600, 15], [560, 1000, 14]], coins: [[1973, 1072], [1320, 570], [1680, 650], [1400, 1170], [2309, 774]] },
  ];
} });
