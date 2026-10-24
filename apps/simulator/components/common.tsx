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
      <svg viewBox="0 0 720 720" aria-hidden="true">
        <path d="M193.345 641.365C258.44 678.533 334.409 691.981 408.307 679.417C491.499 662.835 531.034 644.36 576.314 609.813C591.254 598.414 607.906 580.221 593.101 568.646C581.553 559.617 563.876 571.477 552.094 580.199C493.642 623.466 428.051 644.303 332 636.993C250.381 619.456 215.109 602.288 174.585 559.742C167.89 538.589 183.409 527.054 197.244 531.406C312.034 634.038 457.672 632.677 576.135 518.819C635.26 498.972 657.756 486.779 651.745 460.152C463.133 513.923 355.138 261.793 99.5102 464.782C71.4841 399.066 70.085 332.916 90.4574 271.944C110.83 210.972 151.713 158.95 206.141 124.742C260.57 90.5344 325.175 76.257 388.95 84.3429C452.725 92.4287 511.723 122.377 555.892 169.086C594.76 210.189 620.028 262.032 628.608 317.582C630.553 330.173 641.482 339.776 654.19 338.882C666.899 337.988 676.561 326.941 674.765 314.328C665.34 248.125 635.617 186.248 589.413 137.388C537.911 82.9235 469.117 48.0022 394.753 38.5738C320.389 29.1454 245.057 45.7933 181.591 85.681C118.126 125.569 70.4547 186.228 46.6998 257.324C22.9449 328.419 24.5763 405.552 51.3161 475.579C78.0558 545.607 128.249 604.196 193.345 641.365Z" fill="var(--brand-navy)" />
        <path d="M506.016 342.5C505.699 359.461 505.109 388.107 492.68 405.456C467.135 399.779 414.902 365.86 353.5 358C203 343 206 403 203.016 342.5C203.016 258.829 270.844 191 354.516 191C438.187 191 507.5 263 506.016 342.5Z" fill="var(--brand-gold)" />
        <circle cx="653.5" cy="395.5" r="36.5" fill="var(--brand-teal)" />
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
