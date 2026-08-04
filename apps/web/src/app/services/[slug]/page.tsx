import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "./service-detail.module.css";
import { servicesData } from "@/data/services";
import { workData } from "@/data/work";

export async function generateStaticParams() {
  return servicesData.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = servicesData.find((s) => s.slug === slug);
  if (!service) return {};
  return {
    title: `${service.title} | Black Frame Disciplines`,
    description: service.shortDesc,
  };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = servicesData.find((s) => s.slug === slug);

  if (!service) {
    notFound();
  }

  // Find related work case studies
  const relatedWork = workData.filter(w => {
    if (service.slug === "vfx" || service.slug === "post-production") return w.category === "VFX";
    if (service.slug === "unreal-engine") return w.category === "Unreal Engine";
    if (service.slug === "web-development") return w.category === "Web";
    if (service.slug === "events") return w.category === "Events";
    if (service.slug === "media-production") return w.category === "Media";
    return true;
  }).slice(0, 2);

  return (
    <div className={styles.container}>
      <div className={styles.breadcrumb}>
        <Link href="/services" className={styles.breadLink}>Services Architecture</Link>
        <span>/</span>
        <span className={styles.breadCurrent}>{service.title}</span>
      </div>

      <header className={styles.header}>
        <div className={styles.headerMeta}>
          <span className={styles.icon}>{service.icon}</span>
          <span className="badge badge-cyan">{service.category}</span>
        </div>
        <h1 className={styles.title}>{service.title}</h1>
        <p className={styles.subtitle}>{service.shortDesc}</p>
      </header>

      <div className={styles.mainGrid}>
        <div className={styles.contentCol}>
          <div className={`${styles.sectionBlock} glass-panel`}>
            <h2 className={styles.sectionTitle}>Discipline Overview</h2>
            <p className={styles.bodyText}>{service.fullDesc}</p>
          </div>

          <div className={styles.workflowSection}>
            <div className={styles.sectionHeader}>
              <span className="badge">Execution Methodology</span>
              <h2 className={styles.sectionTitle}>4-Phase Production Pipeline</h2>
            </div>

            <div className={styles.stepsGrid}>
              {service.workflowSteps.map((ws, idx) => (
                <div key={idx} className={`${styles.stepCard} glass-panel`}>
                  <div className={styles.stepNum}>Phase 0{idx + 1}</div>
                  <h3 className={styles.stepTitle}>{ws.step}</h3>
                  <p className={styles.stepDesc}>{ws.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className={styles.sidebarCol}>
          <div className={`${styles.specsBox} glass-panel`}>
            <h3 className={styles.boxTitle}>Core Capabilities</h3>
            <ul className={styles.featureList}>
              {service.features.map((f, idx) => (
                <li key={idx} className={styles.featureItem}>
                  <span className={styles.check}>✓</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <h3 className={styles.boxTitle} style={{ marginTop: "2.5rem" }}>Standard Deliverables</h3>
            <ul className={styles.deliverablesList}>
              {service.deliverables.map((d, idx) => (
                <li key={idx} className={styles.deliverableItem}>
                  <span className={styles.bullet}>■</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>

            <h3 className={styles.boxTitle} style={{ marginTop: "2.5rem" }}>Technology Infrastructure</h3>
            <div className={styles.techGrid}>
              {service.technologies.map((t, idx) => (
                <span key={idx} className={styles.techBadge}>{t}</span>
              ))}
            </div>

            <div className={styles.sidebarCta}>
              <Link href={`/start-a-project?service=${service.slug}`} className={styles.primaryBtn}>
                Commission {service.category} →
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {relatedWork.length > 0 && (
        <section className={styles.relatedSection}>
          <h2 className={styles.relatedTitle}>Proven Impact in this Discipline</h2>
          <div className={styles.workGrid}>
            {relatedWork.map((w) => (
              <Link key={w.slug} href={`/work/${w.slug}`} className={`${styles.workCard} glass-panel`}>
                <div className={styles.workCover}>
                  <span className={styles.workIcon}>{w.mainImage}</span>
                </div>
                <div className={styles.workInfo}>
                  <div className={styles.workClient}>{w.client}</div>
                  <h3 className={styles.workTitle}>{w.title}</h3>
                  <p className={styles.workExcerpt}>{w.heroSummary}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
