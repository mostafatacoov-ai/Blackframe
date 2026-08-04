import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import styles from "./journal.module.css";
import { journalData } from "@/data/journal";

export const metadata: Metadata = {
  title: "Journal & Architectural Insights",
  description: "Read thought leadership, technical breakdowns, and strategic dissertations from Black Frame's executive producers, engineers, and VFX directors.",
};

export default function JournalPage() {
  const featured = journalData[0];
  const regularArticles = journalData.slice(1);

  return (
    <div className={styles.container}>
      <header className={styles.hero}>
        <span className="badge">Thought Leadership</span>
        <h1 className={styles.title}>
          The Black Frame <span className="accent-text-gradient">Journal.</span>
        </h1>
        <p className={styles.subtitle}>
          Technical architecture breakdowns, algorithmic case studies, and philosophical perspectives written directly by our production directors and software engineers.
        </p>
      </header>

      {featured && (
        <section className={styles.featuredSection}>
          <div className={styles.featuredHeader}>
            <span className="badge badge-cyan">Featured Dissertation</span>
          </div>
          <Link href={`/journal/${featured.slug}`} className={`${styles.featuredCard} glass-panel`}>
            <div className={styles.featuredVisual}>
              <span className={styles.featuredIcon}>{featured.imageIcon}</span>
              <span className={styles.categoryPill}>{featured.category}</span>
            </div>
            <div className={styles.featuredInfo}>
              <div className={styles.metaRow}>
                <span className={styles.dateText}>{featured.date}</span>
                <span className={styles.dot}>•</span>
                <span className={styles.readTimeText}>{featured.readTime}</span>
              </div>
              <h2 className={styles.featuredTitle}>{featured.title}</h2>
              <p className={styles.featuredExcerpt}>{featured.excerpt}</p>
              <div className={styles.authorRow}>
                <div className={styles.authorInfo}>
                  <strong className={styles.authorName}>{featured.author.name}</strong>
                  <span className={styles.authorRole}>{featured.author.role}</span>
                </div>
                <div className={styles.readBtn}>Read Complete Dissertation →</div>
              </div>
            </div>
          </Link>
        </section>
      )}

      <section className={styles.gridSection}>
        <h2 className={styles.sectionHeading}>Recent Research & Perspectives</h2>
        <div className={styles.articlesGrid}>
          {regularArticles.map((art) => (
            <Link key={art.slug} href={`/journal/${art.slug}`} className={`${styles.card} glass-panel`}>
              <div className={styles.cardVisual}>
                <span className={styles.cardIcon}>{art.imageIcon}</span>
                <span className={styles.cardCat}>{art.category}</span>
              </div>
              <div className={styles.cardBody}>
                <div className={styles.cardMeta}>
                  <span>{art.date}</span>
                  <span>•</span>
                  <span>{art.readTime}</span>
                </div>
                <h3 className={styles.cardTitle}>{art.title}</h3>
                <p className={styles.cardExcerpt}>{art.excerpt}</p>
                
                <div className={styles.cardFooter}>
                  <div className={styles.authorBrief}>
                    By <span className={styles.aName}>{art.author.name}</span>
                  </div>
                  <div className={styles.arrowLink}>Read Article →</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.newsletterBanner}>
        <div className={styles.bannerContent}>
          <h3>Subscribe to the Architectural Bulletin</h3>
          <p>We deliver exclusive technical whitepapers and studio analysis directly to executive inboxes once per month. No spam.</p>
          <div className={styles.subscribeForm}>
            <input 
              type="email" 
              placeholder="Enter your professional executive email..." 
              className={styles.inputField} 
              disabled 
              title="Newsletter registration simulated for demo"
            />
            <button className={styles.subBtn}>Join Bulletin</button>
          </div>
        </div>
      </section>
    </div>
  );
}
