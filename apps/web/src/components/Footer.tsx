"use client";

import React, { useState } from "react";
import Link from "next/link";
import styles from "./Footer.module.css";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && email.includes("@")) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.glowOverlay} />
      
      <div className={styles.container}>
        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <Link href="/" className={styles.logoGroup}>
              <span className={styles.logoMark}>■</span>
              <span className={styles.logoText}>BLACK FRAME</span>
            </Link>
            <p className={styles.brandDesc}>
              The unified digital operating platform and creative production engine for global marketing, VFX, and immersive experiences. Where creative meets control.
            </p>
            <div className={styles.badgeGroup}>
              <span className="badge">Next.js 15</span>
              <span className="badge badge-cyan">Unreal Engine Ready</span>
            </div>
          </div>

          <div className={styles.linkCol}>
            <h4 className={styles.colTitle}>Disciplines</h4>
            <ul className={styles.linkList}>
              <li><Link href="/services/social-media">Social Media Strategy</Link></li>
              <li><Link href="/services/web-development">Web & Cloud Apps</Link></li>
              <li><Link href="/services/post-production">Post Production</Link></li>
              <li><Link href="/services/vfx">High-End VFX</Link></li>
              <li><Link href="/services/unreal-engine">Unreal Engine Design</Link></li>
              <li><Link href="/services/events">Event Production</Link></li>
              <li><Link href="/services/media-production">Media Production</Link></li>
            </ul>
          </div>

          <div className={styles.linkCol}>
            <h4 className={styles.colTitle}>Platform</h4>
            <ul className={styles.linkList}>
              <li><Link href="/work">Portfolio Case Studies</Link></li>
              <li><Link href="/about">Agency Manifesto & DNA</Link></li>
              <li><Link href="/team">Executive & Creative Talent</Link></li>
              <li><Link href="/journal">Editorial & Tech Insights</Link></li>
              <li><Link href="/contact">Global Office Hubs</Link></li>
              <li><Link href="/start-a-project" className={styles.highlightLink}>Start a Project →</Link></li>
            </ul>
          </div>

          <div className={styles.newsletterCol}>
            <h4 className={styles.colTitle}>Stay Ahead of Creative Tech</h4>
            <p className={styles.newsletterText}>
              Receive monthly briefings on virtual production breakthroughs, CGI rendering techniques, and high-conversion web UX.
            </p>
            
            {subscribed ? (
              <div className={styles.successMessage}>
                <span>✓ You are subscribed to our briefing list.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className={styles.form}>
                <input
                  type="email"
                  placeholder="Enter your corporate email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={styles.input}
                  required
                />
                <button type="submit" className={styles.submitBtn}>
                  Join
                </button>
              </form>
            )}

            <div className={styles.socials}>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>LinkedIn</a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>X / Twitter</a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>Instagram</a>
              <a href="https://vimeo.com" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>Vimeo Showreel</a>
            </div>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <div className={styles.copyright}>
            &copy; {new Date().getFullYear()} Black Frame Agency LLC. Built on modular Next.js / NestJS architectural standards.
          </div>
          <div className={styles.legalLinks}>
            <span className={styles.legalLink}>Privacy Policy</span>
            <span className={styles.separator}>•</span>
            <span className={styles.legalLink}>Terms of Service</span>
            <span className={styles.separator}>•</span>
            <span className={styles.legalLink}>Client Portal Security</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
