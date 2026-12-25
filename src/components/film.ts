/** The video downloads only when someone presses play, and pauses itself once it is out of sight. */
export function start() {
  const film = document.getElementById('film'); if (!film) return;
  const video = film.querySelector('video')!, button = film.querySelector('button')!;
  video.controls = false; button.hidden = false; // without this script the browser's own controls stay
  button.addEventListener('click', () => { button.hidden = true; video.controls = true; video.focus(); video.play().catch(() => { /* the browser's controls are there to try again */ }); });
  video.addEventListener('ended', () => { video.controls = false; button.hidden = false; video.load(); });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && !video.paused) video.pause(); }).observe(video);
}
