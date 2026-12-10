/* Homepage: swap the thin scroll arrows for spinning text badges; the hero one fades once you start scrolling (demo). */
(() => {
  const arrow = '<svg viewBox="0 0 12 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 1v13M1.5 9.5 6 14l4.5-4.5"/></svg>';
  const badge = (el, label) => {
    const id = "fxc" + Math.random().toString(36).slice(2, 7);
    const words = (label + " · ").repeat(3);
    el.classList.add("fx-badge");
    el.innerHTML = `<svg class="fx-ring" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="${id}" d="M50,50 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0"/></defs><text><textPath href="#${id}" textLength="250">${words}</textPath></text></svg><span class="fx-core">${arrow}</span>`;
  };
  const cue = document.querySelector(".scroll-cue");
  if (cue) {
    badge(cue, "Scroll");
    const onScroll = () => cue.classList.toggle("fx-gone", scrollY > 60);
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }
  const story = document.querySelector(".story-arrow");
  if (story) badge(story, "Departments");
})();
