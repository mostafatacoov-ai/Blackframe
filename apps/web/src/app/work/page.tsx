import React from "react";
import type { Metadata } from "next";
import WorkGallery from "./WorkGallery";
import styles from "./work.module.css";
import { impactMetrics } from "@/data/work";

export const metadata: Metadata = {
  title: "Commercial Archive & Flagship Case Studies",
  description: "Browse Black Frame's proven Commercial Impact across cinematic VFX, Unreal Engine live experiences, enterprise Next.js engineering, and global brand events.",
};

export default function WorkPage() {
  return (
    <div className={styles.container}>
      <header className={styles.hero}>
        <span className="badge">Portfolio Archive</span>
        <h1 className={styles.title}>
          Proven <span className="accent-text-gradient">Commercial Impact</span>
        </h1>
        <p className={styles.subtitle}>
          We judge our engineering and artistic value solely by commercial resonance and cultural dominance. Below is our catalog of flagship deliveries across film, technology, and stage.
        </p>
      </header>

      <section className={styles.metricsBar}>
        {impactMetrics.map((m, idx) => (
          <div key={idx} className={styles.metricItem}>
            <span className={styles.val}>{m.value}</span>
            <span className={styles.lbl}>{m.label}</span>
          </div>
        ))}
      </section>

      <WorkGallery />
    </div>
  );
}
