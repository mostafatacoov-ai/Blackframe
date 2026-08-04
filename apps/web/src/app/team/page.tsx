import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import styles from "./team.module.css";
import { teamData } from "@/data/team";

export const metadata: Metadata = {
  title: "Executive Board & Production Specialists | Black Frame",
  description: "Meet the executive directors, software architects, Unreal Engine engineers, and VFX producers behind Black Frame's integrated agency operating infrastructure.",
};

export default function TeamPage() {
  const executives = teamData.filter((m) => m.department === "Executive Leadership" || m.department === "Creative & VFX" || m.department === "Software Engineering");
  const specialists = teamData.filter((m) => !executives.includes(m));

  return (
    <div className={styles.container}>
      <header className={styles.hero}>
        <span className="badge">Our Syndicate</span>
        <h1 className={styles.title}>
          Architects of the <span className="accent-text-gradient">Extraordinary.</span>
        </h1>
        <p className={styles.subtitle}>
          We have abolished the bloated agency hierarchy. Every partner client operates directly with senior executive directors, elite software architects, and veteran VFX supervisors.
        </p>
      </header>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <span className="badge badge-cyan">Executive Board & Leads</span>
          <h2 className={styles.groupTitle}>Production Leadership</h2>
        </div>
        
        <div className={styles.execGrid}>
          {executives.map((member) => (
            <div key={member.id} className={`${styles.card} glass-panel`}>
              <div className={styles.avatarBox}>
                <div className={styles.avatarIcon}>{member.avatarIcon}</div>
                <div className={styles.deptBadge}>{member.department}</div>
              </div>

              <div className={styles.info}>
                <div className={styles.nameRole}>
                  <h3 className={styles.name}>{member.name}</h3>
                  <span className={styles.role}>{member.role}</span>
                </div>

                <p className={styles.bio}>{member.bio}</p>

                {member.featuredWork && (
                  <blockquote className={styles.quote}>
                    <strong>Featured Impact:</strong> {member.featuredWork}
                  </blockquote>
                )}

                <div className={styles.footer}>
                  <div className={styles.tags}>
                    {member.expertise.map((t, i) => (
                      <span key={i} className={styles.tagPill}>{t}</span>
                    ))}
                  </div>
                  {member.linkedin ? (
                    <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className={styles.linkedinBtn}>
                      LinkedIn ↗
                    </a>
                  ) : (
                    <span className={styles.linkedinBtn} style={{ opacity: 0.6, cursor: "default" }}>
                      Verified Partner ✦
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <span className="badge">Engineering & Studio Crafts</span>
          <h2 className={styles.groupTitle}>Specialists & Technical Directors</h2>
        </div>
        
        <div className={styles.specGrid}>
          {specialists.map((member) => (
            <div key={member.id} className={`${styles.specCard} glass-panel`}>
              <div className={styles.specHeader}>
                <span className={styles.specAvatar}>{member.avatarIcon}</span>
                <div className={styles.specTitles}>
                  <h3 className={styles.specName}>{member.name}</h3>
                  <span className={styles.specRole}>{member.role}</span>
                </div>
              </div>
              <p className={styles.specBio}>{member.bio}</p>
              <div className={styles.specTags}>
                {member.expertise.map((t, i) => (
                  <span key={i} className={styles.specTagPill}>{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.joinSection}>
        <div className={styles.joinCard}>
          <h3>Are You an Uncommon Creative Specialist or Engineer?</h3>
          <p>We are continually scouting elite Next.js developers, Unreal Engine environment builders, and strategic visionaries.</p>
          <Link href="/contact" className={styles.applyBtn}>
            Inquire About Open Residencies →
          </Link>
        </div>
      </section>
    </div>
  );
}
