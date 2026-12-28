// Flip the player card between the photo and the stats.
const card = document.getElementById("player-card");
const front = document.getElementById("card-front");
const back = document.getElementById("card-back");
const flipButton = document.querySelector(".flip");

function showSide(flipped) {
  card.classList.toggle("is-flipped", flipped);
  front.setAttribute("aria-hidden", String(flipped));
  back.setAttribute("aria-hidden", String(!flipped));
  flipButton.textContent = flipped ? "Flip to photo" : "Flip for stats";
}
const flip = () => showSide(!card.classList.contains("is-flipped"));

flipButton.hidden = false;
showSide(false);
flipButton.addEventListener("click", flip);
card.addEventListener("click", flip);

// Tilt cards toward the mouse. Skipped on touch screens and for reduced motion.
if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
  for (const el of document.querySelectorAll("[data-tilt]")) {
    const max = Number(el.dataset.tilt);
    el.addEventListener("pointermove", (event) => {
      const box = el.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      el.style.setProperty("--ry", `${x * max * 2}deg`);
      el.style.setProperty("--rx", `${-y * max * 2}deg`);
      el.style.setProperty("--shine", `${(x + 0.5) * 100}%`);
    });
    el.addEventListener("pointerleave", () => {
      for (const name of ["--rx", "--ry", "--shine"]) el.style.removeProperty(name);
    });
  }
}
