import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "./case-study.module.css";
import { workData } from "@/data/work";

export async function generateStaticParams() {
  return workData.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = workData.find((w) => w.slug === slug);
  if (!project) return {};
  return {
    title: `${project.title} | Black Frame Case Studies`,
    description: project.heroSummary,
  };
}

export default async function CaseStudyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = workData.find((w) => w.slug === slug);

  if (!project) {
    notFound();
  }

  return (
    <div className={styles.container}>
      <div className={styles.breadcrumb}>
        <Link href="/work" className={styles.breadLink}>Portfolio Archive</Link>
        <span>/</span>
        <span className={styles.breadCurrent}>{project.title}</span>
      </div>

      <header className={styles.header}>
        <div className={styles.metaBadgeGroup}>
          <span className="badge badge-cyan">{project.category}</span>
          <span className={styles.yearBadge}>{project.year} Release</span>
        </div>
        
        <h1 className={styles.title}>{project.title}</h1>
        <div className={styles.clientSubtitle}>Produced for: <strong className={styles.clientHighlight}>{project.client}</strong></div>
        <p className={styles.heroSummary}>{project.heroSummary}</p>
      </header>

      <div className={styles.visualHeroBanner}>
        <div className={styles.heroIcon}>{project.mainImage}</div>
      </div>

      <section className={styles.metricsBanner}>
        {project.results.map((res, idx) => (
          <div key={idx} className={styles.metricCard}>
            <div className={styles.mValue}>{res.metric}</div>
            <div className={styles.mLabel}>{res.label}</div>
          </div>
        ))}
      </section>

      <div className={styles.contentGrid}>
        <main className={styles.narrativeCol}>
          <div className={`${styles.sectionCard} glass-panel`}>
            <span className={styles.cardSectionTag}>Phase 01 // The Obstacle</span>
            <h2 className={styles.sectionTitle}>The Challenge</h2>
            <p className={styles.prose}>{project.challenge}</p>
          </div>

          <div className={`${styles.sectionCard} glass-panel`}>
            <span className={styles.cardSectionTag}>Phase 02 // Execution & Architecture</span>
            <h2 className={styles.sectionTitle}>Our Technical & Creative Solution</h2>
            <p className={styles.prose}>{project.solution}</p>
          </div>

          {project.quote && (
            <div className={styles.quoteBlock}>
              <div className={styles.qIcon}>“</div>
              <p className={styles.qText}>{project.quote.text}</p>
              <div className={styles.qAuthor}>
                <span className={styles.qName}>{project.quote.author}</span>
                <span className={styles.qRole}>{project.quote.role}</span>
              </div>
            </div>
          )}
        </main>

        <aside className={styles.specsSidebar}>
          <div className={`${styles.specPanel} glass-panel`}>
            <h3 className={styles.specTitle}>Project Deliverables</h3>
            <ul className={styles.deliverableList}>
              {project.deliverables.map((d, i) => (
                <li key={i} className={styles.dItem}>
                  <span className={styles.dBullet}>✦</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>

            <div className={styles.specFooter}>
              <h4 className={styles.footerTitle}>Require Similar Execution?</h4>
              <p className={styles.footerDesc}>Our production teams can replicate this architecture for your brand.</p>
              <Link href={`/start-a-project?ref=${project.slug}`} className={styles.inquireBtn}>
                Commission Similar Work →
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <div className={styles.backNav}>
        <Link href="/work" className={styles.backLink}>← Return to Complete Case Study Archive</Link>
      </div>
    </div>
  );
}
