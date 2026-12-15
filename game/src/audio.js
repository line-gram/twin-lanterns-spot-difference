// 用 WebAudio 现场合成音效，不加载任何音频文件
let ctx = null;
let muted = false;

// 首次播放时才创建音频上下文（浏览器要求用户手势后才能出声）
function ensureContext() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
// 播放一个带衰减包络的单音
function tone(freq, delay, length, type = "sine", volume = 0.16) {
  if (muted) return;
  const audio = ensureContext();
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start + length + 0.02);
}
// 找到差异时的上行小琶音，连击越高音调越高
export function playFound(combo) {
  const base = 620 + Math.min(combo, 6) * 55;
  tone(base, 0, 0.16, "sine", 0.18);
  tone(base * 1.335, 0.07, 0.2, "sine", 0.16);
  tone(base * 2, 0.14, 0.26, "triangle", 0.12);
}
// 点错时的低沉提示音
export function playWrong() {
  tone(185, 0, 0.22, "square", 0.07);
  tone(147, 0.09, 0.26, "square", 0.06);
}
// 使用提示时的轻铃声
export function playHint() {
  tone(1180, 0, 0.18, "sine", 0.1);
  tone(1560, 0.1, 0.24, "sine", 0.08);
}
// 过关时的庆祝旋律
export function playWin() {
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, "triangle", 0.15));
}
// 失败时的下行音
export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.17, 0.36, "triangle", 0.13));
}
// 切换静音并返回当前状态
export function toggleMuted() {
  muted = !muted;
  return muted;
}
