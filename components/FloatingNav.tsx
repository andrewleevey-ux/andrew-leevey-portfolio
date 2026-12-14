"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export default function FloatingNav() {
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const [isDrawerMounted, setIsDrawerMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("home");
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const previousBodyOverflowRef = useRef<string | null>(null);

  const isOpen = openPathname === pathname;

  const restoreBodyOverflow = useCallback(() => {
    if (previousBodyOverflowRef.current !== null) {
      document.body.style.overflow = previousBodyOverflowRef.current;
      previousBodyOverflowRef.current = null;
    }
  }, []);

  const closeDrawerAndRestoreFocus = useCallback(() => {
    setOpenPathname(null);
    toggleButtonRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
      if (pathname === "/" && window.scrollY < 100) {
        setActiveSection("home");
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  useEffect(() => {
    const mapSectionToNav = (id: string) => {
      switch (id) {
        case "home":
          return "home";
        case "about":
        case "lean-process":
          return "about";
        case "case-studies":
        case "work":
        case "testimonials":
          return "case-studies";
        case "experience":
          return "experience";
        case "contact":
          return "contact";
        default:
          return "home";
      }
    };

    const updateHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash) {
        setActiveSection(mapSectionToNav(hash));
      }
    };

    updateHash();
    window.addEventListener("hashchange", updateHash);

    if (pathname !== "/") {
      return () => window.removeEventListener("hashchange", updateHash);
    }

    const sectionIds = [
      "home",
      "about",
      "lean-process",
      "case-studies",
      "testimonials",
      "experience",
      "contact",
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(mapSectionToNav(entry.target.id));
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener("hashchange", updateHash);
      observer.disconnect();
    };
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;

    previousBodyOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setOpenPathname(null);
        setIsDrawerMounted(false);
      }
    };
    mediaQuery.addEventListener("change", handleMediaChange);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawerAndRestoreFocus();
        return;
      }

      if (event.key === "Tab") {
        const toggleButton = toggleButtonRef.current;
        const drawer = drawerRef.current;
        const drawerFocusables = drawer
          ? Array.from(
              drawer.querySelectorAll<HTMLElement>(
                'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
              )
            ).filter(
              (el) =>
                !el.hasAttribute("disabled") &&
                el.getAttribute("aria-hidden") !== "true"
            )
          : [];

        const focusables = toggleButton
          ? [toggleButton, ...drawerFocusables]
          : drawerFocusables;

        if (focusables.length === 0) return;

        event.preventDefault();
        const activeElement = document.activeElement as HTMLElement | null;
        const currentIndex = activeElement
          ? focusables.indexOf(activeElement)
          : -1;

        if (event.shiftKey) {
          const prevIndex =
            currentIndex <= 0 ? focusables.length - 1 : currentIndex - 1;
          focusables[prevIndex]?.focus();
        } else {
          const nextIndex =
            currentIndex === -1 || currentIndex >= focusables.length - 1
              ? 0
              : currentIndex + 1;
          focusables[nextIndex]?.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      mediaQuery.removeEventListener("change", handleMediaChange);
      restoreBodyOverflow();
    };
  }, [isOpen, closeDrawerAndRestoreFocus, restoreBodyOverflow]);

  const isCaseStudiesRoute =
    pathname.startsWith("/work") || pathname.startsWith("/case-studies");
  const isAboutRoute = pathname.startsWith("/about");
  const isExperienceRoute = pathname.startsWith("/experience");
  const isContactRoute = pathname.startsWith("/contact");

  const isCaseStudiesActive =
    isCaseStudiesRoute || (pathname === "/" && activeSection === "case-studies");
  const isAboutActive =
    isAboutRoute || (pathname === "/" && activeSection === "about");
  const isExperienceActive =
    isExperienceRoute || (pathname === "/" && activeSection === "experience");
  const isContactActive =
    isContactRoute || (pathname === "/" && activeSection === "contact");
  const isHomeActive =
    pathname === "/" &&
    !isCaseStudiesActive &&
    !isAboutActive &&
    !isExperienceActive &&
    !isContactActive;

  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setOpenPathname(null);
    setActiveSection("home");
    if (pathname === "/") {
      e.preventDefault();
      window.history.pushState(null, "", "/");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const navLinks = [
    {
      label: "Home",
      href: "/#home",
      isActive: isHomeActive,
      onClick: handleHomeClick,
      section: "home",
    },
    {
      label: "About",
      href: "/#about",
      isActive: isAboutActive,
      section: "about",
    },
    {
      label: "Case studies",
      href: "/#case-studies",
      isActive: isCaseStudiesActive,
      section: "case-studies",
    },
    {
      label: "Experience",
      href: "/#experience",
      isActive: isExperienceActive,
      section: "experience",
    },
    {
      label: "Contact",
      href: "/#contact",
      isActive: isContactActive,
      section: "contact",
    },
  ];

  const handleToggleClick = () => {
    if (isOpen) {
      setOpenPathname(null);
      return;
    }

    if (window.matchMedia("(min-width: 768px)").matches) {
      return;
    }

    setIsDrawerMounted(true);
    setOpenPathname(pathname);
  };

  const handleMobileLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: (typeof navLinks)[number]
  ) => {
    restoreBodyOverflow();
    setOpenPathname(null);
    setActiveSection(item.section);

    if (pathname === "/") {
      e.preventDefault();
      window.history.pushState(
        null,
        "",
        item.section === "home" ? "/" : item.href
      );
      const behavior: ScrollBehavior = shouldReduceMotion ? "auto" : "smooth";
      window.requestAnimationFrame(() => {
        if (item.section === "home") {
          window.scrollTo({ top: 0, behavior });
        } else {
          document.getElementById(item.section)?.scrollIntoView({ behavior });
        }
      });
    }
  };

  const burgerBarTransition = {
    duration: shouldReduceMotion ? 0 : 0.24,
    ease: "easeInOut" as const,
  };

  return (
    <>
      <nav
        className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-5xl px-6 py-3 border-2 flex justify-between items-center transition-all duration-300 ease-in-out ${
          isScrolled
            ? "bg-white rounded-xl border-black shadow-[4px_4px_0px_#000]"
            : "bg-transparent border-transparent shadow-none"
        }`}
      >
        <div className="flex justify-between items-center w-full">
          <Link
            href="/"
            onClick={handleHomeClick}
            className="font-[family-name:var(--font-archivo-black)] text-2xl md:text-3xl uppercase tracking-tight text-slate-900"
            style={{ fontFamily: "var(--font-archivo-black)" }}
          >
            AL
          </Link>

          <div className="hidden md:flex items-center gap-4">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-current={item.isActive ? "page" : undefined}
                onClick={(e) => {
                  if (item.onClick) {
                    item.onClick(e);
                  } else {
                    setActiveSection(item.section);
                  }
                }}
                className="group relative inline-flex items-center whitespace-nowrap rounded-[4px] px-3 py-1.5 text-sm font-medium text-black transition-colors duration-150 hover:bg-[#36C5F0] hover:text-white focus-visible:bg-[#36C5F0] focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#36C5F0]"
              >
                <span className="relative inline-block">
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-0 -bottom-1 w-full h-[4px] bg-[#36C5F0] origin-left transition-[transform,opacity] duration-200 ease-out group-hover:opacity-0 group-focus-visible:opacity-0 ${
                      item.isActive ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </span>
              </Link>
            ))}
          </div>

          <span aria-hidden="true" className="md:hidden h-11 w-11 shrink-0" />
        </div>
      </nav>

      <AnimatePresence
        onExitComplete={() => {
          setIsDrawerMounted(false);
          setOpenPathname(null);
        }}
      >
        {isOpen && (
          <motion.div
            key="mobile-nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.24,
              ease: "easeInOut",
            }}
            onClick={closeDrawerAndRestoreFocus}
            className="fixed inset-0 z-50 md:hidden bg-slate-950/35 backdrop-blur-md overscroll-contain"
          >
            <motion.div
              ref={drawerRef}
              id="mobile-nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              tabIndex={-1}
              onClick={(e) => e.stopPropagation()}
              initial={shouldReduceMotion ? { x: 0 } : { x: "100%" }}
              animate={{ x: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.28,
                ease: [0.32, 0.72, 0, 1],
              }}
              className="ml-auto h-dvh w-[82%] max-w-[340px] bg-white border-l-2 border-[#0F172A] px-8 pt-24 pb-10 flex flex-col overflow-y-auto overscroll-contain"
            >
              <div className="flex flex-col items-start gap-3">
                {navLinks.map((item, index) => (
                  <motion.div
                    key={item.label}
                    className="w-full"
                    initial={
                      shouldReduceMotion
                        ? { opacity: 1, x: 0 }
                        : { opacity: 0, x: 14 }
                    }
                    animate={{
                      opacity: 1,
                      x: 0,
                      transition: {
                        duration: shouldReduceMotion ? 0 : 0.22,
                        delay: shouldReduceMotion ? 0 : 0.05 + index * 0.035,
                        ease: "easeOut",
                      },
                    }}
                    exit={{
                      opacity: shouldReduceMotion ? 1 : 0,
                      x: shouldReduceMotion ? 0 : 8,
                      transition: {
                        duration: shouldReduceMotion ? 0 : 0.15,
                        delay: 0,
                        ease: "easeIn",
                      },
                    }}
                  >
                    <Link
                      href={item.href}
                      aria-current={item.isActive ? "page" : undefined}
                      onClick={(e) => handleMobileLinkClick(e, item)}
                      className="group relative inline-flex w-full min-h-[48px] items-center rounded-sm font-sans text-[26px] leading-tight font-semibold tracking-[-0.02em] text-[#0F172A] transition-colors duration-150 hover:text-[#36C5F0] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#36C5F0]"
                    >
                      <span className="relative inline-block">
                        {item.label}
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute left-0 -bottom-1.5 w-full h-[4px] bg-[#36C5F0] origin-left transition-transform duration-200 ease-out ${
                            item.isActive ? "scale-x-100" : "scale-x-0"
                          }`}
                        />
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={`md:hidden fixed top-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-5xl px-6 py-3 border-2 border-transparent flex justify-end items-center pointer-events-none ${
          isOpen || isDrawerMounted ? "z-[60]" : "z-50"
        }`}
      >
        <button
          ref={toggleButtonRef}
          type="button"
          onClick={handleToggleClick}
          aria-expanded={isOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          className="pointer-events-auto relative flex h-11 w-11 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#36C5F0]"
        >
          <span aria-hidden="true" className="relative block h-5 w-6">
            <motion.span
              initial={false}
              animate={isOpen ? { y: 0, rotate: 45 } : { y: -8, rotate: 0 }}
              transition={burgerBarTransition}
              className="absolute left-0 top-1/2 -mt-[1px] block h-[2px] w-6 rounded-full bg-[#0F172A]"
            />
            <motion.span
              initial={false}
              animate={
                isOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }
              }
              transition={burgerBarTransition}
              className="absolute left-0 top-1/2 -mt-[1px] block h-[2px] w-6 rounded-full bg-[#0F172A]"
            />
            <motion.span
              initial={false}
              animate={isOpen ? { y: 0, rotate: -45 } : { y: 8, rotate: 0 }}
              transition={burgerBarTransition}
              className="absolute left-0 top-1/2 -mt-[1px] block h-[2px] w-6 rounded-full bg-[#0F172A]"
            />
          </span>
        </button>
      </div>
    </>
  );
}
