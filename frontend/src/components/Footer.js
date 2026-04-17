import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="navbar-brand" style={{ marginBottom: '12px' }}>
             <div className="brand-icon" style={{ display: 'flex', alignItems: 'center' }}>
              <img 
                src="/images/logo.png" 
                alt="EmpowerHub Logo"
                style={{
                  width: '70px',
                  height: '70px',
                  objectFit: 'contain',
                  borderRadius: '20px'
                }}
              />
            </div>
              <div>
                <div className="brand-name" style={{ fontFamily: 'var(--font-display)', fontSize: '20px', color: 'var(--green-400)' }}>EmpowerHub</div>
              </div>
            </div>
            <p className="footer-desc">
              Nigeria's premier youth empowerment and skill acquisition portal. Connecting opportunities to Nigerian youth across all 36 states.
            </p>
            <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
              <span style={{ fontSize: '20px' }}>📘</span>
              <span style={{ fontSize: '20px' }}>🐦</span>
              <span style={{ fontSize: '20px' }}>📸</span>
            </div>
          </div>

          <div>
            <div className="footer-col-title">Quick Links</div>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/programs">All Programs</Link>
              <Link to="/about">About Us</Link>
              <Link to="/contact">Contact</Link>
            </div>
          </div>

          <div>
            <div className="footer-col-title">Programs</div>
            <div className="footer-links">
              <Link to="/programs">Youth Empowerment</Link>
              <Link to="/programs">Skill Acquisition</Link>
              <Link to="/programs">Job Opportunities</Link>
              <Link to="/programs">Entrepreneurship</Link>
              <Link to="/programs">Agriculture</Link>
            </div>
          </div>

          <div>
            <div className="footer-col-title">Contact</div>
            <div className="footer-links">
              <a href="mailto:biliaminkhalid2002@gmail.com">📧 biliaminkhalid2002@gmail.com</a>
              <a href="tel:+234 706 4444 737">📞 +234 706 4444 737</a>
              <span>📍 Federal Ministry of Youth, Abuja</span>
              <span>🕐 Mon – Fri: 8am – 5pm</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} EmpowerHub — Federal Government of Nigeria. All rights reserved.</p>
          <p>Powered by the Ministry of Youth and Sports Development</p>
        </div>
      </div>
    </footer>
  );
}
