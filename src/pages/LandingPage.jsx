import React, { useEffect, useRef, useState } from 'react';
import './LandingPage.css';

export default function LandingPage({ navigate }) {
  const streaksRef = useRef(null);
  const rowsRef = useRef([]);

  // Mouse Parallax Effect for light streaks
  useEffect(() => {
    let animationFrameId;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const handleMouseMove = (e) => {
      // Calculate normalized mouse position (-1 to 1)
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      
      // Maximum parallax shift in pixels
      targetX = x * 8; 
      targetY = y * 8;
    };

    const animateParallax = () => {
      // Smooth interpolation
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;

      if (streaksRef.current) {
        streaksRef.current.style.transform = `translate(${currentX}px, ${currentY}px)`;
      }
      animationFrameId = requestAnimationFrame(animateParallax);
    };

    window.addEventListener('mousemove', handleMouseMove);
    animateParallax();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Scroll Reveal for Feature Rows
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
          }
        });
      },
      { threshold: 0.2, rootMargin: '0px 0px -50px 0px' }
    );

    rowsRef.current.forEach((row) => {
      if (row) observer.observe(row);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing-page">
      {/* Noise Texture Overlay */}
      <div className="noise-overlay"></div>

      {/* NAVBAR */}
      <nav className="navbar">
        <div className="nav-left">
          <div className="logo-mark">
            <div className="square sq1"></div>
            <div className="square sq2"></div>
          </div>
          <span className="nav-title">MindFlow AI</span>
        </div>
        <div className="nav-right">
          <button className="nav-cta" onClick={() => navigate('/app')}>
            Open App →
          </button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero-section">
        {/* Right Half: Light Streaks */}
        <div className="streaks-container" ref={streaksRef}>
          <div className="streak s1"></div>
          <div className="streak s2"></div>
          <div className="streak s3"></div>
          <div className="streak s4"></div>
          <div className="streak s5"></div>
          <div className="streak s6"></div>
          <div className="streak s7"></div>
          <div className="streak s8"></div>
        </div>

        {/* Left Half: Text Content */}
        <div className="hero-content">
          <div className="eyebrow fade-up delay-1">AI that stays on your device</div>
          <h1 className="headline fade-up delay-2">
            Think privately.<br />Work freely.
          </h1>
          <p className="body-text fade-up delay-3">
            A local AI assistant for writing, documents, code, and meetings. Everything runs in your browser. Nothing leaves your device.
          </p>
          <button className="primary-cta fade-up delay-4" onClick={() => navigate('/app')}>
            Get started — it's free
          </button>
          <div className="trust-signals fade-up delay-5">
            <span>No sign up</span>
            <span className="dot">·</span>
            <span>Works offline</span>
            <span className="dot">·</span>
            <span>100% private</span>
          </div>
        </div>

        {/* Bottom Left Label */}
        <div className="powered-label">
          Powered by RunAnywhere SDK
        </div>
      </section>

      {/* SECOND SECTION — Features */}
      <section className="features-section">
        <h2 className="section-header">What you can do</h2>
        <div className="features-list">
          {[
            { num: "01", name: "Writing Assistant", desc: "Draft emails, documents and creative content in seconds", tag: "LLM on-device" },
            { num: "02", name: "Document Analyzer", desc: "Upload files and ask anything — summaries, questions, key points", tag: "PDF · TXT · MD" },
            { num: "03", name: "Code Assistant", desc: "Find bugs, explain logic, generate docs for any language", tag: "Debug · Document" },
            { num: "04", name: "Meeting Transcriber", desc: "Record, transcribe and summarize meetings without any upload", tag: "STT on-device" }
          ].map((feature, idx) => (
            <div 
              className="feature-row reveal-row" 
              key={feature.num}
              ref={el => rowsRef.current[idx] = el}
              style={{ transitionDelay: `${idx * 80}ms` }}
            >
              <div className="feat-num">{feature.num}</div>
              <div className="feat-name">{feature.name}</div>
              <div className="feat-desc">{feature.desc}</div>
              <div className="feat-tag-wrapper">
                <span className="feat-tag">{feature.tag}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* THIRD SECTION — Privacy */}
      <section className="privacy-section">
        <div className="privacy-left">
          <div className="huge-number">0</div>
          <div className="huge-number-sub">bytes sent to any server</div>
        </div>
        <div className="privacy-right">
          <h2 className="privacy-headline">Your data is yours.</h2>
          <p className="privacy-body">
            Most AI tools process your data on remote servers. MindFlow AI runs the model directly in your browser using WebAssembly — so your writing, documents, and conversations never leave your device.
          </p>
        </div>
      </section>

      {/* FINAL CTA SECTION */}
      <section className="final-cta-section">
        <h2 className="final-headline">Ready to think privately?</h2>
        <p className="final-subtext">Open the app and start immediately. No account needed.</p>
        <button className="primary-cta mt-36" onClick={() => navigate('/app')}>
          Open MindFlow AI →
        </button>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-left">MindFlow AI</div>
        <div className="footer-right">Built with RunAnywhere SDK · Hackathon 2025</div>
      </footer>
    </div>
  );
}
