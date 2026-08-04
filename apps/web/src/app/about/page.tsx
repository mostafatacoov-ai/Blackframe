import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "Brand Origin & Architectural Philosophy",
  description: "Learn why Black Frame was founded to replace fragmented advertising agencies with a unified, real-time production and algorithmic strategy superpower.",
};

export default function AboutPage() {
  const tenets = [
    {
      num: "01",
      title: "Uncompromising In-House Execution",
      desc: "We do not white-label external vendors. When you engage Black Frame, the same software engineers building our custom Next.js pipelines sit alongside the Unreal Engine technical directors rendering your visual effects.",
    },
    {
      num: "02",
      title: "Algorithmic & Mathematical Truth",
      desc: "Creative conjecture is dead. We anchor our strategic storytelling in predictive algorithmic analytics, ensuring every social initiative and interactive drop engineered by our team achieves viral engagement velocity.",
    },
    {
      num: "03",
      title: "Real-Time Visual Dominance",
      desc: "We leverage Hollywood-grade virtual production and real-time volumetric engines. By removing traditional render-time friction, we iterate with clients live on set at blazing 60 frames per second.",
    },
  ];

  const milestones = [
    { year: "2018", title: "Inception in the Darkroom", desc: "Founded as a specialized high-end motion graphics and color grading boutique by executive directors frustrated with traditional ad agency inefficiency." },
    { year: "2020", title: "Unreal Engine Volume Expansion", desc: "Built our first proprietary LED volumetric soundstage for virtual production during global filming shutdowns, revolutionizing digital commercial shoots." },
    { year: "2022", title: "Web & Interactive Engineering Integration", desc: "Expanded core offerings to full-stack Next.js enterprise web development, connecting brand storytelling directly to immersive web3 and e-commerce conversion engines." },
    { year: "2024", title: "Global Architectural Superpower", desc: "Rebranded as Black Frame: a singular multi-disciplinary production house managing campaigns across North America, Europe, and the Middle East." },
  ];

  return (
    <div className={styles.container}>
      <header className={styles.hero}>
        <span className="badge">Our Ethos & Origin</span>
        <h1 className={styles.title}>
          Engineered to Defy <span className="accent-text-gradient">Ordinary Agency Limits.</span>
        </h1>
        <p className={styles.subtitle}>
          Black Frame is an anti-agency production powerhouse. We merged cinematic visual arts, live volumetric stages, and enterprise software engineering into a single uncompromising operational entity.
        </p>
      </header>

      <section className={styles.manifestoSection}>
        <div className={`${styles.manifestoCard} glass-panel`}>
          <div className={styles.manifestoLeft}>
            <span className={styles.tag}>The Manifesto</span>
            <h2 className={styles.mHeading}>Why Traditional Agencies are Obsolete</h2>
          </div>
          <div className={styles.manifestoRight}>
            <p className={styles.bodyText}>
              For decades, global enterprise brands were forced to assemble fragile coalitions of disparate vendors: creative agencies for copywriting, separate software firms for web development, external VFX houses for 3D simulation, and isolated social media managers.
            </p>
            <p className={styles.bodyText}>
              The result was endless friction, diluted creative vision, and runaway budgets. <strong>Black Frame was forged as the antidote.</strong> Under one roof, we execute complex real-time interactive experiences where web code and cinema converge seamlessly.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.tenetsSection}>
        <h2 className={styles.sectionTitle}>The Three Pillars of Black Frame</h2>
        <div className={styles.tenetsGrid}>
          {tenets.map((t) => (
            <div key={t.num} className={`${styles.tenetCard} glass-panel`}>
              <div className={styles.num}>{t.num}</div>
              <h3 className={styles.tTitle}>{t.title}</h3>
              <p className={styles.tDesc}>{t.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.timelineSection}>
        <h2 className={styles.sectionTitle}>Evolutionary Milestones</h2>
        <div className={styles.timeline}>
          {milestones.map((m, i) => (
            <div key={i} className={styles.timelineItem}>
              <div className={styles.timeMarker}>
                <div className={styles.circle} />
                {i !== milestones.length - 1 && <div className={styles.line} />}
              </div>
              <div className={`${styles.timeContent} glass-panel`}>
                <span className={styles.year}>{m.year}</span>
                <h3 className={styles.mTitle}>{m.title}</h3>
                <p className={styles.mDesc}>{m.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.teamCta}>
        <div className={styles.ctaCard}>
          <h2>Meet the Architects of Our Success</h2>
          <p>Explore our roster of executive directors, VFX technologists, and software specialists driving every Black Frame production.</p>
          <Link href="/team" className={styles.ctaButton}>
            Inspect Leadership Roster →
          </Link>
        </div>
      </section>
    </div>
  );
}
