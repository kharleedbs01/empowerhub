import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function About() {
  return (
    <div>
      <Navbar />
      <div className="page-content">
        {/* Hero */}
        <section style={{ background: 'linear-gradient(135deg, var(--green-900), var(--blue-900))', padding: '72px 0', color: 'white' }}>
          <div className="container">
            <div className="hero-badge" style={{ marginBottom: '20px' }}>🏛️ About EmpowerHub</div>
            <h1 style={{ fontSize: '44px', marginBottom: '16px', fontFamily: 'var(--font-display)' }}>
              Our Mission: Empowering Every<br />Nigerian Youth
            </h1>
            <p style={{ fontSize: '17px', opacity: 0.8, maxWidth: '600px', lineHeight: '1.7' }}>
              EmpowerHub is an initiative of the Federal Government of Nigeria, designed to provide transparent, equitable access to youth empowerment programs nationwide.
            </p>
          </div>
        </section>

        {/* Mission */}
        <section className="section" style={{ background: 'white' }}>
          <div className="container">
            <div className="grid-2">
              <div>
                <h2 style={{ fontSize: '34px', marginBottom: '20px' }}>Who We Are</h2>
                <p style={{ color: 'var(--gray-600)', lineHeight: '1.8', marginBottom: '16px' }}>
                  EmpowerHub is Nigeria's central digital platform for youth empowerment, skill acquisition, and job placement programs. We serve as the bridge between government resources and Nigerian youth aged 15–35.
                </p>
                <p style={{ color: 'var(--gray-600)', lineHeight: '1.8', marginBottom: '16px' }}>
                  Established under the Federal Ministry of Youth and Sports Development, we ensure that government programs reach the right people in a transparent, accountable manner.
                </p>
                <p style={{ color: 'var(--gray-600)', lineHeight: '1.8' }}>
                  With operations across all 36 states and the FCT, we are committed to building a generation of empowered, skilled, and economically independent Nigerian youth.
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {[
                  { icon: '🎯', title: 'Our Mission', desc: 'To create transparent, equitable access to empowerment programs for all Nigerian youth regardless of background or location.' },
                  { icon: '👁️', title: 'Our Vision', desc: 'A prosperous Nigeria where every young person has the skills, opportunities, and support to achieve their full potential.' },
                  { icon: '⚖️', title: 'Our Values', desc: 'Transparency, equity, accountability, innovation, and service to the Nigerian people.' },
                ].map(item => (
                  <div key={item.title} className="card" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                    <div style={{ fontSize: '28px', flexShrink: 0 }}>{item.icon}</div>
                    <div>
                      <h4 style={{ marginBottom: '6px' }}>{item.title}</h4>
                      <p style={{ fontSize: '13px', color: 'var(--gray-500)', lineHeight: '1.6' }}>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="section" style={{ background: 'var(--gray-50)' }}>
          <div className="container">
            <h2 style={{ textAlign: 'center', fontSize: '34px', marginBottom: '48px' }}>Impact by the Numbers</h2>
            <div className="stats-grid">
              {[
                { value: '10,000+', label: 'Youth Beneficiaries', icon: '👥', color: 'green' },
                { value: '50+', label: 'Active Programs', icon: '📋', color: 'blue' },
                { value: '36', label: 'States Covered', icon: '🗺️', color: 'gold' },
                { value: '₦2B+', label: 'Funds Disbursed', icon: '💰', color: 'green' },
              ].map(s => (
                <div key={s.label} className={`stat-card ${s.color}`}>
                  <div className="stat-label">{s.label}</div>
                  <div className="stat-value">{s.value}</div>
                  <div className="stat-icon">{s.icon}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="section" style={{ background: 'white' }}>
          <div className="container">
            <h2 style={{ textAlign: 'center', fontSize: '34px', marginBottom: '12px' }}>Leadership</h2>
            <p style={{ textAlign: 'center', color: 'var(--gray-500)', marginBottom: '48px' }}>The team driving youth empowerment in Nigeria</p>
            <div className="grid-3">
              {[
                { name: 'Hon. Minister Aisha Buhari', role: 'Minister of Youth & Sports', emoji: '👩‍💼' },
                { name: 'Eng. Biliamin Khalid', role: 'Director General, EmpowerHub', emoji: '👨‍💼' },
                { name: 'Mrs. Fatima Aliyu', role: 'Head of Programs', emoji: '👩‍💻' },
              ].map(person => (
                <div key={person.name} className="card" style={{ textAlign: 'center', padding: '32px 24px' }}>
                  <div style={{ fontSize: '56px', marginBottom: '16px' }}>{person.emoji}</div>
                  <h4 style={{ fontSize: '16px', marginBottom: '4px' }}>{person.name}</h4>
                  <p style={{ fontSize: '13px', color: 'var(--green-600)', fontWeight: '600' }}>{person.role}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
