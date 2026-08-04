import React from "react";
import Link from "next/link";
import styles from "./page.module.css";
import { servicesData } from "@/data/services";
import { workData, impactMetrics } from "@/data/work";

export default function Home() {
  const featuredWork = workData.slice(0, 3);

  return (
    <div className={styles.homeContainer}>
      {/* HERO SECTION */}
      <section className={styles.hero}>
        <div className={styles.heroGlowPrimary} />
        <div className={styles.heroGlowSecondary} />
        
        <div className={styles.heroContent}>
          <div className="animate-fade-up">
            <span className="badge" style={{ marginBottom: "1.5rem" }}>
              Unified Creative & Operational OS
            </span>
          </div>
          
          <h1 className={`${styles.title} animate-fade-up`}>
            Where <span className="accent-text-gradient">Creative</span> Meets Control.
          </h1>
          
          <p className={`${styles.subtitle} animate-fade-up`}>
            We engineer premium digital presences, cinematic VFX, Unreal Engine virtual worlds, and architectural web platforms for the world&apos;s most iconic brands. Driven by an intelligent internal operating infrastructure.
          </p>
          
          <div className={`${styles.ctaGroup} animate-fade-up`}>
            <Link href="/start-a-project" className={styles.primaryBtn}>
              <span>Start a Project</span>
              <span className={styles.btnIcon}>✦</span>
            </Link>
            <Link href="/work" className={styles.secondaryBtn}>
              Explore Case Studies
            </Link>
          </div>
        </div>
      </section>

      {/* IMPACT METRICS STRIP */}
      <section className={styles.metricsStrip}>
        <div className={styles.metricsGrid}>
          {impactMetrics.map((item, idx) => (
            <div key={idx} className={styles.metricCard}>
              <div className={styles.metricValue}>{item.value}</div>
              <div className={styles.metricLabel}>{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CORE DISCIPLINES SECTION */}
      <section className={styles.sectionContainer}>
        <div className={styles.sectionHeader}>
          <div className={styles.subtitleTag}>01 // What We Do</div>
          <h2 className={styles.sectionTitle}>
            Seven Disciplines. <span className="text-gradient">One Powerhouse.</span>
          </h2>
          <p className={styles.sectionDesc}>
            From algorithmic social growth to real-time Unreal Engine raytracing and custom cloud applications, our specialized production divisions operate seamlessly under a single architecture.
          </p>
        </div>

        <div className={styles.servicesGrid}>
          {servicesData.map((s) => (
            <Link key={s.slug} href={`/services/${s.slug}`} className={`${styles.serviceCard} glass-panel`}>
              <div className={styles.serviceHeader}>
                <span className={styles.serviceIcon}>{s.icon}</span>
                <span className="badge badge-cyan">{s.category}</span>
              </div>
              <h3 className={styles.serviceTitle}>{s.title}</h3>
              <p className={styles.serviceDesc}>{s.shortDesc}</p>
              <div className={styles.serviceLink}>
                <span>Explore Capabilities</span>
                <span>→</span>
              </div>
            </Link>
          ))}
        </div>

        <div className={styles.sectionFooter}>
          <Link href="/services" className={styles.exploreAllBtn}>
            View Detailed Architecture & Capabilities →
          </Link>
        </div>
      </section>

      {/* FEATURED WORK & CASE STUDIES */}
      <section className={styles.workSection}>
        <div className={styles.sectionContainer}>
          <div className={styles.sectionHeader}>
            <div className={styles.subtitleTag}>02 // Proven Impact</div>
            <h2 className={styles.sectionTitle}>
              Flagship <span className="accent-text-gradient">Case Studies</span>
            </h2>
            <p className={styles.sectionDesc}>
              We do not create prototypes or generic MVP shells. We deliver state-of-the-art commercial works engineered to captivate audiences and drive measurable revenue.
            </p>
          </div>

          <div className={styles.workGrid}>
            {featuredWork.map((work) => (
              <Link key={work.slug} href={`/work/${work.slug}`} className={`${styles.workCard} glass-panel`}>
                <div className={styles.workImageCover}>
                  <div className={styles.workImageIcon}>{work.mainImage}</div>
                  <div className={styles.workCategoryBadge}>{work.category}</div>
                </div>
                <div className={styles.workContent}>
                  <div className={styles.workClient}>{work.client} ({work.year})</div>
                  <h3 className={styles.workTitle}>{work.title}</h3>
                  <p className={styles.workSummary}>{work.heroSummary}</p>
                  
                  <div className={styles.workMetricsRow}>
                    {work.results.map((r, idx) => (
                      <div key={idx} className={styles.miniMetric}>
                        <span className={styles.miniMetricVal}>{r.metric}</span>
                        <span className={styles.miniMetricLbl}>{r.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className={styles.sectionFooter}>
            <Link href="/work" className={styles.exploreAllBtn}>
              Explore Full Archive & Portfolio (VFX, Web, Unreal, Events) →
            </Link>
          </div>
        </div>
      </section>

      {/* OPERATIONAL SUPERIORITY & OS SHOWCASE */}
      <section className={styles.operationalSection}>
        <div className={styles.sectionContainer}>
          <div className={styles.osGrid}>
            <div className={styles.osContent}>
              <span className="badge badge-cyan">Platform Superiority</span>
              <h2 className={styles.osTitle}>
                The End of Agency Chaos. Built on Our Own <span className="cyan-text-gradient">Operating OS</span>.
              </h2>
              <p className={styles.osText}>
                Why do most creative agencies deliver late and over budget? Because they rely on disconnected tools, fragmented communication, and improvised spreadsheets.
              </p>
              <p className={styles.osText}>
                Black Frame is different. We built our own unified operating system on Next.js, NestJS, and PostgreSQL. Every client engagement flows seamlessly across an unbroken data model:
              </p>
              
              <div className={styles.chainBox}>
                <div className={styles.chainItem}>Lead & Opportunity</div>
                <span className={styles.chainArrow}>→</span>
                <div className={styles.chainItem}>Proposal & Contract</div>
                <span className={styles.chainArrow}>→</span>
                <div className={styles.chainItem}>Milestone Delivery</div>
                <span className={styles.chainArrow}>→</span>
                <div className={styles.chainItem}>Client Approval Portal</div>
                <span className={styles.chainArrow}>→</span>
                <div className={styles.chainItem}>Automated Accounting</div>
              </div>
              
              <div className={styles.osActions}>
                <Link href="/about" className={styles.secondaryBtn}>
                  Discover Our Operational DNA
                </Link>
              </div>
            </div>

            <div className={`${styles.osVisual} glass-panel`}>
              <div className={styles.mockupTitleBar}>
                <span className={styles.dotRed} />
                <span className={styles.dotYellow} />
                <span className={styles.dotGreen} />
                <span className={styles.mockupTitleText}>blackframe://system-architecture/production-ledger</span>
              </div>
              <div className={styles.mockupBody}>
                <div className={styles.mockupCard}>
                  <div className={styles.mockupHeader}>ACTIVE PROJECT: Apex GT Hypercar Launch</div>
                  <div className={styles.mockupStatus}>STATUS: REAL-TIME SYNC • ON BUDGET (100%)</div>
                  <div className={styles.mockupBar}>
                    <div className={styles.mockupBarFill} style={{ width: "94%" }} />
                  </div>
                </div>

                <div className={styles.mockupSplit}>
                  <div className={styles.mockupMiniCard}>
                    <span className={styles.miniTitle}>CLIENT PORTAL APPROVALS</span>
                    <span className={styles.miniStat}>18 / 18 Signed Off ✓</span>
                  </div>
                  <div className={styles.mockupMiniCard}>
                    <span className={styles.miniTitle}>LED VOLUME ENGINE FPS</span>
                    <span className={styles.miniStat}>119.8 FPS (Lumen On)</span>
                  </div>
                </div>

                <div className={styles.mockupLog}>
                  <p><code>[AUDIT_LOG] 02:44 UTC</code> - Client signed off on Nebula Horizon EXR Shot #442 via Signed Tenant URL.</p>
                  <p><code>[AUTOMATION_ENGINE]</code> - Milestone milestone_vfx_phase_2 advanced. Reconciling balanced journal line to accounting ledger.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CLIENT TESTIMONIALS */}
      <section className={styles.testimonialsSection}>
        <div className={styles.sectionContainer}>
          <div className={styles.sectionHeader}>
            <div className={styles.subtitleTag}>03 // Client Authority</div>
            <h2 className={styles.sectionTitle}>
              Trusted by the Leaders of <span className="accent-text-gradient">Industry & Film</span>
            </h2>
          </div>

          <div className={styles.testimonialsGrid}>
            {workData.slice(0, 3).map((w, idx) => w.quote && (
              <div key={idx} className={`${styles.testimonialCard} glass-panel`}>
                <div className={styles.quoteMark}>&ldquo;</div>
                <p className={styles.quoteText}>{w.quote.text}</p>
                <div className={styles.authorInfo}>
                  <div className={styles.authorName}>{w.quote.author}</div>
                  <div className={styles.authorRole}>{w.quote.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className={styles.finalCtaSection}>
        <div className={styles.ctaBanner}>
          <h2 className={styles.ctaTitle}>
            Ready to Experience Absolute <span className="accent-text-gradient">Creative Precision</span>?
          </h2>
          <p className={styles.ctaDesc}>
            Initiate your project today through our intelligent client intake questionnaire or speak directly with our executive production leadership.
          </p>
          <div className={styles.ctaBtnGroup}>
            <Link href="/start-a-project" className={styles.primaryBtnLarge}>
              <span>Launch Your Project</span>
              <span>→</span>
            </Link>
            <Link href="/contact" className={styles.secondaryBtn}>
              Connect with Our Global Offices
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
