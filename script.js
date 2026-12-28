document.documentElement.classList.add("js");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));

/* ---------- Player builds ---------- */
const lineup = $(".lineup");
const tabs = $$('[role="tab"]');
let counting = 0;

// Count ratings up from zero. The real numbers live in the HTML.
function countUp(build) {
  cancelAnimationFrame(counting);
  const ratings = [...build.querySelectorAll("[data-count]")];
  for (const el of ratings) el.dataset.count ||= el.textContent;
  const start = performance.now();
  const tick = (now) => {
    const t = clamp((now - start) / 800);
    for (const el of ratings) el.textContent = Math.round(el.dataset.count * (1 - (1 - t) ** 3));
    if (t < 1) counting = requestAnimationFrame(tick);
  };
  counting = requestAnimationFrame(tick);
}

function enter(build, switching) {
  lineup.classList.remove("is-waiting");
  if (calm) return;
  lineup.classList.remove("is-entering", "is-switching");
  void lineup.offsetWidth; // restart the animations
  lineup.classList.add("is-entering");
  lineup.classList.toggle("is-switching", switching);
  countUp(build);
}

// First arrival, by scrolling or by tabbing into the builds
function arrive() {
  if (lineup.classList.contains("is-waiting")) enter($(".build:not([hidden])"), false);
}

function pick(tab) {
  for (const other of tabs) {
    const on = other === tab;
    other.setAttribute("aria-selected", String(on));
    other.tabIndex = on ? 0 : -1;
    const build = document.getElementById(other.getAttribute("aria-controls"));
    // Put the true numbers back in case a count was cut short
    for (const el of build.querySelectorAll("[data-count]")) if (el.dataset.count) el.textContent = el.dataset.count;
    build.hidden = !on;
  }
  lineup.dataset.build = tab.dataset.build;
  enter(document.getElementById(tab.getAttribute("aria-controls")), true);
}

tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => pick(tab));
  tab.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    next.focus();
    pick(next);
  });
});
if (!calm) lineup.classList.add("is-waiting");
lineup.addEventListener("focusin", arrive);

/* ---------- Foil light: follows the mouse, or the scroll on touch screens ---------- */
const hasMouse = matchMedia("(hover: hover)").matches;
function light(el, x, y) {
  el.style.setProperty("--lx", x.toFixed(3));
  el.style.setProperty("--ly", y.toFixed(3));
}
if (!calm && hasMouse) {
  const hero = $(".hero");
  let pointer = null;
  hero.addEventListener("pointermove", (event) => {
    if (!pointer) requestAnimationFrame(() => { light(hero, ...pointer); pointer = null; });
    pointer = [event.clientX / innerWidth, event.clientY / innerHeight];
  }, { passive: true });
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
      <linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a3d" stop-opacity=".28"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></linearGradient>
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
const filmSteps = $(".film-steps");
const games = $$(".game");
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
  if (!hasMouse) light(document.documentElement, 0.5 + Math.sin(scrollY / view * 3) / 2, 0.3);

  tape.style.setProperty("--tape", `${-((scrollY * 0.6) % (tape.scrollWidth / 3))}px`);

  // Player screen: rises from the bottom of the first screen, then the ratings arrive
  const stageTop = lineup.offsetTop - scrollY;
  lineup.style.setProperty("--rise", clamp((view * 0.85 - stageTop) / (view * 0.5)).toFixed(3));
  if (stageTop < view * 0.52) arrive();

  // Film room: the line fills as each step is read
  const steps = filmSteps.getBoundingClientRect();
  filmSteps.style.setProperty("--film", clamp((view * 0.62 - steps.top) / steps.height).toFixed(3));

  // Season results: rows slide in from alternating sides
  games.forEach((game, i) => {
    const top = game.offsetTop - scrollY;
    const settled = clamp((view - top) / (view * 0.45));
    game.style.setProperty("--slide", `${(i % 2 ? 1 : -1) * 28 * (1 - settled) ** 2}%`);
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
