// Play once on entry. Selecting a step holds it for comparison.
export function setupDiagram(figure) {
  if (!("IntersectionObserver" in window) || !figure.animate) return;
  const controls = figure.querySelector(".pipeline-controls");
  const toggle = controls.querySelector(".playback");
  const steps = [...controls.querySelectorAll("[data-frame]")];
  const frames = [...figure.querySelectorAll("[data-steps]")];
  const captions = [...figure.querySelectorAll("[data-caption]")];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;
  let playing = !motion.matches;
  let visible = false;
  let progress;

  function updatePlayback() {
    const running = playing && visible && !document.hidden;
    if (running) progress.play();
    else progress.pause();
    const ended = current === steps.length - 1;
    const action = ended ? "Replay" : playing ? "Pause" : "Play";
    toggle.setAttribute("aria-label", action + " animation");
    toggle.dataset.icon = action.toLowerCase();
  }

  function select(index) {
    progress?.cancel();
    current = index;
    const selected = steps[index];
    const id = selected.dataset.frame;
    for (const button of steps) button.setAttribute("aria-pressed", button === selected);
    for (const frame of frames) {
      frame.classList.toggle("shown", frame.dataset.steps.split(" ").includes(id));
    }
    for (const caption of captions) {
      caption.setAttribute("aria-hidden", caption.dataset.caption !== id);
    }
    figure.dataset.step = id;

    // Use the progress line itself as a clock so pauses preserve elapsed time.
    const ended = index === steps.length - 1;
    if (ended) playing = false;
    const start = motion.matches || ended ? 1 : 0;
    progress = selected.querySelector("i").animate({ transform: [`scaleX(${start})`, "scaleX(1)"] }, { duration: 5500, fill: "both" });
    if (!ended)
      progress.onfinish = () => {
        if (index === current && playing) select(index + 1);
      };
    updatePlayback();
  }

  steps.forEach((button, index) =>
    button.addEventListener("click", () => {
      playing = false;
      select(index);
    })
  );
  toggle.addEventListener("click", () => {
    playing = !playing;
    if (current === steps.length - 1) select(0);
    else updatePlayback();
  });
  motion.addEventListener("change", () => {
    playing = false;
    select(current);
  });
  document.addEventListener("visibilitychange", updatePlayback);
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.intersectionRatio >= 0.5;
      updatePlayback();
    },
    { threshold: 0.5 }
  ).observe(figure);
  controls.hidden = false;
  select(0);
}
