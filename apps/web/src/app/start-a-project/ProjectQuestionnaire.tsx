"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import styles from "./questionnaire.module.css";

const servicesList = [
  { id: "vfx", title: "Cinematic VFX & CG Simulation", desc: "Hollywood-grade CGI, destruction physics, and digital environments." },
  { id: "unreal-engine", title: "Unreal Engine Volumetric Stage", desc: "Real-time ICVFX LED shoots without post-production render delays." },
  { id: "web-development", title: "Enterprise Next.js Web & Apps", desc: "High-conversion web applications, interactive 3DWebGL, and custom backend APIs." },
  { id: "social-media", title: "Algorithmic Social Media Strategy", desc: "Predictive viral hooks, platform dominance, and data analytics." },
  { id: "events", title: "Global Architectural Events & Activations", desc: "Immersive physical installations, projection mapping, and press summits." },
  { id: "media-production", title: "Full-Scale Cinematic Film Production", desc: "Executive commercial directing, Arri Alexa camera teams, and lighting sets." },
  { id: "branding", title: "Brand DNA & Visual Systems", desc: "Corporate identity manuals, motion typography, and design systems." },
];

const timelinesList = [
  { id: "immediate", title: "Immediate Acceleration (< 30 Days)", subtitle: "Requires dedicated priority engineering pool" },
  { id: "quarterly", title: "Upcoming Fiscal Quarter (30 - 90 Days)", subtitle: "Standard multi-disciplinary campaign setup" },
  { id: "long-term", title: "Long-Term Roadmaps (6+ Months)", subtitle: "Enterprise multi-stage product or film slate" },
  { id: "flexible", title: "Flexible / Post-Discovery Determination", subtitle: "Dependent on technical specification analysis" },
];

const budgetsList = [
  { id: "50-150", title: "$50,000 – $150,000 USD", label: "Focused Single-Discipline Execution" },
  { id: "150-350", title: "$150,000 – $350,000 USD", label: "Integrated Multi-Discipline Campaign" },
  { id: "500+", title: "$500,000+ USD", label: "Major Enterprise Architectural Rollout" },
  { id: "aor", title: "Annual Agency of Record (AOR) Retainer", label: "Uncompromised Year-Round Studio Access" },
];

export default function ProjectQuestionnaire() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState<number>(1);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [selectedServices, setSelectedServices] = useState<string[]>(() => {
    const serviceParam = searchParams?.get("service") || searchParams?.get("ref");
    return serviceParam ? [serviceParam] : [];
  });
  const [timeline, setTimeline] = useState<string>("quarterly");
  const [budget, setBudget] = useState<string>("150-350");
  const [clientDetails, setClientDetails] = useState({
    fullName: "",
    title: "",
    company: "",
    email: "",
    phone: "",
    objectives: "",
    ndaRequired: true,
  });

  const toggleService = (id: string) => {
    setSelectedServices((prev) => 
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const nextStep = () => {
    if (step < 4) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientDetails.fullName || !clientDetails.email || !clientDetails.company) return;
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <div className={styles.successWrapper}>
        <div className={`${styles.successCard} glass-panel`}>
          <div className={styles.animationGlow} />
          <div className={styles.checkmarkWrap}>
            <div className={styles.checkIcon}>✦</div>
          </div>
          <h2 className={styles.successTitle}>Dossier Encrypted & Transmitted</h2>
          <p className={styles.successSub}>
            Your interactive brief has been successfully locked and forwarded directly to Black Frame’s Executive Board and Technical Production leads.
          </p>

          <div className={styles.previewBox}>
            <div className={styles.previewHeader}>
              <span>Confidential Submission Preview</span>
              <span className="badge badge-cyan">Status: Under Executive Review</span>
            </div>

            <div className={styles.previewGrid}>
              <div className={styles.previewItem}>
                <span className={styles.pLabel}>Client Executive:</span>
                <span className={styles.pValue}>{clientDetails.fullName} ({clientDetails.title || "Executive Lead"})</span>
              </div>
              <div className={styles.previewItem}>
                <span className={styles.pLabel}>Enterprise Entity:</span>
                <span className={styles.pValue}>{clientDetails.company}</span>
              </div>
              <div className={styles.previewItem}>
                <span className={styles.pLabel}>Target Budget Allocation:</span>
                <span className={styles.pValue}>
                  {budgetsList.find((b) => b.id === budget)?.title || budget}
                </span>
              </div>
              <div className={styles.previewItem}>
                <span className={styles.pLabel}>Target Timeline:</span>
                <span className={styles.pValue}>
                  {timelinesList.find((t) => t.id === timeline)?.title || timeline}
                </span>
              </div>
              <div className={styles.previewItemFull}>
                <span className={styles.pLabel}>Selected Production Disciplines:</span>
                <div className={styles.pPills}>
                  {selectedServices.length === 0 && <span className={styles.pPill}>Comprehensive Audit</span>}
                  {selectedServices.map((sid) => (
                    <span key={sid} className={styles.pPill}>
                      {servicesList.find((s) => s.id === sid)?.title || sid}
                    </span>
                  ))}
                </div>
              </div>
              {clientDetails.objectives && (
                <div className={styles.previewItemFull}>
                  <span className={styles.pLabel}>Strategic Objectives:</span>
                  <p className={styles.pNotes}>{clientDetails.objectives}</p>
                </div>
              )}
            </div>
          </div>

          <div className={styles.nextStepsBox}>
            <h3>What Happens Next?</h3>
            <ol className={styles.stepsList}>
              <li><strong>Within 6 Hours:</strong> Our Technical Director reviews discipline resource availability.</li>
              <li><strong>Within 24 Hours:</strong> You receive an encrypted scheduling link for your customized Discovery Summit.</li>
              <li><strong>At Summit:</strong> We present preliminary architectural scopes and real-time volumetric options.</li>
            </ol>
          </div>

          <button onClick={() => { setIsSubmitted(false); setStep(1); }} className={styles.newBriefBtn}>
            Construct Another Brief
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.questionnaireContainer}>
      <div className={styles.progressBar}>
        {[1, 2, 3, 4].map((num) => (
          <div 
            key={num} 
            className={`${styles.progressItem} ${num === step ? styles.currentStep : ""} ${num < step ? styles.completedStep : ""}`}
            onClick={() => { if (num < step) setStep(num); }}
          >
            <div className={styles.stepCircle}>{num < step ? "✓" : `0${num}`}</div>
            <div className={styles.stepLabel}>
              {num === 1 && "Disciplines"}
              {num === 2 && "Timeline"}
              {num === 3 && "Investment"}
              {num === 4 && "Credentials"}
            </div>
            {num !== 4 && <div className={styles.stepLine} />}
          </div>
        ))}
      </div>

      <div className={`${styles.formPanel} glass-panel`}>
        {/* STEP 1: SERVICES */}
        {step === 1 && (
          <div className={styles.stepContent}>
            <div className={styles.stepHeading}>
              <h2>Phase 01: Select Technical & Creative Disciplines</h2>
              <p>Check all capabilities required for your multi-disciplinary campaign architecture.</p>
            </div>

            <div className={styles.selectionGrid}>
              {servicesList.map((srv) => {
                const isSelected = selectedServices.includes(srv.id);
                return (
                  <div
                    key={srv.id}
                    onClick={() => toggleService(srv.id)}
                    className={`${styles.tile} ${isSelected ? styles.tileActive : ""}`}
                  >
                    <div className={styles.tileCheck}>{isSelected ? "✓" : "+"}</div>
                    <div>
                      <h3 className={styles.tileTitle}>{srv.title}</h3>
                      <p className={styles.tileDesc}>{srv.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={styles.stepActions}>
              <span className={styles.selectionSummary}>
                {selectedServices.length} discipline{selectedServices.length !== 1 ? "s" : ""} selected
              </span>
              <button onClick={nextStep} className={styles.primaryNextBtn}>
                Confirm Disciplines & Proceed →
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: TIMELINE */}
        {step === 2 && (
          <div className={styles.stepContent}>
            <div className={styles.stepHeading}>
              <h2>Phase 02: Define Production Velocity & Timeline</h2>
              <p>When do you target launching this architectural initiative?</p>
            </div>

            <div className={styles.radioGrid}>
              {timelinesList.map((tl) => {
                const isSelected = timeline === tl.id;
                return (
                  <div
                    key={tl.id}
                    onClick={() => setTimeline(tl.id)}
                    className={`${styles.radioTile} ${isSelected ? styles.radioTileActive : ""}`}
                  >
                    <div className={styles.radioCircle}>{isSelected && <div className={styles.radioDot} />}</div>
                    <div>
                      <h3 className={styles.radioTitle}>{tl.title}</h3>
                      <span className={styles.radioSub}>{tl.subtitle}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={styles.stepActionsDual}>
              <button onClick={prevStep} className={styles.backButton}>← Previous Phase</button>
              <button onClick={nextStep} className={styles.primaryNextBtn}>Confirm Timeline & Proceed →</button>
            </div>
          </div>
        )}

        {/* STEP 3: BUDGET */}
        {step === 3 && (
          <div className={styles.stepContent}>
            <div className={styles.stepHeading}>
              <h2>Phase 03: Investment Allocation & Scope</h2>
              <p>Indicative budgetary framing ensures we formulate appropriate production tiers and volume days.</p>
            </div>

            <div className={styles.radioGrid}>
              {budgetsList.map((b) => {
                const isSelected = budget === b.id;
                return (
                  <div
                    key={b.id}
                    onClick={() => setBudget(b.id)}
                    className={`${styles.radioTile} ${isSelected ? styles.radioTileActive : ""}`}
                  >
                    <div className={styles.radioCircle}>{isSelected && <div className={styles.radioDot} />}</div>
                    <div>
                      <h3 className={styles.radioTitle}>{b.title}</h3>
                      <span className={styles.radioSub}>{b.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={styles.stepActionsDual}>
              <button onClick={prevStep} className={styles.backButton}>← Previous Phase</button>
              <button onClick={nextStep} className={styles.primaryNextBtn}>Confirm Investment & Proceed →</button>
            </div>
          </div>
        )}

        {/* STEP 4: CREDENTIALS */}
        {step === 4 && (
          <form onSubmit={handleFinalSubmit} className={styles.stepContent}>
            <div className={styles.stepHeading}>
              <h2>Phase 04: Executive Credentials & Brief Details</h2>
              <p>Provide your contact specifics to encrypt and transmit this dossier to leadership.</p>
            </div>

            <div className={styles.fieldsGrid}>
              <div className={styles.formRow2}>
                <div className={styles.fGroup}>
                  <label htmlFor="fullName">Full Name *</label>
                  <input
                    id="fullName"
                    required
                    type="text"
                    placeholder="e.g. Marcus Thorne"
                    value={clientDetails.fullName}
                    onChange={(e) => setClientDetails({ ...clientDetails, fullName: e.target.value })}
                    className={styles.input}
                  />
                </div>
                <div className={styles.fGroup}>
                  <label htmlFor="title">Executive Role / Title</label>
                  <input
                    id="title"
                    type="text"
                    placeholder="e.g. Global Head of Digital Architecture"
                    value={clientDetails.title}
                    onChange={(e) => setClientDetails({ ...clientDetails, title: e.target.value })}
                    className={styles.input}
                  />
                </div>
              </div>

              <div className={styles.formRow2}>
                <div className={styles.fGroup}>
                  <label htmlFor="company">Enterprise Entity / Company *</label>
                  <input
                    id="company"
                    required
                    type="text"
                    placeholder="e.g. Apex Global Industries"
                    value={clientDetails.company}
                    onChange={(e) => setClientDetails({ ...clientDetails, company: e.target.value })}
                    className={styles.input}
                  />
                </div>
                <div className={styles.fGroup}>
                  <label htmlFor="email">Corporate Executive Email *</label>
                  <input
                    id="email"
                    required
                    type="email"
                    placeholder="m.thorne@apex-global.com"
                    value={clientDetails.email}
                    onChange={(e) => setClientDetails({ ...clientDetails, email: e.target.value })}
                    className={styles.input}
                  />
                </div>
              </div>

              <div className={styles.fGroup}>
                <label htmlFor="objectives">Executive Summary of Strategic Objectives (Optional)</label>
                <textarea
                  id="objectives"
                  rows={4}
                  placeholder="Summarize key creative bottlenecks, competitive targets, or specific deliverables required..."
                  value={clientDetails.objectives}
                  onChange={(e) => setClientDetails({ ...clientDetails, objectives: e.target.value })}
                  className={styles.textarea}
                />
              </div>

              <div className={styles.checkboxRow}>
                <input
                  id="nda"
                  type="checkbox"
                  checked={clientDetails.ndaRequired}
                  onChange={(e) => setClientDetails({ ...clientDetails, ndaRequired: e.target.checked })}
                  className={styles.checkbox}
                />
                <label htmlFor="nda" className={styles.chkLabel}>
                  <strong>Request Mutual NDA Protection:</strong> Ensure all brief specifics fall under Black Frame&apos;s default Master Non-Disclosure protocol prior to discovery summit.
                </label>
              </div>
            </div>

            <div className={styles.stepActionsDual}>
              <button type="button" onClick={prevStep} className={styles.backButton}>← Previous Phase</button>
              <button type="submit" className={styles.submitFinalBtn}>
                Encrypt & Transmit Brief to Producers →
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
