const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

$("#greet").textContent = CONFIG.greeting;
CONFIG.letter.forEach(t => { const p = el("p", "", t); p.dir = "auto"; $("#letter").append(p); });
CONFIG.gifts.forEach((g, i) => {
  const card = el("div", "card glass " + "abc"[i % 3]), btn = el("button", "gift"), msg = el("p", "msg", g.text);
  btn.setAttribute("aria-expanded", "false");
  btn.append(el("span", "icon", g.icon), el("span", "", g.title));
  msg.id = "msg" + i; btn.setAttribute("aria-controls", msg.id);
  btn.onclick = () => {
    const open = card.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
    if (!open) return;
    const r = btn.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + 60, i === 2 ? ["🌹","♥","🌸"] : null);
    if (i === 2) for (let n = 0; n < 45; n++) add(Math.random() * W, -Math.random() * H, 0, 1 + Math.random() * 2, n % 2 ? "🌹" : "♥", 600);
  };
  card.append(btn, msg); $("#gifts").append(card);
});
CONFIG.memories.forEach(m => {
  const f = el("figure", "reveal"), box = el("div", "photo"), cap = el("figcaption");
  if (m.photo) { const img = el("img"); img.src = m.photo; img.alt = m.title; img.onerror = () => { const e = el("div", "err", "الصورة مش موجودة: " + m.photo); e.dir = "auto"; box.replaceChildren(e); }; box.append(img); }
  else box.textContent = "مكان صورتنا ♥";
  cap.append(el("b", "", m.title), el("small", "", m.date), el("div", "", m.note));
  f.append(box, cap); $("#memories").append(f);
});

/* ===== المؤثرات ===== */
const cv = $("#fx"), cx = cv.getContext("2d");
let W, H, parts = [], stars = [];
function size() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
  stars = Array.from({length: Math.min(120, W / 8 | 0)}, () => ({x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + .3, p: Math.random() * 7}));
}
addEventListener("resize", size); size();
const colors = ["#e6c27a","#e8a5b4","#c2234f","#fff3d2"];
function add(x, y, vx, vy, s, life, g = 0) {
  if (parts.length < 320) parts.push({x, y, vx, vy, s, life, g, c: colors[Math.random() * 4 | 0], size: 10 + Math.random() * 14});
}
function burst(x, y, shapes) {
  if (calm) return;
  for (let n = 0; n < 90; n++) add(x, y, (Math.random() - .5) * 11, -Math.random() * 10, shapes ? shapes[n % 3] : n % 3 ? "■" : "♥", 130, .18);
}
let t = 0;
function frame() {
  cx.clearRect(0, 0, W, H); t++;
  for (const s of stars) {
    cx.globalAlpha = .25 + .4 * Math.abs(Math.sin(t / 60 + s.p)); cx.fillStyle = "#fff3d2";
    cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 7); cx.fill();
  }
  if (!calm) {
    if (t % 30 === 0) add(Math.random() * W, -20, Math.random() - .5, .7 + Math.random(), "♥", 1000);
    if (t % 140 === 0) add(Math.random() * W, H + 20, Math.random() - .5, -.8, "🌹", 900);
    if (t % 12 === 0) add(Math.random() * W, Math.random() * H, 0, -.25, "✦", 90);
  }
  parts = parts.filter(p => p.life-- > 0 && p.y < H + 40 && (p.y > -H - 40));
  for (const p of parts) {
    p.vy += p.g; p.x += p.vx; p.y += p.vy;
    cx.globalAlpha = Math.min(.8, p.life / 50); cx.fillStyle = p.s === "✦" ? "#e6c27a" : p.c;
    cx.font = p.size + "px serif"; cx.fillText(p.s, p.x, p.y);
  }
  requestAnimationFrame(frame);
}
frame();

const seen = new IntersectionObserver(list => list.forEach(e => e.isIntersecting && e.target.classList.add("show")), {threshold: .15});
document.querySelectorAll(".reveal").forEach(e => seen.observe(e));

/* ===== البداية ===== */
function type() {
  const chars = ["H","a","n","o","n","t","y"," ","♥️"]; let i = 0;
  const id = setInterval(() => { $("#name").textContent += chars[i++]; if (i === chars.length) clearInterval(id); }, 220);
}
$("#start").onclick = () => {
  const c = $("#count"), seq = ["3","2","1","♥"]; let i = 0;
  $("#start").hidden = true; $("#intro p").hidden = true; c.hidden = false;
  const step = () => {
    if (i === seq.length) { $("#intro").classList.add("gone"); document.body.classList.remove("locked"); scrollTo(0, 0); type(); burst(W / 2, H * .6); return; }
    c.textContent = seq[i++]; c.classList.remove("tick"); void c.offsetWidth; c.classList.add("tick");
    burst(W / 2, H / 2); setTimeout(step, 900);
  };
  step();
};

/* ===== موسيقى أصلية مولّدة، بدون ملفات ===== */
let ac, timer, note = 0;
const tune = [261.6,329.6,392,523.3,220,261.6,329.6,440,174.6,220,261.6,349.2,196,246.9,293.7,392];
function play() {
  const o = ac.createOscillator(), g = ac.createGain(), now = ac.currentTime;
  o.type = "triangle"; o.frequency.value = tune[note++ % tune.length] * 2;
  g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(.09, now + .03); g.gain.exponentialRampToValueAtTime(.001, now + 1.6);
  o.connect(g).connect(ac.destination); o.start(now); o.stop(now + 1.7);
}
$("#music").onclick = e => {
  const b = e.currentTarget;
  if (timer) { clearInterval(timer); timer = 0; ac.suspend(); b.textContent = "🎵 شغّلي الموسيقى"; }
  else {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) { b.textContent = "المتصفح لا يدعم الصوت"; return; }
    ac = ac || new A(); ac.resume(); play(); timer = setInterval(play, 420); b.textContent = "⏸ أوقفي الموسيقى";
  }
  b.setAttribute("aria-pressed", !!timer);
};
