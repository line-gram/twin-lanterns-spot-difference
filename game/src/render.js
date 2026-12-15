// 双图渲染：场景本体、找到标记、提示脉冲、点错红叉与粒子特效

// 画一个找到标记：双层绿圈加右上角对勾徽章
function drawFoundMarker(ctx, diff, now, fresh) {
  const pulse = fresh ? 1 + Math.sin(now / 90) * 0.08 : 1;
  const r = diff.r * 0.82 * pulse;
  ctx.save();
  ctx.shadowColor = "rgba(40,220,110,.9)";
  ctx.shadowBlur = 14;
  ctx.strokeStyle = "#2fe673";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,.95)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r + 4, 0, Math.PI * 2); ctx.stroke();
  // 对勾徽章
  const bx = diff.x + r * 0.72, by = diff.y - r * 0.72;
  ctx.fillStyle = "#1fa855";
  ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 3.4; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(bx - 5.5, by + 0.5); ctx.lineTo(bx - 1.5, by + 4.5); ctx.lineTo(bx + 6, by - 4.5); ctx.stroke();
  ctx.restore();
}
// 画提示脉冲圈：虚线琥珀圈向外扩散
function drawHintPulse(ctx, diff, now) {
  const phase = (now % 1100) / 1100;
  ctx.save();
  ctx.strokeStyle = `rgba(255,190,60,${1 - phase * 0.75})`;
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -now / 28;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, diff.r * (0.75 + phase * 0.55), 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(255,220,130,.95)";
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, diff.r * 0.7, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
// 画点错的红叉标记
function drawWrongMark(ctx, mark, now) {
  const age = 1 - (mark.until - now) / 900;
  const s = 13 * (1 + Math.max(0, 0.5 - age) * 0.7);
  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - age * age);
  ctx.strokeStyle = "#ff4757"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.shadowColor = "rgba(255,60,80,.8)"; ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(mark.x - s, mark.y - s); ctx.lineTo(mark.x + s, mark.y + s);
  ctx.moveTo(mark.x + s, mark.y - s); ctx.lineTo(mark.x - s, mark.y + s);
  ctx.stroke();
  ctx.restore();
}
// 画粒子与得分飘字
function drawEffects(ctx, state, side, now) {
  for (const p of state.particles) {
    if (p.side !== side) continue;
    const left = (p.until - now) / 750;
    if (left <= 0) continue;
    ctx.save();
    ctx.globalAlpha = Math.min(1, left * 1.6);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size * left + 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const pop of state.popups) {
    if (pop.side !== side) continue;
    const left = (pop.until - now) / 1100;
    if (left <= 0) continue;
    ctx.save();
    ctx.globalAlpha = Math.min(1, left * 1.8);
    ctx.font = "900 25px 'Avenir Next', sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(20,40,20,.75)";
    const y = pop.y - (1 - left) * 44;
    ctx.strokeText(pop.text, pop.x, y);
    ctx.fillStyle = "#a8ffb8";
    ctx.fillText(pop.text, pop.x, y);
    ctx.restore();
  }
}
// 渲染一侧面板的完整画面
export function renderPanel(ctx, scene, side, state, now) {
  ctx.clearRect(0, 0, 560, 420);
  scene.paint(ctx, side);
  // 提示圈在标记之下，避免遮挡已找到的圈
  if (state.hintDiff && now < state.hintUntil) drawHintPulse(ctx, state.hintDiff, now);
  for (const diff of scene.diffs) {
    if (state.found.has(diff.id)) drawFoundMarker(ctx, diff, now, now - (state.foundAt[diff.id] || 0) < 900);
  }
  for (const mark of state.wrongMarks) if (mark.side === side && now < mark.until) drawWrongMark(ctx, mark, now);
  drawEffects(ctx, state, side, now);
  // 暂停或结束时压暗画面，突出覆盖层
  if (state.phase === "paused") {
    ctx.fillStyle = "rgba(12,10,34,.62)"; ctx.fillRect(0, 0, 560, 420);
    ctx.fillStyle = "#ffe3a3"; ctx.font = "900 42px 'Avenir Next', sans-serif"; ctx.textAlign = "center";
    ctx.fillText("Paused", 280, 205);
    ctx.font = "600 19px 'Avenir Next', sans-serif"; ctx.fillStyle = "#ddd6ff";
    ctx.fillText("Press P or the Pause button to keep hunting", 280, 238);
  }
}
