"use client";

import React, { useState } from "react";
import styles from "./contact.module.css";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "General Production Inquiry",
    message: "",
  });

  const offices = [
    { city: "New York (HQ)", address: "450 W 33rd St, Manhattan, NY 10001", type: "Volumetric Studio & Engineering" },
    { city: "London", address: "18 Soho Square, London W1D 3QL", type: "European VFX & Production" },
    { city: "Dubai", address: "DIFC Gate Avenue, North Zone, Dubai", type: "Middle East Enterprise Hub" },
    { city: "Tokyo", address: "Roppongi Hills Mori Tower, Minato City, Tokyo", type: "Asia-Pacific Technology Labs" },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setSubmitted(true);
  };

  return (
    <div className={styles.container}>
      <header className={styles.hero}>
        <span className="badge">Global Communications</span>
        <h1 className={styles.title}>
          Initiate <span className="accent-text-gradient">Dialogue.</span>
        </h1>
        <p className={styles.subtitle}>
          Connect directly with our international studio offices, press relations desk, or technical partnership coordinators.
        </p>
      </header>

      <div className={styles.grid}>
        <div className={styles.formCol}>
          <div className={`${styles.formBox} glass-panel`}>
            <h2 className={styles.formTitle}>General Communications & Press</h2>
            <p className={styles.formDesc}>
              For project commissions, please utilize our <a href="/start-a-project" className={styles.inlink}>Interactive Project Questionnaire</a> for accelerated routing. For general inquiries, submit below:
            </p>

            {submitted ? (
              <div className={styles.successMessage}>
                <div className={styles.successIcon}>✓</div>
                <h3>Transmission Received</h3>
                <p>
                  Thank you, <strong>{formData.name}</strong>. Your inquiry has been routed to our global communications operations. We respond within 12 business hours.
                </p>
                <button 
                  onClick={() => setSubmitted(false)} 
                  className={styles.resetBtn}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="name">Your Name / Title *</label>
                  <input
                    id="name"
                    type="text"
                    required
                    placeholder="e.g. Elena Vance, VP of Brand"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={styles.input}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="email">Executive Corporate Email *</label>
                  <input
                    id="email"
                    type="email"
                    required
                    placeholder="elena@enterprise-brand.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={styles.input}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="subject">Department Routing *</label>
                  <select
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className={styles.select}
                  >
                    <option value="General Production Inquiry">General Production & Agency Inquiries</option>
                    <option value="Press & Media Relations">Press & Media Relations Desk</option>
                    <option value="Strategic Partnerships">Strategic Technology Partnerships</option>
                    <option value="Executive Careers & Residencies">Executive Careers & Specialist Residencies</option>
                  </select>
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="message">Message Transmission *</label>
                  <textarea
                    id="message"
                    required
                    rows={5}
                    placeholder="Detail your operational inquiry or discussion agenda..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className={styles.textarea}
                  />
                </div>

                <button type="submit" className={styles.submitBtn}>
                  Transmit Message →
                </button>
              </form>
            )}
          </div>
        </div>

        <div className={styles.officesCol}>
          <h2 className={styles.officesTitle}>Global Studio Architecture</h2>
          <div className={styles.officesGrid}>
            {offices.map((off, idx) => (
              <div key={idx} className={`${styles.officeCard} glass-panel`}>
                <span className={styles.officeType}>{off.type}</span>
                <h3 className={styles.officeCity}>{off.city}</h3>
                <p className={styles.officeAddress}>{off.address}</p>
              </div>
            ))}
          </div>

          <div className={`${styles.directMailBox} glass-panel`}>
            <h3 className={styles.dmTitle}>Direct Mailboxes</h3>
            <div className={styles.dmRow}>
              <span className={styles.dmLabel}>Executive Production:</span>
              <a href="mailto:producers@blackframe.studio" className={styles.dmMail}>producers@blackframe.studio</a>
            </div>
            <div className={styles.dmRow}>
              <span className={styles.dmLabel}>Press & Syndicated News:</span>
              <a href="mailto:press@blackframe.studio" className={styles.dmMail}>press@blackframe.studio</a>
            </div>
            <div className={styles.dmRow}>
              <span className={styles.dmLabel}>Talent & Engineering:</span>
              <a href="mailto:careers@blackframe.studio" className={styles.dmMail}>careers@blackframe.studio</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
