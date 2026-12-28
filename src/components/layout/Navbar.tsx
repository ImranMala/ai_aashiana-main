
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";

import { BrandLockup } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { IconSwap } from "@/components/motion/IconSwap";
import { useCurrentUser } from "@/hooks/useCurrentUser";

const glide = {
  type: "spring",
  stiffness: 500,
  damping: 38,
} as const;

const FEATURES = [
  { href: "/price-check", label: "Price Check" },
  { href: "/location-score", label: "Location Score" },
  { href: "/area-comparison", label: "Area Comparison" },
  { href: "/forecast", label: "Price Forecast" },
  { href: "/investment", label: "Investment" },
  { href: "/development", label: "Future Development" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const uid = useId();
  const reduce = useReducedMotion();

  const { user, logout } = useCurrentUser();

  const [open, setOpen] = useState(false);
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const root = useRef<HTMLElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const lastY = useRef(0);

  const { scrollY } = useScroll();

  const activeFeature = FEATURES.some((item) => pathname.startsWith(item.href));

  // Navbar scroll behavior
  useMotionValueEvent(scrollY, "change", (y) => {
    const delta = y - lastY.current;

    lastY.current = y;

    setScrolled(y > 24);

    if (reduce || open) {
      setHidden(false);
      return;
    }

    if (y < 120 || delta < -4) {
      setHidden(false);
    } else if (delta > 4) {
      setHidden(true);
    }
  });

  // Close mobile menu after navigation
  useEffect(() => {
    setOpen(false);
    setFeaturesOpen(false);
  }, [pathname]);

  // Close menu on Escape, outside click or desktop resize
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setFeaturesOpen(false);
        burger.current?.focus();
      }
    };

    const onPointer = (e: PointerEvent) => {
      if (
        root.current &&
        !root.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setFeaturesOpen(false);
      }
    };

    const mq = window.matchMedia("(min-width: 901px)");

    const onWide = () => {
      if (mq.matches) setOpen(false);
    };

    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    mq.addEventListener("change", onWide);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      mq.removeEventListener("change", onWide);
    };
  }, [open]);

  const handleLogout = () => {
    setOpen(false);
    logout();
  };

  return (
    <motion.header
      className="nav"
      animate={{ y: hidden ? "-130%" : 0 }}
      transition={{
        duration: 0.3,
        ease: [0.2, 0.7, 0.2, 1],
      }}
      onFocusCapture={() => setHidden(false)}
    >
      <motion.nav
        ref={root}
        className={`nav__pill ${open ? "is-expanded" : ""}`}
        aria-label="Main navigation"
        animate={{
          boxShadow: scrolled
            ? "0 10px 30px rgba(36,32,29,0.25)"
            : "0 5px 18px rgba(36,32,29,0.12)",
          borderRadius: open ? 24 : 80,
        }}
        transition={{ duration: 0.3 }}
      >
        {/* Brand */}
        <div className="nav__brand">
          <BrandLockup />
        </div>

        {/* Desktop Navigation */}
        <ul
          className="nav__links"
          onMouseLeave={() => { setHover(null); setFeaturesOpen(false); }}
        >
          <li onMouseEnter={() => setHover("/")}>
            {hover === "/" && <motion.span layoutId={`${uid}-hover`} className="nav__hover" transition={glide} />}
            {pathname === "/" && <motion.span layoutId={`${uid}-active`} className="nav__active" transition={glide} />}
            <Link href="/" aria-current={pathname === "/" ? "page" : undefined} onFocus={() => setHover("/")} onBlur={() => setHover(null)}>Home</Link>
          </li>
          <li className={`nav__feature-item ${activeFeature ? "is-current" : ""}`} onMouseEnter={() => setHover("features")}>
            {hover === "features" && <motion.span layoutId={`${uid}-hover`} className="nav__hover" transition={glide} />}
            {activeFeature && <motion.span layoutId={`${uid}-active`} className="nav__active" transition={glide} />}
            <button type="button" className="nav__feature-trigger" aria-expanded={featuresOpen} aria-haspopup="true" onClick={() => setFeaturesOpen((value) => !value)} onFocus={() => setHover("features")} onBlur={() => setHover(null)}>
              AI Features <ChevronDown size={15} aria-hidden="true" />
            </button>
            {featuresOpen && <ul className="nav__dropdown" aria-label="AI features">
              {FEATURES.map((item) => <li key={item.href}><Link href={item.href} aria-current={pathname.startsWith(item.href) ? "page" : undefined}>{item.label}</Link></li>)}
            </ul>}
          </li>
          {[{ href: "/about", label: "About Us" }, { href: "/terms", label: "Terms & Conditions" }, { href: "/#footer", label: "Contact Us" }].map((l) => (
            <li key={l.href} onMouseEnter={() => setHover(l.href)}>
              {hover === l.href && (
                <motion.span
                  layoutId={`${uid}-hover`}
                  className="nav__hover"
                  transition={glide}
                />
              )}

              {pathname === l.href && (
                <motion.span
                  layoutId={`${uid}-active`}
                  className="nav__active"
                  transition={glide}
                />
              )}

              <Link
                href={l.href}
                aria-current={
                  pathname === l.href ? "page" : undefined
                }
                onFocus={() => setHover(l.href)}
                onBlur={() => setHover(null)}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right Side Actions */}
        <div className="nav__actions">
          <Button
            href="/post-property"
            variant="accent"
            small
            className="nav__post"
          >
            Post an Ad
          </Button>

          {user ? (
            <Button
              variant="light"
              small
              className="nav__login"
              onClick={handleLogout}
            >
              Logout
            </Button>
          ) : (
            <Button
              href="/login"
              variant="light"
              small
              className="nav__login"
            >
              Login
            </Button>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          ref={burger}
          type="button"
          className="nav__burger"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls={`${uid}-menu`}
          onClick={() => setOpen(!open)}
        >
          <IconSwap
            active={open}
            on={<X size={21} />}
            off={<Menu size={21} />}
          />
        </button>

        {/* Mobile Navigation */}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={`${uid}-menu`}
              key="menu"
              className="nav__mobile"
              initial={{
                height: 0,
                opacity: 0,
                y: -8,
              }}
              animate={{
                height: "auto",
                opacity: 1,
                y: 0,
              }}
              exit={{
                height: 0,
                opacity: 0,
                y: -8,
              }}
              transition={{
                duration: 0.3,
                ease: [0.2, 0.7, 0.2, 1],
              }}
            >
              <ul className="nav__mlinks">
                {[{ href: "/", label: "Home" }, { href: "/about", label: "About Us" }, { href: "/terms", label: "Terms & Conditions" }, { href: "/#footer", label: "Contact Us" }].map((l, i) => (
                  <motion.li
                    key={l.href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.05 + i * 0.04,
                      duration: 0.25,
                    }}
                  >
                    <Link
                      href={l.href}
                      aria-current={
                        pathname === l.href ? "page" : undefined
                      }
                      onClick={() => setOpen(false)}
                    >
                      {l.label}
                    </Link>
                  </motion.li>
                ))}
                <motion.li initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.21, duration: 0.25 }}>
                  <button type="button" className="nav__mobile-feature-trigger" aria-expanded={featuresOpen} onClick={() => setFeaturesOpen((value) => !value)}>AI Features <ChevronDown size={16} aria-hidden="true" /></button>
                  {featuresOpen && <ul className="nav__mobile-feature-list">{FEATURES.map((item) => <li key={item.href}><Link href={item.href} aria-current={pathname.startsWith(item.href) ? "page" : undefined}>{item.label}</Link></li>)}</ul>}
                </motion.li>
              </ul>

              <div className="nav__mactions">
                <Button
                  href="/post-property"
                  variant="accent"
                  small
                  full
                >
                  Post an Ad
                </Button>

                {user ? (
                  <Button
                    variant="light"
                    small
                    full
                    onClick={handleLogout}
                  >
                    Logout
                  </Button>
                ) : (
                  <Button
                    href="/login"
                    variant="light"
                    small
                    full
                  >
                    Login
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </motion.header>
  );
}
