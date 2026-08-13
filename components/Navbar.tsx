"use client";

import React, { useId, useState, useEffect } from "react";
import { Menu, X } from "lucide-react";

function ThemeBulb({ lit }: { lit: boolean }) {
  const uid = useId().replace(/:/g, "");
  const glassId = `bulb-glass-${uid}`;
  const metalId = `bulb-metal-${uid}`;

  return (
    <span className="relative flex h-[84px] w-10 items-start justify-center transition-transform duration-150" aria-hidden="true">
      <span className="absolute left-1/2 top-0 h-9 w-px -translate-x-1/2 bg-linear-to-b from-zinc-400/30 via-zinc-500 to-zinc-600 dark:from-zinc-600/30 dark:via-zinc-500 dark:to-zinc-400" />
      <span
        className={`absolute left-1/2 top-[63px] h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-700 ${
          lit
            ? "scale-100 bg-amber-300/30 blur-xl"
            : "scale-50 bg-amber-200/0 blur-xl"
        }`}
      />
      <svg
        viewBox="0 0 40 58"
        className={`absolute left-0 top-7 h-14 w-10 overflow-visible transition-all duration-700 ${lit ? "drop-shadow-[0_4px_8px_rgba(251,191,36,0.6)]" : "drop-shadow-[0_2px_2px_rgba(0,0,0,0.35)]"}`}
      >
        <defs>
          <linearGradient id={metalId} x1="0" x2="1">
            <stop offset="0" stopColor="#52525b" />
            <stop offset="0.35" stopColor="#e4e4e7" />
            <stop offset="0.62" stopColor="#71717a" />
            <stop offset="1" stopColor="#27272a" />
          </linearGradient>
          <radialGradient id={glassId} cx="42%" cy="30%" r="70%">
            <stop offset="0" stopColor={lit ? "#fff7d6" : "#ffffff"} stopOpacity={lit ? "0.98" : "0.35"} />
            <stop offset="0.42" stopColor={lit ? "#fcd34d" : "#a1a1aa"} stopOpacity={lit ? "0.72" : "0.16"} />
            <stop offset="1" stopColor={lit ? "#f59e0b" : "#52525b"} stopOpacity={lit ? "0.28" : "0.08"} />
          </radialGradient>
        </defs>

        <path d="M20 0v16" stroke="#71717a" strokeWidth="1.35" />
        <path d="M16 15.5h8v3.2h-8z" fill="#27272a" stroke="#a1a1aa" strokeWidth="0.7" />
        <path d="M15.2 18.5h9.6v8.8h-9.6z" fill={`url(#${metalId})`} stroke="#52525b" strokeWidth="0.7" />
        <path d="M15.3 20.2h9.4M15.3 22.4h9.4M15.3 24.6h9.4" stroke="#27272a" strokeWidth="0.75" opacity="0.8" />
        <path
          d="M15.8 27c-4.9 2-7.7 6.6-6.7 11.5.7 3.6 3 5.8 5.4 7.8 1.2 1 1.8 2.3 2 3.8h7c.2-1.5.8-2.8 2-3.8 2.4-2 4.7-4.2 5.4-7.8 1-4.9-1.8-9.5-6.7-11.5-2.7-1.1-5.7-1.1-8.4 0Z"
          fill={`url(#${glassId})`}
          stroke={lit ? "#fde68a" : "#a1a1aa"}
          strokeWidth="0.9"
        />
        <path d="M16.7 43.7 18.2 36l1.8 2.2 1.8-2.2 1.5 7.7" fill="none" stroke={lit ? "#fff7c2" : "#71717a"} strokeWidth={lit ? "1.25" : "0.8"} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M17 50h6M17.7 52h4.6M18.7 54h2.6" stroke="#71717a" strokeWidth="0.8" strokeLinecap="round" />
        <path d="M13.4 31.5c1.2-1.8 2.6-2.7 4.2-3.1" fill="none" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity={lit ? "0.7" : "0.32"} />
      </svg>
    </span>
  );
}

export default function Navbar() {
  const [isDark, setIsDark] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    const storedTheme = localStorage.getItem("theme");
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    
    if (storedTheme === "dark" || (!storedTheme && systemPrefersDark)) {
      setIsDark(true);
      document.documentElement.classList.add("dark");
    } else {
      setIsDark(false);
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setIsDark(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setIsDark(true);
    }
  };

  const navLinks = [
    { label: "About", href: "#about" },
    { label: "Skills", href: "#skills" },
    { label: "Experience", href: "#experience" },
    { label: "Projects", href: "#projects" },
    { label: "Approach", href: "#approach" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full overflow-visible border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <a href="#" className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50 font-mono">
          DEEPAKRAJ B
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors"
            >
              {link.label}
            </a>
          ))}
          
          <button
            onClick={toggleTheme}
            className="group -my-2 flex h-16 w-11 items-start justify-center overflow-visible bg-transparent active:[&>span]:translate-y-1"
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
          >
            <ThemeBulb lit={!isDark} />
          </button>
        </nav>

        {/* Mobile Navigation Trigger */}
        <div className="flex items-center md:hidden space-x-3">
          <button
            onClick={toggleTheme}
            className="group -my-2 flex h-16 w-11 items-start justify-center overflow-visible bg-transparent active:[&>span]:translate-y-1"
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
          >
            <ThemeBulb lit={!isDark} />
          </button>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-md border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 transition-colors"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 pt-2 pb-4 space-y-1">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-50"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
