import { useEffect, useRef } from "react";

/** Progressive enhancement: content stays visible without JavaScript. */
export function useEditorialMotion() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cleanup = () => {};
    const setup = () => {
      cleanup();
      if (preference.matches) return;
      const elements = root.querySelectorAll<HTMLElement>(".section-space h2, .section-space article, .section-space [data-reveal]");
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        }
      }, { threshold: 0.08 });
      elements.forEach((element, index) => {
        element.style.setProperty("--reveal-delay", `${(index % 4) * 75}ms`);
        element.classList.add("reveal-ready");
        observer.observe(element);
      });

      const mobileCards = root.querySelectorAll<HTMLElement>(".course-card, .decision-card");
      const mobileCenterObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-mobile-active");
            } else {
              entry.target.classList.remove("is-mobile-active");
            }
          }
        },
        { rootMargin: "-35% 0px -35% 0px", threshold: 0.1 },
      );
      mobileCards.forEach((card) => mobileCenterObserver.observe(card));
      let frame = 0;
      const update = () => {
        frame = 0;
        const maximum = document.documentElement.scrollHeight - window.innerHeight;
        root.style.setProperty("--reading-progress", `${maximum > 0 ? Math.min(1, Math.max(0, window.scrollY / maximum)) : 0}`);
      };
      const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
      update();
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      cleanup = () => {
        observer.disconnect();
        mobileCenterObserver.disconnect();
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
        elements.forEach((element) => element.classList.remove("reveal-ready", "is-revealed"));
        mobileCards.forEach((card) => card.classList.remove("is-mobile-active"));
      };
    };
    setup();
    preference.addEventListener("change", setup);
    return () => { cleanup(); preference.removeEventListener("change", setup); };
  }, []);

  return rootRef;
}