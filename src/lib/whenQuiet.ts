/**
 * Resolves when it is a good moment to start the heavy 3D code: after the page has loaded and
 * the main thread is idle. On phones it also waits for the first touch or scroll (at most a few
 * seconds), so the text and buttons are usable first.
 */
let quiet: Promise<void> | null = null;

const loaded = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true });
  });

const idle = () =>
  new Promise<void>((resolve) => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(() => resolve(), { timeout: 2000 });
    else setTimeout(resolve, 200);
  });

const firstTouch = () =>
  new Promise<void>((resolve) => {
    const events = ["scroll", "pointerdown", "touchstart", "keydown"] as const;
    const done = () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, done));
      resolve();
    };
    const timer = setTimeout(done, 5000);
    events.forEach((e) => window.addEventListener(e, done, { passive: true }));
  });

export function whenQuiet(): Promise<void> {
  quiet ??= loaded()
    .then(() => (window.matchMedia("(max-width: 1023px)").matches ? firstTouch() : undefined))
    .then(idle);
  return quiet;
}
