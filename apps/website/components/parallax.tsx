"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ScrollEngine() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    let raf = 0;

    const resetParallax = () => {
      root.style.setProperty("--scroll-p", "0");
      root.style.setProperty("--hero-y", "0px");
      root.style.setProperty("--hero-p", "0");
      document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        el.style.setProperty("--py", "0px");
        el.style.setProperty("--pr", "0deg");
      });
    };

    const update = () => {
      raf = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const y = window.scrollY;
      const progress = Math.min(1, Math.max(0, y / maxScroll));
      root.style.setProperty("--scroll-p", progress.toFixed(4));

      if (reduced.matches) {
        resetParallax();
        return;
      }

      const heroClamp = Math.min(y, window.innerHeight * 1.15);
      const heroProgress = Math.min(
        1,
        Math.max(0, y / Math.max(1, window.innerHeight * 0.9)),
      );
      root.style.setProperty("--hero-y", `${(heroClamp * 0.28).toFixed(1)}px`);
      root.style.setProperty("--hero-p", heroProgress.toFixed(4));

      const vh = window.innerHeight || 900;
      const nodes = document.querySelectorAll<HTMLElement>("[data-parallax]");
      for (const el of nodes) {
        const speed = Number(el.dataset.parallax || "0.14");
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -220 || rect.top > vh + 220) continue;
        const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const maxShift = Number(el.dataset.parallaxMax || "44");
        const shift = Math.max(
          -maxShift,
          Math.min(maxShift, centerOffset * -100 * speed),
        );
        el.style.setProperty("--py", `${shift.toFixed(1)}px`);
        if (el.dataset.parallaxRotate) {
          const deg = centerOffset * Number(el.dataset.parallaxRotate);
          el.style.setProperty("--pr", `${deg.toFixed(2)}deg`);
        }
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const revealNodes = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );

    let observer: IntersectionObserver | null = null;
    if (reduced.matches || typeof IntersectionObserver === "undefined") {
      revealNodes.forEach((n) => n.classList.add("is-visible"));
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer?.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
      );
      revealNodes.forEach((n) => observer?.observe(n));
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    reduced.addEventListener("change", schedule);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
      observer?.disconnect();
    };
  }, [pathname]);

  return <div className="scroll-progress" aria-hidden="true" />;
}
