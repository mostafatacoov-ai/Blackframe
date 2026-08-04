import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "./article.module.css";
import { journalData } from "@/data/journal";

export async function generateStaticParams() {
  return journalData.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = journalData.find((a) => a.slug === slug);
  if (!article) return {};
  return {
    title: `${article.title} | Black Frame Journal`,
    description: article.excerpt,
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = journalData.find((a) => a.slug === slug);

  if (!article) {
    notFound();
  }

  // Find 2 suggested articles that are not the current one
  const moreArticles = journalData.filter((a) => a.slug !== article.slug).slice(0, 2);

  // Paragraphs are already stored as string[] in data model
  const paragraphs = article.content;

  return (
    <div className={styles.container}>
      <div className={styles.breadcrumb}>
        <Link href="/journal" className={styles.breadLink}>Thought Leadership Journal</Link>
        <span>/</span>
        <span className={styles.breadCategory}>{article.category}</span>
      </div>

      <article className={styles.article}>
        <header className={styles.header}>
          <span className="badge badge-cyan">{article.category}</span>
          <h1 className={styles.title}>{article.title}</h1>
          
          <div className={styles.metaRow}>
            <div className={styles.authorGroup}>
              <div className={styles.authorAvatar}>{article.author.avatar || "✍️"}</div>
              <div>
                <div className={styles.authorName}>{article.author.name}</div>
                <div className={styles.authorRole}>{article.author.role}</div>
              </div>
            </div>

            <div className={styles.timeGroup}>
              <span className={styles.date}>{article.date}</span>
              <span className={styles.dot}>•</span>
              <span className={styles.readTime}>{article.readTime}</span>
            </div>
          </div>
        </header>

        <div className={styles.heroImageWrap}>
          <div className={styles.heroIcon}>{article.imageIcon}</div>
        </div>

        <div className={styles.bodyContent}>
          <div className={styles.leadParagraph}>{article.excerpt}</div>
          
          {paragraphs.map((para, idx) => (
            <p key={idx} className={styles.paragraph}>{para}</p>
          ))}
        </div>

        <footer className={styles.articleFooter}>
          <div className={styles.tagsBox}>
            <span className={styles.tagTitle}>Indexed Keywords:</span>
            <div className={styles.tagGrid}>
              {article.tags.map((t, idx) => (
                <span key={idx} className={styles.tagBadge}>#{t}</span>
              ))}
            </div>
          </div>

          <div className={styles.authorBioCard}>
            <div className={styles.bioLeft}>
              <div className={styles.bigAvatar}>{article.author.avatar || "💡"}</div>
            </div>
            <div className={styles.bioRight}>
              <h3 className={styles.bioName}>{article.author.name}</h3>
              <p className={styles.bioRole}>{article.author.role}</p>
              <p className={styles.bioText}>
                Senior technical and executive voice at Black Frame, contributing directly to client architectural strategies and emerging technology research.
              </p>
            </div>
          </div>
        </footer>
      </article>

      {moreArticles.length > 0 && (
        <section className={styles.relatedSection}>
          <h2 className={styles.relatedHeading}>Further Research & Dissertations</h2>
          <div className={styles.relatedGrid}>
            {moreArticles.map((rel) => (
              <Link key={rel.slug} href={`/journal/${rel.slug}`} className={`${styles.relCard} glass-panel`}>
                <div className={styles.relVisual}>{rel.imageIcon}</div>
                <div className={styles.relInfo}>
                  <span className={styles.relCat}>{rel.category}</span>
                  <h3 className={styles.relTitle}>{rel.title}</h3>
                  <div className={styles.relMeta}>
                    <span>{rel.author.name}</span>
                    <span>•</span>
                    <span>{rel.readTime}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className={styles.backNav}>
        <Link href="/journal" className={styles.backLink}>← Back to All Journal Perspectives</Link>
      </div>
    </div>
  );
}
