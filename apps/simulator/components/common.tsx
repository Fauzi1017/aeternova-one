"use client";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import {
  X,
  Sun,
  Grid2X2,
  Zap,
  SlidersHorizontal,
  BatteryCharging,
  UtilityPole,
  CircuitBoard,
  Plug,
  Lightbulb,
  Tv,
  Fan,
  Refrigerator,
  AirVent,
  Waves,
  CookingPot,
  WashingMachine,
  Thermometer,
  Monitor,
  Wifi,
  Microwave,
} from "lucide-react";
const icons = {
  Sun,
  Grid2X2,
  Zap,
  SlidersHorizontal,
  BatteryCharging,
  UtilityPole,
  CircuitBoard,
  Plug,
  Lightbulb,
  Tv,
  Fan,
  Refrigerator,
  AirVent,
  Waves,
  CookingPot,
  WashingMachine,
  Thermometer,
  Monitor,
  Wifi,
  Microwave,
};
export function ComponentIcon({
  name,
  size = 20,
}: {
  name: string;
  size?: number;
}) {
  const Icon = icons[name as keyof typeof icons] || Plug;
  return <Icon size={size} aria-hidden="true" />;
}
export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Aeternova simulator home">
      <svg viewBox="0 0 660 648" fill="none" aria-hidden="true">
        <path
          d="M163.345 605.365C228.44 642.533 304.409 655.981 378.307 643.417C461.499 626.835 501.034 608.36 546.314 573.813C561.254 562.414 577.906 544.221 563.101 532.646C551.553 523.617 533.876 535.477 522.094 544.199C463.642 587.466 398.051 608.303 302 600.993C220.381 583.456 185.109 566.288 144.585 523.742C142.875 521.946 141.412 519.838 140.915 517.408C137.89 502.589 153.409 491.054 167.244 495.406C169.12 495.996 170.747 497.195 172.204 498.516C282.034 598.038 427.672 596.677 546.135 482.819C547.026 481.962 548.135 481.299 549.312 480.921C605.26 462.972 627.756 450.779 621.745 424.152C621.62 423.597 621.021 423.264 620.474 423.423C433.133 477.923 325.138 225.793 69.5102 428.782C68.467 429.61 66.8454 429.272 66.3467 428.036C65.6882 426.406 65.0447 424.767 64.4163 423.122C41.4841 363.066 40.085 296.916 60.4574 235.944C80.8297 174.972 121.713 122.95 176.141 88.7423C230.57 54.5344 295.175 40.257 358.95 48.3429C422.725 56.4287 481.723 86.3775 525.892 133.086C564.76 174.189 590.028 226.032 598.608 281.582C600.553 294.173 611.482 303.776 624.19 302.882C636.899 301.988 646.561 290.941 644.765 278.328C635.34 212.125 605.617 150.248 559.413 101.388C507.911 46.9235 439.117 12.0022 364.753 2.57377C290.389 -6.85462 215.057 9.79332 151.591 49.681C88.1261 89.5686 40.4547 150.228 16.6998 221.324C-7.05508 292.419 -5.42365 369.552 21.3161 439.579C48.0558 509.607 98.2495 568.196 163.345 605.365Z"
          fill="var(--brand-navy)"
        />
        <path
          d="M476.016 306.5C475.699 323.461 475.109 352.107 462.68 369.456C462.219 370.099 461.435 370.391 460.672 370.184C437.135 363.779 384.902 329.86 323.5 322C173 307 176 367 173.016 306.5C173.016 222.829 240.844 155 324.516 155C408.187 155 477.5 227 476.016 306.5Z"
          fill="var(--brand-gold)"
        />
        <circle cx="623.5" cy="359.5" r="36.5" fill="var(--brand-teal)" />
      </svg>
      <span>
        AETERNOVA<span className="brand-sub"> / solar studio</span>
      </span>
    </Link>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog ref={ref} className="modal" aria-label={title} onCancel={onClose}>
      <div className="modal-heading">
        <h2>{title}</h2>
        <button
          className="icon-button"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function SiteHeader() {
  return (
    <header className="site-header">
      <Brand />
      <nav aria-label="Simulator navigation">
        <Link href="/examples">Examples</Link>
        <Link href="/docs">How it works</Link>
        <Link href="/account/projects">My projects</Link>
        <Link className="button primary" href="/simulator">
          Open studio ↗
        </Link>
      </nav>
    </header>
  );
}
export const money = (v: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(v);
