// Keep native playback and scrubbing in sync with the three chapter links.
export function setupChapters(figure) {
  const film = figure.querySelector("video");
  const chapters = figure.querySelector(".chapters");
  const buttons = [...chapters.querySelectorAll("button[data-start]")];

  function markChapter() {
    const active = buttons.findLast((button) => Number(button.dataset.start) <= film.currentTime);
    for (const button of buttons) {
      if (button === active) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    }
  }

  for (const button of buttons) {
    button.addEventListener("click", async () => {
      film.currentTime = Number(button.dataset.start);
      try {
        await film.play();
      } catch (error) {
        if (error.name !== "AbortError") film.focus();
      }
    });
  }
  film.addEventListener("timeupdate", markChapter);
  film.addEventListener("seeked", markChapter);
  chapters.hidden = false;
}
