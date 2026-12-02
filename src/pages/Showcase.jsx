import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import './Showcase.css';

const StatCard = ({ value, label, delay }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6, delay }}
    className="stat-card"
  >
    <span className="stat-value">{value}</span>
    <span className="stat-label">{label}</span>
  </motion.div>
);

const AuditItem = ({ icon, title, description, delay }) => (
  <motion.div 
    initial={{ opacity: 0, x: -20 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6, delay }}
    className="audit-item"
  >
    <div className="audit-icon">
      {icon}
    </div>
    <div className="audit-content">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  </motion.div>
);

const Showcase = () => {
  const assetsChanges = [
    { name: 'Hero Image', before: '13.1 MB', after: '150 KB', saving: '98.9%' },
    { name: 'Home Section 1', before: '6.4 MB', after: '152 KB', saving: '97.6%' },
    { name: 'About Page Hero', before: '9.0 MB', after: '99 KB', saving: '98.9%' },
    { name: 'Product Cards', before: '5.8 MB', after: '248 KB', saving: '95.7%' },
    { name: 'Total Media Assets', before: '47.0 MB', after: '1.2 MB', saving: '97.4%' },
  ];

  return (
    <div className="showcase-container">
      {/* Hero */}
      <section className="showcase-hero">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="showcase-badge">Case Study: 2026 Audit</span>
          <h1 className="showcase-title">
            Engineering a <br />
            <span style={{ color: '#10b981' }}>High-Performance</span> <br />
            Digital Flagship
          </h1>
          <p className="showcase-subtitle">
            How we transformed Eurica's digital presence through extreme performance optimization, 
            premium UX redesign, and modern engineering standards.
          </p>
        </motion.div>

        <div className="stats-container">
          <StatCard value="98" label="Lighthouse Score" delay={0.2} />
          <StatCard value="97%" label="Media Reduction" delay={0.4} />
          <StatCard value="~80ms" label="Interaction Latency" delay={0.6} />
          <StatCard value="96" label="Accessibility" delay={0.8} />
        </div>
      </section>

      {/* Audit Sections */}
      <section className="showcase-details">
        <div className="section-header">
          <h2 className="section-title">The Optimization Journey</h2>
        </div>

        <div className="audit-grid">
          <AuditItem 
            icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
            title="LCP & Speed Optimization"
            description="Implemented aggressive WebP compression, preloading of critical images, and inlining of above-the-fold CSS. This reduced the Largest Contentful Paint (LCP) from seconds to milliseconds."
            delay={0.1}
          />
          <AuditItem 
            icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>}
            title="SWR & Intelligent Caching"
            description="Integrated a custom Stale-While-Revalidate caching layer for both product data and CMS content, resulting in near-instant repeat visits and a seamless browsing experience."
            delay={0.2}
          />
          <AuditItem 
            icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>}
            title="Accessibility First"
            description="Achieved a 96+ Accessibility score by fixing focus management in mobile drawers, optimizing color contrast, and ensuring semantic HTML hierarchy across all pages."
            delay={0.3}
          />
        </div>

        {/* Assets Comparison */}
        <div className="section-header" style={{ marginTop: '6rem' }}>
          <h2 className="section-title">Asset Efficiency Breakdown</h2>
        </div>

        <div className="comparison-container">
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Asset Category</th>
                <th>Original Size</th>
                <th>Optimized (WebP)</th>
                <th>Savings</th>
              </tr>
            </thead>
            <tbody>
              {assetsChanges.map((asset, index) => (
                <tr key={index}>
                  <td style={{ fontWeight: 600 }}>{asset.name}</td>
                  <td><span className="tag-before">{asset.before}</span></td>
                  <td><span className="tag-after">{asset.after}</span></td>
                  <td><span className="tag-saving">{asset.saving}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* CTA */}
      <section className="showcase-cta">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">Experience the Speed</h2>
          <p className="showcase-subtitle">The Eurica platform is now optimized for scale, speed, and premium user engagement.</p>
          <Link to="/" className="btn-primary">Back to Homepage</Link>
        </motion.div>
      </section>
    </div>
  );
}

export default Showcase;
