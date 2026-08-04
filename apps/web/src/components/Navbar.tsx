"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { name: "Services", path: "/services" },
    { name: "Work", path: "/work" },
    { name: "About", path: "/about" },
    { name: "Team", path: "/team" },
    { name: "Journal", path: "/journal" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <header className={`${styles.navbar} ${isScrolled ? styles.scrolled : ""}`}>
      <div className={styles.container}>
        <Link href="/" className={styles.logoGroup}>
          <span className={styles.logoMark}>■</span>
          <span className={styles.logoText}>BLACK FRAME</span>
        </Link>

        <nav className={styles.desktopNav}>
          {navItems.map((item) => {
            const isActive = pathname === item.path || (item.path !== "/" && pathname.startsWith(item.path));
            return (
              <Link
                key={item.name}
                href={item.path}
                className={`${styles.navLink} ${isActive ? styles.active : ""}`}
              >
                {item.name}
                {isActive && <span className={styles.activeIndicator} />}
              </Link>
            );
          })}
        </nav>

        <div className={styles.ctaWrapper}>
          <Link href="/start-a-project" className={styles.projectBtn}>
            <span>Start a Project</span>
            <span className={styles.arrow}>→</span>
          </Link>
        </div>

        <button
          className={styles.hamburger}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          <div className={`${styles.bar} ${mobileMenuOpen ? styles.barOpen1 : ""}`} />
          <div className={`${styles.bar} ${mobileMenuOpen ? styles.barOpen2 : ""}`} />
          <div className={`${styles.bar} ${mobileMenuOpen ? styles.barOpen3 : ""}`} />
        </button>
      </div>

      {mobileMenuOpen && (
        <div className={styles.mobileDrawer}>
          <nav className={styles.mobileNav}>
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.path}
                className={styles.mobileLink}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            <Link
              href="/start-a-project"
              className={styles.mobileProjectBtn}
              onClick={() => setMobileMenuOpen(false)}
            >
              Start a Project →
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
