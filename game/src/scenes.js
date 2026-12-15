// 五幅程序化绘制的场景：同一画法画左右两图，side=1 时只改动差异点列出的细节。
// 所有美术均为代码绘制的原创图形，不加载任何外部素材。

// 生成确定性伪随机数，保证左右两图的装饰细节完全一致
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
// 画一个实心圆
function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
// 画一个实心椭圆
function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
}
// 画一个圆角矩形
function rrect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
// 画一个多边形
function poly(ctx, pts, color) {
  ctx.fillStyle = color; ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); ctx.fill();
}
// 画一条带圆头的线段
function line(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
// 纵向渐变填充整个画布作为背景
function backdrop(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  ctx.fillStyle = g; ctx.fillRect(0, 0, 560, 420);
}
// 画一朵由几个圆组成的云
function cloud(ctx, x, y, scale, color) {
  ellipse(ctx, x, y, 42 * scale, 17 * scale, color);
  ellipse(ctx, x - 28 * scale, y + 5 * scale, 28 * scale, 13 * scale, color);
  ellipse(ctx, x + 30 * scale, y + 5 * scale, 30 * scale, 14 * scale, color);
  ellipse(ctx, x + 2 * scale, y - 12 * scale, 27 * scale, 16 * scale, color);
}
// 画一只简笔海鸥
function gull(ctx, x, y, scale, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 3 * scale; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(x - 11 * scale, y, 11 * scale, Math.PI * 1.15, Math.PI * 1.95); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 11 * scale, y, 11 * scale, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
}
// 画一颗四角星光
function sparkle(ctx, x, y, r, color) {
  poly(ctx, [[x, y - r], [x + r * .28, y - r * .28], [x + r, y], [x + r * .28, y + r * .28],
             [x, y + r], [x - r * .28, y + r * .28], [x - r, y], [x - r * .28, y - r * .28]], color);
}
// 撒一片确定性的小星星或雪点
function scatterDots(ctx, seed, count, yMax, color, rMax = 2.2) {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) circle(ctx, rnd() * 560, rnd() * yMax, .8 + rnd() * rMax, color);
}
// 画一棵松树（雪地与山景共用）
function pine(ctx, x, y, h, color, snow) {
  rrect(ctx, x - 4, y - h * .18, 8, h * .2, 3, "#5b3a22");
  for (let i = 0; i < 3; i++) {
    const w = h * (.42 - i * .09), top = y - h * (.32 + i * .24);
    poly(ctx, [[x - w / 2, top + h * .3], [x + w / 2, top + h * .3], [x, top]], color);
    if (snow) poly(ctx, [[x - w * .22, top + h * .17], [x + w * .22, top + h * .17], [x, top]], "rgba(255,255,255,.85)");
  }
}
// 画一盏挂着的圆灯笼
function lantern(ctx, x, y, r, color, glow) {
  if (glow) { const g = ctx.createRadialGradient(x, y, 2, x, y, r * 2.6);
    g.addColorStop(0, "rgba(255,210,120,.55)"); g.addColorStop(1, "rgba(255,210,120,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, Math.PI * 2); ctx.fill(); }
  ellipse(ctx, x, y, r * .82, r, color);
  ctx.strokeStyle = "rgba(120,50,10,.45)"; ctx.lineWidth = 1.4;
  [-0.45, 0, 0.45].forEach((k) => { ctx.beginPath(); ctx.ellipse(x, y, r * .82 * Math.cos(k), r, 0, 0, Math.PI * 2); ctx.stroke(); });
  rrect(ctx, x - r * .34, y - r - 4, r * .68, 6, 2, "#7a4a1f");
  rrect(ctx, x - r * .34, y + r - 2, r * .68, 6, 2, "#7a4a1f");
  line(ctx, x, y + r + 4, x, y + r + 13, 2.4, "#d94f3d");
}

// ---------- 第一关：港口清晨 ----------
function paintHarbor(ctx, side) {
  const alt = side === 1;
  backdrop(ctx, [[0, "#8fd0f2"], [.45, "#fde3ae"], [.62, "#ffd9a0"], [1, "#2e7fa8"]]);
  circle(ctx, 108, 92, 52, "rgba(255,214,120,.35)");
  circle(ctx, 108, 92, 34, "#ffdf8e");
  cloud(ctx, 250, 62, .9, "rgba(255,255,255,.92)");
  cloud(ctx, 430, 44, .7, "rgba(255,255,255,.85)");
  cloud(ctx, 70, 150, .62, "rgba(255,246,230,.8)");
  // 远山与海面
  poly(ctx, [[0, 252], [120, 196], [235, 252]], "#7d9db8");
  poly(ctx, [[150, 252], [300, 182], [430, 252]], "#6d90b0");
  ctx.fillStyle = "#2e86b4"; ctx.fillRect(0, 252, 560, 168);
  const rnd = seeded(11);
  for (let i = 0; i < 46; i++) {
    const y = 262 + rnd() * 145, x = rnd() * 540;
    line(ctx, x, y, x + 14 + rnd() * 26, y, 2.4, "rgba(255,255,255,.38)");
  }
  ellipse(ctx, 108, 300, 46, 7, "rgba(255,220,140,.55)");
  ellipse(ctx, 108, 330, 34, 6, "rgba(255,220,140,.4)");
  // 左侧小屋
  rrect(ctx, 34, 282, 92, 74, 5, "#fff3dd");
  poly(ctx, [[24, 286], [80, 238], [136, 286]], "#c8553d");
  rrect(ctx, 70, 316, 24, 40, 4, "#7a4a2a");
  rrect(ctx, 42, 298, 20, 20, 3, alt ? "#ffd34d" : "#9fd4e8");       // 差异：窗户亮起
  rrect(ctx, 100, 298, 20, 20, 3, "#9fd4e8");
  line(ctx, 52, 298, 52, 318, 2, "#fff3dd"); line(ctx, 110, 298, 110, 318, 2, "#fff3dd");
  // 码头与木箱
  ctx.fillStyle = "#8a5a33"; ctx.fillRect(0, 356, 330, 16);
  for (let x = 14; x < 330; x += 42) ctx.fillRect(x, 356, 9, 46);
  const crate = (x, y, c) => { rrect(ctx, x, y, 34, 30, 3, c);
    line(ctx, x, y, x + 34, y + 30, 3, "rgba(90,50,20,.55)"); line(ctx, x + 34, y, x, y + 30, 3, "rgba(90,50,20,.55)"); };
  crate(196, 326, "#d9a45b"); crate(234, 326, "#c98f45");
  if (!alt) crate(215, 296, "#e5b96e");                               // 差异：少一只木箱
  circle(ctx, 160, 342, 13, "#e8e2d4"); circle(ctx, 160, 342, 7, "#c8553d");
  // 帆船
  line(ctx, 150, 176, 150, 292, 5, "#6b4423");
  poly(ctx, [[156, 184], [156, 282], [214, 282]], "#ffffff");
  if (!alt) poly(ctx, [[156, 232], [156, 252], [186, 252], [174, 232]], "#e05252"); // 差异：帆上红条
  poly(ctx, [[144, 196], [144, 282], [102, 282]], "#ffe9c4");
  poly(ctx, [[96, 292], [224, 292], [202, 322], [118, 322]], "#a34a2e");
  rrect(ctx, 96, 286, 128, 9, 4, "#7c3822");
  circle(ctx, 140, 306, 6, "#ffe9c4"); circle(ctx, 168, 306, 6, "#ffe9c4"); circle(ctx, 196, 306, 6, "#ffe9c4");
  // 小渔船
  poly(ctx, [[300, 352], [372, 352], [356, 374], [314, 374]], "#2f7f8f");
  line(ctx, 336, 352, 336, 314, 4, "#6b4423");
  poly(ctx, [[340, 318], [340, 348], [364, 348]], "#fff6e0");
  // 灯塔
  poly(ctx, [[452, 356], [466, 168], [500, 168], [514, 356]], "#f7f2e6");
  poly(ctx, [[458, 300], [462, 252], [504, 252], [508, 300]], "#d94f3d");
  poly(ctx, [[464, 214], [466, 182], [500, 182], [502, 214]], "#d94f3d");
  rrect(ctx, 462, 140, 42, 30, 4, "#33415c");
  circle(ctx, 483, 155, 10, alt ? "#5a6a86" : "#ffe27a");            // 差异：灯塔熄灯
  if (!alt) poly(ctx, [[472, 148], [392, 118], [392, 168], [472, 164]], "rgba(255,226,122,.34)");
  poly(ctx, [[458, 142], [483, 116], [508, 142]], "#33415c");
  line(ctx, 483, 116, 483, 92, 3.4, "#33415c");
  poly(ctx, [[483, 92], [512, 99], [483, 107]], alt ? "#2f9e8f" : "#e05252"); // 差异：塔顶旗帜变色
  rrect(ctx, 474, 318, 18, 38, 8, "#33415c");
  ellipse(ctx, 483, 366, 62, 15, "#5d7d94");
  // 浮标与海鸥
  poly(ctx, [[382, 356], [398, 330], [414, 356]], alt ? "#1fa8a0" : "#e05252"); // 差异：浮标变色
  rrect(ctx, 380, 354, 36, 9, 4, "#33415c"); circle(ctx, 398, 326, 5, "#ffd34d");
  gull(ctx, 300, 96, 1, "#3d5a73"); gull(ctx, 352, 128, .8, "#3d5a73"); gull(ctx, 205, 70, .7, "#3d5a73");
  if (alt) gull(ctx, 330, 74, 1.05, "#3d5a73");                       // 差异：多一只海鸥
}

// ---------- 第二关：夜市 ----------
function paintMarket(ctx, side) {
  const alt = side === 1;
  backdrop(ctx, [[0, "#1b1f4b"], [.55, "#33255e"], [1, "#241a42"]]);
  scatterDots(ctx, 23, 70, 190, "rgba(255,255,255,.8)");
  // 月亮与招牌
  circle(ctx, 492, 58, 27, "#ffeec2"); circle(ctx, 480, 50, 23, "#232257");
  if (alt) sparkle(ctx, 280, 66, 17, "#ffd34d");                      // 差异：招牌星光
  else { circle(ctx, 280, 66, 15, "#ffeec2"); circle(ctx, 272, 61, 12.5, "#2a2160"); }
  // 背景楼房
  const building = (x, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, 300 - h, w, h);
    for (let wy = 300 - h + 14; wy < 288; wy += 30)
      for (let wx = x + 10; wx < x + w - 12; wx += 26)
        rrect(ctx, wx, wy, 13, 17, 2, (wx + wy) % 3 ? "#ffd98a" : "#8fb8dd"); };
  building(6, 96, 205, "#2c2a5e"); building(430, 122, 225, "#2c2a5e"); building(196, 150, 168, "#352b66");
  // 灯串
  const stringLights = (x1, y1, x2, y2, sag, offIndex) => {
    ctx.strokeStyle = "rgba(255,240,200,.5)"; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2); ctx.stroke();
    for (let i = 1; i < 8; i++) {
      const t = i / 8, x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
      circle(ctx, x, y + 6, 5, i === offIndex ? "#5a5578" : ["#ffd34d", "#ff8fa3", "#7fe0c3", "#ffb84d"][i % 4]);
    }
  };
  stringLights(20, 92, 280, 76, 42, -1);
  stringLights(280, 76, 545, 96, 46, alt ? 4 : -1);                   // 差异：一颗灯泡熄灭（约 x=412,y=112）
  lantern(ctx, 92, 128, 25, alt ? "#39c2d7" : "#ff5d5d", true);       // 差异：大灯笼变色
  lantern(ctx, 470, 138, 21, "#ffb84d", true);
  lantern(ctx, 368, 96, 15, "#ff8fa3", true);
  // 地面
  ctx.fillStyle = "#3a2a55"; ctx.fillRect(0, 330, 560, 90);
  ellipse(ctx, 280, 392, 300, 34, "rgba(255,190,110,.14)");
  // 左摊位
  rrect(ctx, 38, 252, 168, 84, 6, "#7a4a2a");
  poly(ctx, [[26, 254], [218, 254], [196, 214], [48, 214]], "#d94f3d");
  for (let i = 0; i < 5; i++) poly(ctx, [[52 + i * 34, 214], [70 + i * 34, 214], [78 + i * 34, 254], [46 + i * 34, 254]],
    i % 2 ? "#fff3dd" : (alt && i === 2 ? "#39c2d7" : "#d94f3d"));     // 差异：棚布条纹变色
  rrect(ctx, 56, 282, 132, 12, 4, "#a06a3a");
  const bowl = (x, y, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI); ctx.fill();
    ellipse(ctx, x, y, 15, 4.5, "#fff6e0"); circle(ctx, x - 5, y - 3, 4, "#ffb84d"); circle(ctx, x + 5, y - 3, 4, "#7fe07a"); };
  bowl(82, 282, "#2f9e8f"); bowl(122, 282, "#e05252"); bowl(162, 282, "#4d7dd9");
  circle(ctx, 122, 316, 17, "#ffd34d"); ctx.fillStyle = "#7a4a1f";
  ctx.font = "bold 17px sans-serif"; ctx.textAlign = "center"; ctx.fillText("麺", 122, 322);
  // 中摊位：蒸笼
  rrect(ctx, 248, 262, 150, 74, 6, "#5d6e8c");
  poly(ctx, [[238, 264], [408, 264], [388, 228], [258, 228]], "#2f9e8f");
  for (let i = 0; i < 4; i++) poly(ctx, [[262 + i * 36, 228], [280 + i * 36, 228], [288 + i * 36, 264], [254 + i * 36, 264]],
    i % 2 ? "#eafff7" : "#2f9e8f");
  const steamer = (x, y) => { rrect(ctx, x - 24, y, 48, 13, 5, "#d9b078"); rrect(ctx, x - 24, y + 14, 48, 13, 5, "#c99e5f");
    ellipse(ctx, x, y - 6, 11, 5.5, "rgba(255,255,255,.6)"); };
  if (alt) { steamer(292, 292); steamer(356, 292); }
  else { steamer(282, 292); steamer(324, 292); steamer(366, 292); }  // 差异：少一摞蒸笼
  // 右侧气球与小摊
  if (!alt) { ellipse(ctx, 505, 196, 24, 30, "#ff6b9d"); poly(ctx, [[498, 224], [512, 224], [505, 234]], "#d94f7d");
    ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(505, 234); ctx.quadraticCurveTo(494, 262, 505, 292); ctx.stroke(); } // 差异：气球消失
  rrect(ctx, 438, 288, 104, 48, 6, "#7a4a2a");
  for (let i = 0; i < 4; i++) { circle(ctx, 458 + i * 24, 282, 10, ["#ff8fa3", "#ffd34d", "#7fe0c3", "#ffb84d"][i]);
    line(ctx, 458 + i * 24, 292, 458 + i * 24, 306, 2.4, "#d9b078"); }
  // 人物剪影
  const person = (x, y, c, hat) => { circle(ctx, x, y - 34, 11, "#f2c49b");
    if (hat) { ellipse(ctx, x, y - 42, 17, 5, hat); rrect(ctx, x - 10, y - 54, 20, 13, 5, hat); }
    rrect(ctx, x - 13, y - 24, 26, 40, 10, c); line(ctx, x - 6, y + 16, x - 8, y + 40, 7, "#2c2a4a");
    line(ctx, x + 6, y + 16, x + 9, y + 40, 7, "#2c2a4a"); };
  person(228, 342, "#4d7dd9", "#ffd34d"); person(420, 348, "#e05252", null);
  // 猫
  if (alt) { ellipse(ctx, 150, 382, 24, 13, "#2c2a3e"); circle(ctx, 172, 372, 11, "#2c2a3e");
    poly(ctx, [[164, 364], [166, 352], [172, 362]], "#2c2a3e"); poly(ctx, [[174, 362], [180, 352], [182, 364]], "#2c2a3e");
    ctx.strokeStyle = "#2c2a3e"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(126, 372, 14, Math.PI * .9, Math.PI * 1.7); ctx.stroke();
    circle(ctx, 176, 371, 2, "#ffd34d"); }                            // 差异：多一只黑猫
}

// ---------- 第三关：雪山小屋 ----------
function paintAlpine(ctx, side) {
  const alt = side === 1;
  backdrop(ctx, [[0, "#27406e"], [.5, "#5d84b8"], [1, "#dceefb"]]);
  scatterDots(ctx, 37, 60, 170, "rgba(255,255,255,.85)");
  circle(ctx, 492, 62, 26, "#fff6da");
  if (alt) circle(ctx, 480, 54, 22, "#2d4878");                       // 差异：月亮变弯
  // 群山
  poly(ctx, [[-20, 300], [130, 110], [280, 300]], "#7fa3c8");
  poly(ctx, [[86, 168], [130, 110], [176, 168], [150, 152], [130, 172], [108, 152]], "#ffffff");
  poly(ctx, [[180, 300], [360, 82], [540, 300]], "#6d94bc");
  poly(ctx, [[300, 152], [360, 82], [422, 152], [390, 132], [360, 158], [330, 132]], "#ffffff");
  poly(ctx, [[380, 300], [500, 168], [600, 300]], "#87aacb");
  // 雪地
  ctx.fillStyle = "#f4faff"; ctx.fillRect(0, 298, 560, 122);
  ellipse(ctx, 120, 340, 190, 30, "#e2f0fc"); ellipse(ctx, 470, 386, 190, 34, "#e8f4fd");
  pine(ctx, 52, 330, 130, "#2e6e5e", true); pine(ctx, 104, 344, 96, "#357a66", true);
  pine(ctx, 508, 338, 118, "#2e6e5e", true); pine(ctx, 452, 322, 82, "#357a66", true);
  // 装饰松树与星星
  pine(ctx, 404, 368, 150, "#2a6355", true);
  const orn = [[404, 286], [388, 312], [420, 314], [394, 340], [416, 342], [404, 322]];
  orn.forEach(([x, y], i) => circle(ctx, x, y, 5, ["#e05252", "#ffd34d", "#4db8ff"][i % 3]));
  sparkle(ctx, 404, 252, alt ? 8 : 15, "#ffd34d");                     // 差异：树顶星星变小
  // 小屋
  rrect(ctx, 168, 252, 168, 104, 6, "#8a5a33");
  for (let y = 268; y < 352; y += 17) line(ctx, 172, y, 332, y, 2.4, "rgba(80,45,18,.5)");
  poly(ctx, [[152, 258], [252, 186], [352, 258]], "#6b4423");
  poly(ctx, [[152, 258], [252, 186], [352, 258], [330, 258], [252, 202], [174, 258]], "#ffffff");
  rrect(ctx, 300, 196, 24, 44, 3, "#9a9aa8");
  const smoke = alt ? 2 : 4;
  for (let i = 0; i < smoke; i++) ellipse(ctx, 312 + i * 9, 182 - i * 17, 11 + i * 4, 8 + i * 3, "rgba(255,255,255,.78)"); // 差异：烟圈变少
  rrect(ctx, 232, 292, 40, 64, 5, "#5d3a1e"); circle(ctx, 264, 326, 3.6, "#ffd34d");
  rrect(ctx, 186, 282, 32, 32, 4, "#ffd98a"); line(ctx, 202, 282, 202, 314, 3, "#8a5a33"); line(ctx, 186, 298, 218, 298, 3, "#8a5a33");
  rrect(ctx, 288, 282, 32, 32, 4, "#ffd98a");
  if (alt) { rrect(ctx, 288, 282, 15, 32, 3, "#c8553d"); rrect(ctx, 305, 282, 15, 32, 3, "#c8553d"); } // 差异：窗帘拉上
  else { line(ctx, 304, 282, 304, 314, 3, "#8a5a33"); line(ctx, 288, 298, 320, 298, 3, "#8a5a33"); }
  lantern(ctx, 252, 272, 11, "#ffb84d", true);
  // 雪人
  circle(ctx, 128, 382, 27, "#ffffff"); circle(ctx, 128, 338, 19, "#ffffff");
  circle(ctx, 121, 334, 2.6, "#223"); circle(ctx, 135, 334, 2.6, "#223");
  poly(ctx, [[128, 340], [150, 345], [128, 348]], "#f07f2e");
  ellipse(ctx, 128, 322, 21, 5, alt ? "#2f9e8f" : "#22304a");          // 差异：雪人帽子变色
  rrect(ctx, 114, 296, 28, 27, 4, alt ? "#2f9e8f" : "#22304a");
  rrect(ctx, 114, 314, 28, 8, 3, "#e05252");
  line(ctx, 110, 352, 84, 332, 4, "#6b4423"); line(ctx, 146, 352, 172, 336, 4, "#6b4423");
  circle(ctx, 128, 368, 3.4, "#223"); circle(ctx, 128, 384, 3.4, "#223");
  // 雪橇
  const sledColor = alt ? "#2f7fd9" : "#d94f3d";                      // 差异：雪橇变色
  rrect(ctx, 196, 382, 74, 10, 5, sledColor);
  line(ctx, 204, 392, 204, 404, 4, "#6b4423"); line(ctx, 262, 392, 262, 404, 4, "#6b4423");
  ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 4; ctx.beginPath();
  ctx.moveTo(192, 406); ctx.lineTo(282, 406); ctx.quadraticCurveTo(296, 406, 294, 392); ctx.stroke();
  rrect(ctx, 214, 360, 38, 23, 4, "#ffd34d"); line(ctx, 233, 360, 233, 383, 4, "#e05252"); line(ctx, 214, 371, 252, 371, 4, "#e05252");
  // 小鹿剪影
  if (alt) { const c = "#5d4030"; ellipse(ctx, 330, 372, 27, 15, c); circle(ctx, 358, 352, 11, c);
    poly(ctx, [[362, 358], [376, 364], [360, 366]], c);
    line(ctx, 352, 344, 344, 326, 3.4, c); line(ctx, 348, 334, 338, 330, 3, c);
    line(ctx, 360, 343, 362, 324, 3.4, c); line(ctx, 361, 332, 370, 326, 3, c);
    [[312, 384], [326, 384], [342, 384], [352, 384]].forEach(([x, y]) => line(ctx, x, y, x - 2, y + 24, 5, c));
    circle(ctx, 362, 350, 2.2, "#fff"); }                              // 差异：多一只小鹿
  scatterDots(ctx, 41, 90, 420, "rgba(255,255,255,.75)", 1.8);
}

// ---------- 第四关：沙漠天文台 ----------
function paintDesert(ctx, side) {
  const alt = side === 1;
  backdrop(ctx, [[0, "#141a3e"], [.5, "#3c2a63"], [.72, "#8a4a6b"], [1, "#e8a56b"]]);
  scatterDots(ctx, 53, 110, 230, "rgba(255,255,255,.9)");
  // 带环行星
  circle(ctx, 104, 84, 30, "#e8b4d8"); circle(ctx, 94, 74, 8, "#d18fc0"); circle(ctx, 114, 96, 6, "#d18fc0");
  if (!alt) { ctx.strokeStyle = "#ffd9a0"; ctx.lineWidth = 7; ctx.beginPath();
    ctx.ellipse(104, 88, 52, 14, -.32, 0, Math.PI * 2); ctx.stroke(); } // 差异：行星环消失
  if (alt) { sparkle(ctx, 330, 66, 13, "#cfeaff");
    line(ctx, 330, 66, 272, 96, 5, "rgba(160,220,255,.75)");
    line(ctx, 330, 66, 282, 108, 3, "rgba(160,220,255,.45)"); }        // 差异：多一颗彗星
  circle(ctx, 472, 70, 19, "#ffeec2"); circle(ctx, 462, 63, 16, "#1d2150");
  // 沙丘
  ellipse(ctx, 90, 402, 300, 92, "#e8a56b"); ellipse(ctx, 500, 416, 320, 96, "#d98e52");
  ellipse(ctx, 280, 438, 360, 84, "#f0b878");
  const rnd = seeded(59);
  for (let i = 0; i < 26; i++) { const x = rnd() * 540, y = 330 + rnd() * 80;
    line(ctx, x, y, x + 18 + rnd() * 30, y - 3, 2.2, "rgba(160,90,40,.35)"); }
  // 天文台
  rrect(ctx, 318, 252, 168, 112, 8, "#e8ddc8");
  rrect(ctx, 318, 252, 168, 16, 6, "#c9b896");
  ctx.fillStyle = "#8fb8d9"; ctx.beginPath(); ctx.arc(402, 254, 76, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = "rgba(60,90,130,.5)"; ctx.lineWidth = 3;
  [-52, -26, 0, 26, 52].forEach((dx) => { ctx.beginPath(); ctx.arc(402, 254, 76, Math.PI, 0); ctx.stroke();
    line(ctx, 402 + dx, 254 - Math.sqrt(76 * 76 - dx * dx), 402 + dx, 254, 2, "rgba(60,90,130,.35)"); });
  // 穹顶开口与望远镜
  ctx.save(); ctx.translate(402, 254); ctx.rotate(alt ? -.95 : -.45);
  rrect(ctx, -13, -84, 26, 60, 6, "#22304a"); ctx.restore();           // 差异：穹顶开口转开
  ctx.save(); ctx.translate(402, 232); ctx.rotate(alt ? -.95 : -.45);
  rrect(ctx, -7, -58, 14, 62, 6, "#ffd34d"); circle(ctx, 0, -58, 10, "#33415c"); ctx.restore();
  rrect(ctx, 384, 306, 36, 58, 6, "#5d4030"); circle(ctx, 412, 336, 3.4, "#ffd34d");
  rrect(ctx, 340, 288, 26, 26, 4, alt ? "#33415c" : "#ffd98a");        // 差异：窗口熄灯
  rrect(ctx, 440, 288, 26, 26, 4, "#ffd98a");
  line(ctx, 402, 178, 402, 146, 3.4, "#e8ddc8");
  poly(ctx, [[402, 146], [434, 153], [402, 161]], alt ? "#ffd34d" : "#e05252"); // 差异：旗帜变色
  // 仙人掌
  const cactus = (x, y, h, arms) => { rrect(ctx, x - 11, y - h, 22, h, 11, "#2e8f6e");
    if (arms > 0) { rrect(ctx, x - 34, y - h * .62, 15, 42, 7, "#2e8f6e"); rrect(ctx, x - 34, y - h * .62 + 30, 26, 14, 7, "#2e8f6e"); }
    if (arms > 1) { rrect(ctx, x + 19, y - h * .78, 15, 48, 7, "#2e8f6e"); rrect(ctx, x + 8, y - h * .78 + 36, 26, 14, 7, "#2e8f6e"); }
    for (let i = 0; i < 6; i++) circle(ctx, x - 5 + (i % 3) * 5, y - h + 16 + i * 15, 1.6, "#c8f0d8"); };
  cactus(96, 368, 118, 2);
  circle(ctx, 96, 244, 9, alt ? "#ffd34d" : "#ff6b9d");                 // 差异：仙人掌花变色
  circle(ctx, 96, 244, 3.6, "#fff3c4");
  cactus(516, 382, 96, alt ? 1 : 2);                                   // 差异：仙人掌少一条臂
  // 骆驼
  const camel = "#c98d54";
  ellipse(ctx, 224, 336, 52, 27, camel);
  ellipse(ctx, 204, 312, 20, 17, camel); ellipse(ctx, 242, 312, 20, 17, camel);
  rrect(ctx, 206, 296, 38, 17, 6, alt ? "#2f9e8f" : "#c8553d");        // 差异：鞍毯变色
  ctx.strokeStyle = camel; ctx.lineWidth = 17; ctx.lineCap = "round"; ctx.beginPath();
  ctx.moveTo(268, 330); ctx.quadraticCurveTo(292, 306, 290, 278); ctx.stroke();
  ellipse(ctx, 296, 272, 17, 11, camel, .3); circle(ctx, 290, 268, 2.6, "#223");
  poly(ctx, [[282, 262], [276, 248], [288, 256]], camel);
  [[188, 356], [206, 356], [244, 356], [260, 356]].forEach(([x, y]) => line(ctx, x, y, x - 3, y + 42, 9, camel));
  line(ctx, 174, 330, 162, 362, 5, camel);
  // 岩石与小花
  poly(ctx, [[36, 398], [66, 366], [98, 398]], "#a8765a");
  if (!alt) poly(ctx, [[452, 402], [478, 374], [506, 402]], "#a8765a"); // 差异：少一块岩石
  [[150, 398], [306, 404], [420, 396]].forEach(([x, y]) => { circle(ctx, x, y, 5, "#ff8fa3"); circle(ctx, x, y, 2, "#fff3c4"); });
}

// ---------- 第五关：珊瑚礁 ----------
function paintReef(ctx, side) {
  const alt = side === 1;
  backdrop(ctx, [[0, "#3fb6d9"], [.55, "#1d7fb8"], [1, "#0d4d80"]]);
  // 水面光束
  for (let i = 0; i < 5; i++) poly(ctx, [[40 + i * 115, 0], [86 + i * 115, 0], [140 + i * 115, 330], [76 + i * 115, 330]],
    "rgba(255,255,220,.10)");
  scatterDots(ctx, 67, 50, 360, "rgba(255,255,255,.35)", 1.6);
  // 沙底
  ellipse(ctx, 280, 452, 380, 86, "#f2ddae"); ellipse(ctx, 90, 430, 180, 52, "#e8cf96");
  // 海草
  const weed = (x, h, c) => { ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.lineCap = "round";
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * 13, 404);
      ctx.quadraticCurveTo(x + i * 20, 404 - h * .55, x + i * 10, 404 - h); ctx.stroke(); } };
  weed(48, 120, "#2e9e6e"); weed(512, 140, "#27875e"); weed(300, 84, "#35b57c");
  // 珊瑚
  const coral = (x, y, c, s) => { ctx.strokeStyle = c; ctx.lineCap = "round";
    const branch = (bx, by, len, ang, w) => { if (len < 12) { circle(ctx, bx, by, w * .8, c); return; }
      const nx = bx + Math.sin(ang) * len, ny = by - Math.cos(ang) * len;
      line(ctx, bx, by, nx, ny, w, c); branch(nx, ny, len * .72, ang - .45, w * .75); branch(nx, ny, len * .72, ang + .4, w * .75); };
    branch(x, y, 44 * s, 0, 11 * s); };
  coral(104, 402, alt ? "#9d6bff" : "#ff7a59", 1.15);                  // 差异：珊瑚变色
  coral(462, 406, "#ff6b9d", .95); coral(196, 410, "#ffb84d", .7);
  ellipse(ctx, 356, 398, 42, 20, "#ff9d76"); ellipse(ctx, 356, 390, 30, 15, "#ffb59a");
  // 海龟
  ellipse(ctx, 138, 118, 52, 34, "#3d9970", -.18);
  ellipse(ctx, 138, 114, 40, 25, "#57b585", -.18);
  [[118, 104], [148, 98], [162, 122], [126, 128]].forEach(([x, y]) => ellipse(ctx, x, y, 11, 8, "#2e7d5b", -.2));
  if (alt) circle(ctx, 142, 114, 9, "#ffd34d");                        // 差异：龟壳多一颗金星点
  circle(ctx, 196, 104, 14, "#57b585"); circle(ctx, 200, 100, 2.8, "#123");
  ellipse(ctx, 104, 148, 20, 9, "#57b585", .7); ellipse(ctx, 176, 140, 20, 9, "#57b585", -.6);
  // 水母
  const jelly = (x, y, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 27, Math.PI, 0); ctx.fill();
    ellipse(ctx, x, y, 27, 8, c);
    ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.lineCap = "round";
    [-18, -6, 6, 18].forEach((dx) => { ctx.beginPath(); ctx.moveTo(x + dx, y + 6);
      ctx.quadraticCurveTo(x + dx - 7, y + 30, x + dx + 3, y + 52); ctx.stroke(); });
    circle(ctx, x - 9, y - 12, 4, "rgba(255,255,255,.75)"); circle(ctx, x + 10, y - 8, 3, "rgba(255,255,255,.75)"); };
  jelly(292, 92, alt ? "#6fd3ff" : "#ff9dd2");                         // 差异：水母变色
  jelly(452, 74, "#c4a8ff");
  // 小丑鱼与鱼群
  const fish = (x, y, s, body, stripe) => { ellipse(ctx, x, y, 26 * s, 15 * s, body);
    poly(ctx, [[x - 24 * s, y], [x - 42 * s, y - 15 * s], [x - 42 * s, y + 15 * s]], body);
    if (stripe) { ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, 26 * s, 15 * s, 0, 0, Math.PI * 2); ctx.clip();
      rrect(ctx, x - 6 * s, y - 16 * s, 10 * s, 32 * s, 4, "#ffffff"); ctx.restore(); }
    circle(ctx, x + 15 * s, y - 3 * s, 3.2 * s, "#123"); };
  fish(336, 204, 1.25, "#ff8c3b", !alt);                               // 差异：小丑鱼白纹消失
  fish(238, 238, .8, "#ffd34d", false); fish(420, 252, .9, "#4db8ff", true);
  fish(96, 252, .75, "#ff6b9d", false); fish(492, 300, .8, "#7fe0c3", false);
  const school = [[210, 150], [246, 132], [282, 152], [228, 176], [266, 178]];
  school.forEach(([x, y], i) => fish(x, y, .42, alt && i === 2 ? "#e05252" : "#bfe8ff", false)); // 差异：鱼群一只变红
  // 海马
  if (!alt) { ctx.strokeStyle = "#ffb84d"; ctx.lineWidth = 13; ctx.lineCap = "round"; ctx.beginPath();
    ctx.moveTo(498, 168); ctx.quadraticCurveTo(474, 196, 492, 222); ctx.quadraticCurveTo(508, 244, 488, 252); ctx.stroke();
    circle(ctx, 500, 162, 12, "#ffb84d"); poly(ctx, [[508, 158], [528, 166], [508, 172]], "#ffb84d");
    circle(ctx, 502, 158, 2.6, "#123"); ellipse(ctx, 482, 196, 13, 7, "#ff8c3b", -.7); } // 差异：海马消失
  // 气泡
  const bubbles = alt ? 3 : 7;
  for (let i = 0; i < bubbles; i++) { const x = 386 + (i % 3) * 17, y = 150 - i * 19;
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(x, y, 6 + (i % 3) * 2.4, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, x - 3, y - 3, 1.8, "rgba(255,255,255,.9)"); }           // 差异：气泡变少
  // 贝壳与珍珠
  ctx.fillStyle = "#c4a8ff"; ctx.beginPath(); ctx.arc(252, 372, 34, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = "rgba(90,60,160,.5)"; ctx.lineWidth = 2.6;
  [-24, -12, 0, 12, 24].forEach((dx) => line(ctx, 252, 372, 252 + dx, 344, 2.6, "rgba(90,60,160,.45)"));
  ellipse(ctx, 252, 378, 36, 13, "#a888e8");
  if (!alt) { circle(ctx, 252, 360, 12, "#fff6fa"); circle(ctx, 248, 356, 4, "#ffffff"); } // 差异：珍珠消失
  // 海星与金币
  const starfish = (x, y, c) => { ctx.fillStyle = c; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 13 : 30, a = -Math.PI / 2 + i * Math.PI / 5;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.closePath(); ctx.fill();
    [[0, 0], [-11, 6], [11, 6], [0, -14]].forEach(([dx, dy]) => circle(ctx, x + dx, y + dy, 2.6, "rgba(255,255,255,.8)")); };
  starfish(452, 372, alt ? "#39c2d7" : "#ff8c3b");                     // 差异：海星变色
  circle(ctx, 160, 392, 13, "#ffd34d"); circle(ctx, 160, 392, 9, "#f0b83b");
  ctx.fillStyle = "#a8741a"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center"; ctx.fillText("$", 160, 397);
  if (alt) { circle(ctx, 188, 398, 11, "#ffd34d"); circle(ctx, 188, 398, 7.5, "#f0b83b"); } // 差异：多一枚金币
}

// 五关定义：名称、限时与差异点（坐标与上面的画法一一对应）
export const SCENES = [
  { name: "Harbor Dawn", time: 120, paint: paintHarbor, diffs: [
    { id: "sail", x: 168, y: 242, r: 30, label: "the red stripe on the sail" },
    { id: "lamp", x: 483, y: 155, r: 30, label: "the lighthouse lamp" },
    { id: "gull", x: 330, y: 74, r: 30, label: "the extra seagull" },
    { id: "buoy", x: 398, y: 344, r: 30, label: "the buoy colour" },
    { id: "window", x: 52, y: 308, r: 28, label: "the lit cottage window" },
    { id: "flag", x: 497, y: 99, r: 28, label: "the lighthouse flag" },
    { id: "crate", x: 232, y: 311, r: 32, label: "the missing crate" },
  ]},
  { name: "Night Market", time: 140, paint: paintMarket, diffs: [
    { id: "lantern", x: 92, y: 128, r: 36, label: "the big lantern colour" },
    { id: "sign", x: 280, y: 66, r: 30, label: "the moon sign became a star" },
    { id: "awning", x: 138, y: 234, r: 32, label: "the awning stripe" },
    { id: "cat", x: 158, y: 374, r: 36, label: "the black cat" },
    { id: "steamer", x: 324, y: 278, r: 34, label: "the missing steamer stack" },
    { id: "balloon", x: 505, y: 200, r: 38, label: "the missing balloon" },
    { id: "bulb", x: 412, y: 112, r: 30, label: "the dark string bulb" },
  ]},
  { name: "Alpine Cabin", time: 150, paint: paintAlpine, diffs: [
    { id: "smoke", x: 332, y: 150, r: 36, label: "the chimney smoke" },
    { id: "curtain", x: 304, y: 298, r: 30, label: "the closed curtains" },
    { id: "treestar", x: 404, y: 252, r: 28, label: "the smaller tree star" },
    { id: "hat", x: 128, y: 310, r: 32, label: "the snowman hat colour" },
    { id: "sled", x: 233, y: 388, r: 38, label: "the sled colour" },
    { id: "moon", x: 492, y: 62, r: 34, label: "the crescent moon" },
    { id: "deer", x: 342, y: 362, r: 44, label: "the little deer" },
  ]},
  { name: "Desert Observatory", time: 165, paint: paintDesert, diffs: [
    { id: "ring", x: 104, y: 88, r: 48, label: "the planet ring" },
    { id: "comet", x: 310, y: 78, r: 40, label: "the comet" },
    { id: "dome", x: 368, y: 196, r: 40, label: "the turned dome slot" },
    { id: "saddle", x: 225, y: 304, r: 34, label: "the camel saddle blanket" },
    { id: "flower", x: 96, y: 244, r: 28, label: "the cactus flower colour" },
    { id: "arm", x: 543, y: 318, r: 34, label: "the missing cactus arm" },
    { id: "rock", x: 479, y: 388, r: 34, label: "the missing rock" },
    { id: "obsflag", x: 418, y: 153, r: 30, label: "the observatory flag" },
    { id: "obswindow", x: 353, y: 301, r: 28, label: "the dark observatory window" },
  ]},
  { name: "Coral Reef", time: 180, paint: paintReef, diffs: [
    { id: "turtle", x: 142, y: 114, r: 34, label: "the gold spot on the turtle" },
    { id: "clown", x: 336, y: 204, r: 36, label: "the clownfish stripe" },
    { id: "starfish", x: 452, y: 372, r: 38, label: "the starfish colour" },
    { id: "pearl", x: 252, y: 360, r: 32, label: "the missing pearl" },
    { id: "seahorse", x: 496, y: 204, r: 42, label: "the missing seahorse" },
    { id: "coral", x: 104, y: 362, r: 42, label: "the coral colour" },
    { id: "bubbles", x: 398, y: 104, r: 42, label: "the missing bubbles" },
    { id: "coin", x: 188, y: 398, r: 28, label: "the extra gold coin" },
    { id: "jelly", x: 292, y: 92, r: 38, label: "the jellyfish colour" },
    { id: "redfish", x: 282, y: 152, r: 30, label: "the red fish in the school" },
  ]},
];
