document.documentElement.classList.add("js");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));

/* ---------- Glimmer ---------- */
function glint(el) {
  if (calm) return;
  el.classList.remove("is-glinting");
  void el.offsetWidth; // restart the animation
  el.classList.add("is-glinting");
}

function sparkle(el) {
  if (calm) return;
  const tones = ["#7af0ff", "#c084ff", "#ff8fc7", "#ffd98a", "#ffffff"];
  for (let i = 0; i < 16; i++) {
    const spark = document.createElement("span");
    const angle = Math.random() * Math.PI * 2;
    spark.className = "spark";
    spark.style.cssText = `left:${50 + Math.cos(angle) * 50}%;top:${50 + Math.sin(angle) * 50}%;` +
      `--size:${10 + Math.random() * 18}px;--tone:${tones[i % tones.length]};--wait:${0.2 + Math.random() * 0.4}s;` +
      `--dx:${Math.cos(angle) * 45}px;--dy:${Math.sin(angle) * 45}px`;
    spark.addEventListener("animationend", () => spark.remove());
    el.append(spark);
  }
}

/* ---------- Player card ---------- */
const card = $("#player-card");
const flipButton = $(".flip");

function showSide(flipped) {
  card.classList.toggle("is-flipped", flipped);
  $("#card-front").setAttribute("aria-hidden", String(flipped));
  $("#card-back").setAttribute("aria-hidden", String(!flipped));
  flipButton.textContent = flipped ? "Flip to photo" : "Flip for stats";
}
function flip() {
  showSide(!card.classList.contains("is-flipped"));
  glint(card);
  sparkle(card);
}
flipButton.hidden = false;
showSide(false);
flipButton.addEventListener("click", flip);
card.addEventListener("click", flip);
card.addEventListener("animationend", (event) => { if (event.animationName === "reveal") glint(card); });

/* Tilt cards toward the mouse and slide their foil */
if (!calm && matchMedia("(hover: hover)").matches) {
  for (const el of $$("[data-tilt]")) {
    const max = Number(el.dataset.tilt);
    el.addEventListener("pointermove", (event) => {
      const box = el.getBoundingClientRect();
      const x = clamp((event.clientX - box.left) / box.width);
      const y = clamp((event.clientY - box.top) / box.height);
      el.style.setProperty("--ry", `${(x - 0.5) * 2 * max}deg`);
      el.style.setProperty("--rx", `${(0.5 - y) * 2 * max}deg`);
      el.style.setProperty("--mx", `${x * 100}%`);
    });
    el.addEventListener("pointerleave", () => {
      for (const name of ["--rx", "--ry", "--mx"]) el.style.removeProperty(name);
    });
  }
}

/* ---------- Chart: running total of roles and projects ---------- */
const chart = $(".chart");
const plot = $(".plot");
const rows = $$(".roles li");
const monthsSinceStart = (iso) => {
  const [year, month] = iso.split("-").map(Number);
  return (year - 2025) * 12 + month - 9;
};
const points = rows.map((row) => ({
  month: monthsSinceStart(row.dataset.month),
  total: Number(row.dataset.total),
  label: row.dataset.label,
  date: new Date(`${row.dataset.month}-15`).toLocaleDateString("en-US", { month: "long", year: "numeric" }),
}));
let scale;
let live = -1;

function drawChart() {
  const width = plot.clientWidth;
  const height = plot.clientHeight;
  const left = 26, right = width - 10, top = 14, bottom = height - 26;
  const x = (month) => left + (month / 15.4) * (right - left);
  const y = (total) => bottom - (total / 12) * (bottom - top);
  let line = `M${x(0)} ${y(0)}`;
  for (const p of points) line += `H${x(p.month)}V${y(p.total)}`;
  line += `H${x(15.4)}`;
  const ticks = [[0, "Sept 2025"], [4, "Jan 2026"], [8, "May"], [12, "Sept"]];
  plot.innerHTML = `<svg role="img" aria-label="Step chart: a running total of roles and projects, rising from 1 in September 2025 to 12 in December 2026. The list beside it has every entry.">
    <defs>
      <linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7af0ff" stop-opacity=".28"/><stop offset="1" stop-color="#7af0ff" stop-opacity="0"/></linearGradient>
      <clipPath id="drawn"><rect x="0" y="-10" width="0" height="${height + 20}"/></clipPath>
    </defs>
    ${[0, 4, 8, 12].map((n) => `<path class="grid" d="M${left} ${y(n)}H${right}"/><text x="${left - 8}" y="${y(n) + 4}" text-anchor="end">${n}</text>`).join("")}
    ${ticks.map(([m, name]) => `<text x="${x(m)}" y="${height - 4}">${name}</text>`).join("")}
    <g clip-path="url(#drawn)">
      <path class="area" d="${line}V${bottom}H${x(0)}Z"/><path class="trace" d="${line}"/>
      ${points.map((p) => `<circle class="mark" cx="${x(p.month)}" cy="${y(p.total)}" r="5"/>`).join("")}
    </g>
    <circle class="head" r="6"/></svg><div class="tip" hidden></div>`;
  scale = { x, y, clip: plot.querySelector("#drawn rect"), head: plot.querySelector(".head"), tip: plot.querySelector(".tip"), month: 0 };
}

function setChart(progress) {
  const index = clamp(Math.floor(progress), 0, points.length - 1);
  const from = points[index].month;
  const to = index + 1 < points.length ? points[index + 1].month : 15.4;
  const month = Math.min(from + (to - from) * clamp(progress - index), index + 1 < points.length ? to - 0.02 : to);
  scale.month = month;
  scale.clip.setAttribute("width", scale.x(month) + (progress >= points.length - 1 ? 8 : 0));
  scale.head.setAttribute("cx", scale.x(month));
  scale.head.setAttribute("cy", scale.y(points[index].total));
  if (index === live) return;
  live = index;
  $(".chart-total").textContent = points[index].total;
  $(".chart-date").textContent = points[index].date;
  rows.forEach((row, i) => row.classList.toggle("is-live", i === index));
}

chart.hidden = false;
drawChart();
plot.addEventListener("pointermove", (event) => {
  const px = event.clientX - plot.getBoundingClientRect().left;
  const shown = points.filter((p) => p.month <= scale.month + 0.1);
  const near = shown.reduce((best, p) => (Math.abs(scale.x(p.month) - px) < Math.abs(scale.x(best.month) - px) ? p : best), shown[0]);
  scale.tip.hidden = false;
  scale.tip.textContent = `${near.label}, ${near.date}`;
  const half = scale.tip.offsetWidth / 2;
  scale.tip.style.left = `${clamp(scale.x(near.month), half, plot.clientWidth - half)}px`;
  scale.tip.style.top = `${scale.y(near.total)}px`;
});
plot.addEventListener("pointerleave", () => { scale.tip.hidden = true; });

/* ---------- Everything that follows the scroll ---------- */
const root = document.documentElement;
const tape = $(".tape");
for (const item of [...tape.children, ...tape.children]) {
  const copy = item.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  tape.append(copy);
}
const pack = $(".pack");
const collectibles = $$(".collect");
const plays = $$(".play");

function onScroll() {
  const view = innerHeight;

  // Chart: follow the row crossing the reading line
  const readingLine = innerWidth <= 860 ? view * 0.62 : view * 0.5;
  let progress = 0;
  rows.forEach((row, i) => {
    const box = row.getBoundingClientRect();
    if (box.top <= readingLine) progress = i + clamp((readingLine - box.top) / box.height);
  });
  setChart(calm ? points.length : progress);
  if (calm) return;

  root.style.setProperty("--scroll", (scrollY / Math.max(1, root.scrollHeight - view)).toFixed(4));
  tape.style.setProperty("--tape", `${-((scrollY * 0.6) % (tape.scrollWidth / 3))}px`);

  // Project cards: dealt out of a stack on wide screens, one by one on phones
  const wide = innerWidth > 860;
  const packTop = pack.offsetTop - scrollY;
  collectibles.forEach((el, i) => {
    const start = wide ? packTop : packTop + el.offsetTop - pack.offsetTop;
    const settled = clamp((view - start) / (view * (wide ? 0.6 : 0.4)));
    const left = (1 - settled) ** 2;
    const side = i - 1;
    el.style.setProperty("--deal-x", wide ? `${-side * 104 * left}%` : "0%");
    el.style.setProperty("--deal-r", `${(wide ? side * 9 : 5) * left}deg`);
    if (settled === 1 && !el.dataset.dealt) { el.dataset.dealt = "yes"; setTimeout(glint, i * 160, el); }
  });

  // Play diagram: three routes first, then the last leg to the goal
  for (const play of plays) {
    const box = play.getBoundingClientRect();
    if (!box.height) continue;
    const run = clamp((view * 0.9 - box.top) / (view * 0.6));
    play.style.setProperty("--draw", clamp(run / 0.65));
    play.style.setProperty("--draw-last", clamp((run - 0.65) / 0.3));
    play.style.setProperty("--goal", clamp((run - 0.92) / 0.08));
  }
}

let queued = false;
function queue() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; onScroll(); });
}
addEventListener("scroll", queue, { passive: true });
addEventListener("resize", () => { drawChart(); live = -1; queue(); });
onScroll();
