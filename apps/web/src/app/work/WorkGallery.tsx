"use client";

import React, { useState } from "react";
import Link from "next/link";
import styles from "./work.module.css";
import { workData, CaseStudy } from "@/data/work";

export default function WorkGallery() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = ["All", "VFX", "Web", "Unreal Engine", "Events", "Media"];

  const filteredWork = selectedCategory === "All" 
    ? workData 
    : workData.filter((item: CaseStudy) => item.category === selectedCategory);

  return (
    <section className={styles.gallerySection}>
      <div className={styles.filterBar}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`${styles.filterBtn} ${selectedCategory === cat ? styles.activeBtn : ""}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className={styles.grid}>
        {filteredWork.map((work) => (
          <Link key={work.slug} href={`/work/${work.slug}`} className={`${styles.card} glass-panel`}>
            <div className={styles.imageWrap}>
              <div className={styles.iconDisplay}>{work.mainImage}</div>
              <div className={styles.catTag}>{work.category}</div>
            </div>

            <div className={styles.info}>
              <div className={styles.metaRow}>
                <span className={styles.clientText}>{work.client}</span>
                <span className={styles.yearText}>{work.year}</span>
              </div>

              <h3 className={styles.cardTitle}>{work.title}</h3>
              <p className={styles.cardExcerpt}>{work.heroSummary}</p>

              <div className={styles.metricsBox}>
                {work.results.map((r, i) => (
                  <div key={i} className={styles.miniMetric}>
                    <span className={styles.mVal}>{r.metric}</span>
                    <span className={styles.mLbl}>{r.label}</span>
                  </div>
                ))}
              </div>

              <div className={styles.readMore}>
                <span>Examine Case Study & Architecture</span>
                <span>→</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filteredWork.length === 0 && (
        <div className={styles.emptyState}>
          <p>No archived projects in this division found.</p>
        </div>
      )}

      <div className={styles.bottomCta}>
        <div className={styles.ctaBox}>
          <h3>Ready to Become Our Next Flagship Success?</h3>
          <p>We take on a select number of enterprise engagements per quarter to ensure uncompromising focus and executive oversight.</p>
          <Link href="/start-a-project" className={styles.actionButton}>
            Submit a Brief to Our Producers →
          </Link>
        </div>
      </div>
    </section>
  );
}
