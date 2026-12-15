// Twin Lanterns 主逻辑：关卡状态、计时、点击判定、连击、提示与胜负流程
import { SCENES } from "./scenes.js";
import { renderPanel } from "./render.js";
import { playFound, playWrong, playHint, playWin, playLose, toggleMuted } from "./audio.js";

const $ = (id) => document.getElementById(id);
const canvases = [$("canvasLeft"), $("canvasRight")];
const contexts = canvases.map((c) => c.getContext("2d"));
const MAX_MISTAKES = 5;

// 全局游戏状态（state 供渲染层读取）
const state = {
  level: 0, phase: "playing", found: new Set(), foundAt: {},
  score: 0, levelStartScore: 0, mistakes: 0, hints: 3,
  timeLeft: SCENES[0].time, combo: 1, lastFoundAt: 0,
  hintDiff: null, hintUntil: 0, wrongMarks: [], particles: [], popups: [],
  cleared: new Set(), shotMode: false,
};

// 当前关卡的场景定义
function scene() { return SCENES[state.level]; }
// 把秒数格式化为 m:ss
function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
// 刷新顶部状态、进度点、选关与按钮
function refreshHud() {
  const sc = scene();
  $("levelLabel").textContent = `${state.level + 1} / ${SCENES.length}`;
  $("sceneLabel").textContent = sc.name;
  $("foundLabel").textContent = `${state.found.size} / ${sc.diffs.length}`;
  $("remainLabel").textContent = String(sc.diffs.length - state.found.size);
  $("scoreLabel").textContent = String(state.score);
  $("mistakeLabel").textContent = "●".repeat(state.mistakes) + "○".repeat(MAX_MISTAKES - state.mistakes);
  $("mistakeLabel").style.color = state.mistakes >= 4 ? "#ff8fa3" : "";
  $("timerLabel").textContent = formatTime(state.timeLeft);
  $("timerBar").style.width = `${Math.max(0, state.timeLeft / sc.time * 100)}%`;
  $("timerLabel").style.color = state.timeLeft <= 20 ? "#ff8fa3" : "";
  $("comboLabel").textContent = `Combo ×${state.combo}`;
  $("hintCount").textContent = String(state.hints);
  $("hintButton").disabled = state.hints <= 0 || state.phase !== "playing";
  $("dots").innerHTML = sc.diffs.map((d) =>
    `<span class="dot${state.found.has(d.id) ? " on" : ""}"></span>`).join("");
  document.querySelectorAll("#levelNav button").forEach((btn, i) => {
    btn.className = `${i === state.level ? "current" : ""}${state.cleared.has(i) ? " cleared" : ""}`;
    btn.textContent = `${i + 1}${state.cleared.has(i) ? " ✓" : ""}`;
  });
}
// 设置提示语一行
function say(text) { $("messageLabel").textContent = text; }
// 开始（或重开）一关，重置本关状态
function startLevel(index, keepScore = true) {
  state.level = index;
  state.phase = "playing";
  state.found = new Set();
  state.foundAt = {};
  state.mistakes = 0;
  state.hints = 3;
  state.combo = 1;
  state.timeLeft = scene().time;
  state.hintDiff = null;
  state.wrongMarks = []; state.particles = []; state.popups = [];
  if (!keepScore) state.score = 0;
  state.levelStartScore = state.score;
  $("overlay").hidden = true;
  say(`Find ${scene().diffs.length} differences in ${scene().name}.`);
  refreshHud();
}
// 在找到点周围喷一圈彩色粒子（两图同时）
function burst(diff) {
  const colors = ["#2fe673", "#ffd34d", "#6fd3ff", "#ff8fa3", "#ffffff"];
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i < 22; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.6 + Math.random() * 2.1;
      state.particles.push({
        side, x: diff.x, y: diff.y,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 0.7,
        size: 2.4 + Math.random() * 3.4, color: colors[i % colors.length],
        until: performance.now() + 750,
      });
    }
  }
}
// 找到一处差异：计分、连击、特效与过关判定
function onFound(diff, side) {
  const now = performance.now();
  state.combo = now - state.lastFoundAt < 9000 && state.found.size > 0 ? Math.min(5, state.combo + 1) : 1;
  state.lastFoundAt = now;
  const points = 100 * state.combo + Math.round(state.timeLeft / 6);
  state.score += points;
  state.found.add(diff.id);
  state.foundAt[diff.id] = now;
  if (state.hintDiff && state.hintDiff.id === diff.id) state.hintDiff = null;
  burst(diff);
  state.popups.push({ side, x: diff.x, y: diff.y - diff.r - 6, text: `+${points}`, until: now + 1100 });
  playFound(state.combo);
  const left = scene().diffs.length - state.found.size;
  say(left ? `Found ${diff.label}! ${left} to go.` : `Found ${diff.label} — that was the last one!`);
  refreshHud();
  if (left === 0) finishLevel(true);
}
// 点错：扣时、记失误、红叉与抖动
function onWrong(x, y, side) {
  state.mistakes += 1;
  state.combo = 1;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.wrongMarks.push({ side, x, y, until: performance.now() + 900 });
  const box = side ? $("boxRight") : $("boxLeft");
  box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
  playWrong();
  say(state.mistakes >= MAX_MISTAKES ? "Too many wrong clicks." :
    `Not there — minus 5 seconds. ${MAX_MISTAKES - state.mistakes} mistakes left.`);
  refreshHud();
  if (state.mistakes >= MAX_MISTAKES) finishLevel(false, "mistakes");
  else if (state.timeLeft <= 0) finishLevel(false, "time");
}
// 处理一次点击：换算坐标后找最近的未找到差异
function handleClick(event, side) {
  if (state.phase !== "playing") return;
  const rect = canvases[side].getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * 560;
  const y = (event.clientY - rect.top) / rect.height * 420;
  let best = null, bestDist = Infinity;
  for (const diff of scene().diffs) {
    if (state.found.has(diff.id)) continue;
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist < bestDist) { best = diff; bestDist = dist; }
  }
  if (best && bestDist <= Math.max(best.r, 34)) onFound(best, side);
  else onWrong(x, y, side);
}
// 使用一次提示：圈出一处未找到的差异
function useHint() {
  if (state.phase !== "playing" || state.hints <= 0) return;
  const left = scene().diffs.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  state.hints -= 1;
  state.score = Math.max(state.levelStartScore, state.score - 50);
  state.hintDiff = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = performance.now() + 2800;
  playHint();
  say("Hint: look inside the pulsing ring (−50).");
  refreshHud();
}
// 结束本关：结算星级与覆盖层文案
function finishLevel(won, reason = "") {
  state.phase = won ? "won" : "lost";
  const sc = scene();
  if (won) {
    state.cleared.add(state.level);
    const bonus = Math.round(state.timeLeft) * 5;
    state.score += bonus;
    playWin();
    const stars = state.mistakes === 0 && state.hints === 3 ? 3 : state.mistakes <= 2 ? 2 : 1;
    $("overlayEyebrow").textContent = state.level === SCENES.length - 1 ? "All five scenes cleared" : "Level complete";
    $("overlayTitle").textContent = state.level === SCENES.length - 1 ? "Master of both lanterns!" : `${sc.name} solved!`;
    $("stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    $("overlayText").textContent =
      `All ${sc.diffs.length} differences found with ${formatTime(state.timeLeft)} to spare ` +
      `(time bonus +${bonus}). Score ${state.score}.`;
    $("overlayPrimary").textContent = state.level === SCENES.length - 1 ? "Play again from scene 1" : "Next scene →";
  } else {
    playLose();
    $("overlayEyebrow").textContent = reason === "time" ? "Time up" : "Out of mistakes";
    $("overlayTitle").textContent = `${sc.name} keeps its secrets`;
    $("stars").textContent = "☆☆☆";
    $("overlayText").textContent =
      `You found ${state.found.size} of ${sc.diffs.length}. The unfound differences were: ` +
      sc.diffs.filter((d) => !state.found.has(d.id)).map((d) => d.label).join(", ") + ".";
    $("overlayPrimary").textContent = "Try again";
  }
  $("overlaySecondary").textContent = "Replay scene";
  $("overlay").hidden = false;
  refreshHud();
}
// 切换暂停状态
function togglePause() {
  if (state.phase === "playing") { state.phase = "paused"; say("Paused — the lanterns wait."); }
  else if (state.phase === "paused") { state.phase = "playing"; say("Back to the hunt."); }
  refreshHud();
}
// 放大镜：跟随鼠标放大当前面板的局部
let magnifierOn = false;
function updateLens(event, side) {
  const lens = $("lens");
  if (!magnifierOn) { lens.hidden = true; return; }
  const rect = canvases[side].getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * 560;
  const y = (event.clientY - rect.top) / rect.height * 420;
  const lctx = lens.getContext("2d");
  lctx.clearRect(0, 0, 180, 180);
  lctx.drawImage(canvases[side], x - 45, y - 45, 90, 90, 0, 0, 180, 180);
  lctx.strokeStyle = "rgba(255,217,138,.9)"; lctx.lineWidth = 2;
  lctx.beginPath(); lctx.moveTo(90, 74); lctx.lineTo(90, 106); lctx.moveTo(74, 90); lctx.lineTo(106, 90); lctx.stroke();
  lens.style.left = `${event.clientX - 90}px`;
  lens.style.top = `${event.clientY - 196}px`;
  lens.hidden = false;
}
// 主循环：推进计时与粒子，渲染双图
let lastTick = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.phase === "playing" && !state.shotMode) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; refreshHud(); finishLevel(false, "time"); }
    else if (Math.ceil(state.timeLeft) !== Number($("timerLabel").dataset.sec || -1)) {
      $("timerLabel").dataset.sec = String(Math.ceil(state.timeLeft));
      refreshHud();
    } else {
      $("timerBar").style.width = `${Math.max(0, state.timeLeft / scene().time * 100)}%`;
    }
  }
  for (const p of state.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.045; }
  state.particles = state.particles.filter((p) => now < p.until);
  state.popups = state.popups.filter((p) => now < p.until);
  state.wrongMarks = state.wrongMarks.filter((m) => now < m.until);
  renderPanel(contexts[0], scene(), 0, state, now);
  renderPanel(contexts[1], scene(), 1, state, now);
  requestAnimationFrame(frame);
}
// 截图模式：摆好确定性的中局画面供拍摄（真实游戏状态，非合成图）
function setupShot(name) {
  state.shotMode = true;
  const mark = (ids) => ids.forEach((id) => { state.found.add(id); state.foundAt[id] = 0; });
  if (name === "cover") {
    startLevel(0, false); mark(["sail", "lamp", "buoy"]);
    state.score = 740; state.combo = 3; state.timeLeft = 84;
    say("Found the buoy colour! 4 to go.");
  } else if (name === "market") {
    startLevel(1, false); mark(["lantern", "cat"]);
    state.score = 1120; state.combo = 2; state.timeLeft = 96; state.hints = 2;
    state.hintDiff = scene().diffs.find((d) => d.id === "steamer");
    state.hintUntil = performance.now() + 60_000;
    say("Hint: look inside the pulsing ring (−50).");
  } else if (name === "reef") {
    startLevel(4, false); mark(["clown", "starfish", "pearl", "jelly"]);
    state.score = 2860; state.combo = 4; state.timeLeft = 121; state.mistakes = 1;
    say("Found the jellyfish colour! 6 to go.");
  } else if (name === "desert") {
    startLevel(3, false); mark(["ring", "saddle", "flower"]);
    state.score = 1740; state.combo = 3; state.timeLeft = 108;
    say("Found the cactus flower colour! 6 to go.");
  } else if (name === "win") {
    startLevel(2, false); mark(scene().diffs.map((d) => d.id));
    state.score = 1980; state.timeLeft = 47;
    finishLevel(true);
  }
  refreshHud();
}
// 绑定全部交互并启动
function init() {
  const nav = $("levelNav");
  SCENES.forEach((sc, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.title = sc.name;
    btn.addEventListener("click", () => startLevel(i));
    nav.appendChild(btn);
  });
  canvases.forEach((canvas, side) => {
    canvas.addEventListener("click", (e) => handleClick(e, side));
    canvas.addEventListener("mousemove", (e) => updateLens(e, side));
    canvas.addEventListener("mouseleave", () => { $("lens").hidden = true; });
  });
  $("hintButton").addEventListener("click", useHint);
  $("pauseButton").addEventListener("click", togglePause);
  $("restartButton").addEventListener("click", () => { state.score = state.levelStartScore; startLevel(state.level); });
  $("zoomButton").addEventListener("click", (e) => {
    magnifierOn = !magnifierOn;
    e.currentTarget.classList.toggle("active", magnifierOn);
    if (!magnifierOn) $("lens").hidden = true;
    say(magnifierOn ? "Magnifier on — hover either picture." : "Magnifier off.");
  });
  $("soundButton").addEventListener("click", (e) => {
    e.currentTarget.textContent = toggleMuted() ? "🔇 Muted" : "🔊 Sound";
  });
  $("overlayPrimary").addEventListener("click", () => {
    if (state.phase === "won" && state.level < SCENES.length - 1) startLevel(state.level + 1);
    else if (state.phase === "won") { state.cleared.clear(); startLevel(0, false); }
    else { state.score = state.levelStartScore; startLevel(state.level); }
  });
  $("overlaySecondary").addEventListener("click", () => {
    state.score = state.levelStartScore; startLevel(state.level);
  });
  document.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (key === "h") useHint();
    else if (key === "p" || key === "escape") togglePause();
    else if (key === "r") { state.score = state.levelStartScore; startLevel(state.level); }
    else if (key === "m") $("zoomButton").click();
    else if (key >= "1" && key <= "5") startLevel(Number(key) - 1);
  });
  const shot = new URLSearchParams(location.search).get("shot");
  if (shot) setupShot(shot); else startLevel(0, false);
  requestAnimationFrame(frame);
}
init();
