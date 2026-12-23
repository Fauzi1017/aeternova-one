"use client";
import { useLanguage, LocalizedImage as Image } from "@/components/language";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { site } from "@/lib/site";
export function HeroMedia() {
  const { t } = useLanguage();
  const [enabled, setEnabled] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    const update = () =>
      setEnabled(
        !motion.matches &&
          innerWidth >= 768 &&
          !connection?.saveData &&
          !["slow-2g", "2g", "3g"].includes(connection?.effectiveType || "") &&
          !!(site.mp4 || site.webm),
      );
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);
  return (
    <>
      <div className="hero-media">
        <div className="hero-media-layer">
          <Image
            src={site.poster}
            alt="Hamparan panel surya di bawah langit terbuka — foto ilustrasi"
            fill
            priority
            sizes="100vw"
            quality={85}
          />
          {enabled && !paused && (
            <video
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={site.poster}
              aria-hidden="true"
            >
              {site.webm && <source src={site.webm} type="video/webm" />}
              {site.mp4 && <source src={site.mp4} type="video/mp4" />}
            </video>
          )}
        </div>
      </div>
      {enabled && (
        <button
          className="video-control"
          onClick={() => setPaused(!paused)}
          aria-label={t(paused ? "Putar video latar" : "Jeda video latar")}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      )}
    </>
  );
}
