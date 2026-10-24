"use client";
import { LanguageSwitcher, useLanguage, T } from "@/components/language";

import { useEffect, useRef, useState } from "react";
import { LocalizedLink as Link } from "@/components/language";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { nav } from "@/lib/site";
import { Brand } from "./ui";
export function Header() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 24);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
      if (e.key === "Tab") {
        const links = panel.current?.querySelectorAll<HTMLAnchorElement>("a");
        if (!links?.length) return;
        if (e.shiftKey && document.activeElement === toggle.current) {
          e.preventDefault();
          links[links.length - 1].focus();
        } else if (
          !e.shiftKey &&
          document.activeElement === links[links.length - 1]
        ) {
          e.preventDefault();
          toggle.current?.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <header
      className={`header ${scrolled || path !== "/" || open ? "solid" : ""}`}
    >
      <div className="header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label={t("Navigasi utama")}>
          {nav.map(([text, url]) => (
            <Link
              aria-current={path === url ? "page" : undefined}
              key={url}
              href={url}
            >
              <T>{text}</T>
            </Link>
          ))}
        </nav>
        <Link className="header-cta" href="/contact">
          <T>{" Start a Project "}</T>
          <ArrowUpRight size={16} />
        </Link>
        <LanguageSwitcher />
        <button
          ref={toggle}
          className="menu-toggle"
          aria-label={t(open ? "Tutup navigasi" : "Buka navigasi")}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav
          ref={panel}
          id="mobile-nav"
          className="mobile-nav"
          aria-label={t("Navigasi seluler")}
        >
          {nav.map(([text, url]) => (
            <Link key={url} href={url} onClick={() => setOpen(false)}>
              <T>{text}</T>
              <ArrowUpRight size={20} />
            </Link>
          ))}
          <Link href="/contact" onClick={() => setOpen(false)}>
            <T>{" Start a Project "}</T>
            <ArrowUpRight size={20} />
          </Link>
        </nav>
      )}
    </header>
  );
}
