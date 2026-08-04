import React, { Suspense } from "react";
import type { Metadata } from "next";
import ProjectQuestionnaire from "./ProjectQuestionnaire";
import styles from "./questionnaire.module.css";

export const metadata: Metadata = {
  title: "Commission a Project | Executive Questionnaire",
  description: "Initiate an integrated campaign with Black Frame across VFX, Unreal Engine live sets, custom Next.js engineering, and strategic social growth.",
};

export default function StartProjectPage() {
  return (
    <div className={styles.container}>
      <header className={styles.hero}>
        <span className="badge badge-cyan">Client Onboarding Portal</span>
        <h1 className={styles.title}>
          Construct Your <span className="accent-text-gradient">Production Brief.</span>
        </h1>
        <p className={styles.subtitle}>
          This confidential interactive questionnaire enables our executive producers to formulate preliminary technical specifications and architectural scope prior to our discovery summit.
        </p>
      </header>

      <Suspense fallback={<div className={styles.loadingBox}>Loading Interactive Portal...</div>}>
        <ProjectQuestionnaire />
      </Suspense>
    </div>
  );
}
