import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import styles from "./services.module.css";
import { servicesData } from "@/data/services";

export const metadata: Metadata = {
  title: "Specialized Disciplines & Production Architecture",
  description: "Explore Black Frame's seven core service domains: Social Media Strategy, Custom Web & Apps, VFX, Unreal Engine Real-Time Worlds, Event Management, and Cinematic Production.",
};

export default function ServicesPage() {
  return (
    <div className={styles.container}>
      <header className={styles.hero}>
        <div className={styles.glow} />
        <span className="badge">Service Architecture</span>
        <h1 className={styles.title}>
          Seven Disciplines. <span className="accent-text-gradient">Unlimited Scope.</span>
        </h1>
        <p className={styles.subtitle}>
          Black Frame operates across seven premier service domains. Unlike traditional agencies that outsource complex production, our in-house engineering and VFX studios execute entirely under one integrated data architecture.
        </p>
      </header>

      <section className={styles.listSection}>
        {servicesData.map((service, idx) => (
          <div key={service.slug} className={`${styles.serviceCard} glass-panel`}>
            <div className={styles.cardHeader}>
              <div className={styles.numBadge}>0{idx + 1}</div>
              <div className={styles.iconTitle}>
                <span className={styles.icon}>{service.icon}</span>
                <span className="badge badge-cyan">{service.category}</span>
              </div>
            </div>

            <div className={styles.cardBody}>
              <h2 className={styles.serviceTitle}>
                <Link href={`/services/${service.slug}`} className={styles.titleLink}>
                  {service.title}
                </Link>
              </h2>
              <p className={styles.serviceDesc}>{service.fullDesc}</p>

              <div className={styles.techSection}>
                <div className={styles.techLabel}>Powered by Technologies:</div>
                <div className={styles.techPillGrid}>
                  {service.technologies.map((t, i) => (
                    <span key={i} className={styles.techPill}>{t}</span>
                  ))}
                </div>
              </div>

              <div className={styles.actionRow}>
                <Link href={`/services/${service.slug}`} className={styles.exploreBtn}>
                  <span>Inspect Capabilities & Workflow</span>
                  <span>→</span>
                </Link>
                <Link href={`/start-a-project?service=${service.slug}`} className={styles.bookBtn}>
                  Commission This Division
                </Link>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className={styles.ctaBanner}>
        <div className={styles.ctaContent}>
          <h2 className={styles.ctaTitle}>Need a Multi-Disciplinary Campaign?</h2>
          <p className={styles.ctaDesc}>
            Most of our global enterprise partners combine our Unreal Engine volume shoots with algorithmic social growth and custom Next.js application reveals.
          </p>
          <Link href="/start-a-project" className={styles.primaryButton}>
            Construct Your Integrated Brief →
          </Link>
        </div>
      </section>
    </div>
  );
}
