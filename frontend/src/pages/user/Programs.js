import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import ProgramCard from '../../components/ProgramCard';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = ['All', 'Youth Empowerment', 'Skill Acquisition', 'Job Opportunity', 'Entrepreneurship', 'Education', 'Agriculture'];

export default function Programs() {
  const [programs, setPrograms] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    api.get('/programs').then(res => {
      setPrograms(res.data.programs);
      setFiltered(res.data.programs);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = programs;
    if (category !== 'All') result = result.filter(p => p.category === category);
    if (search) result = result.filter(p =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(result);
  }, [search, category, programs]);

  return (
    <div>
      <Navbar />
      <div className="page-content">
        {/* Header */}
        <section style={{ background: 'linear-gradient(135deg, var(--green-900), var(--blue-900))', padding: '60px 0', color: 'white' }}>
          <div className="container">
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '42px', marginBottom: '12px' }}>Empowerment Programs</h1>
            <p style={{ opacity: 0.8, fontSize: '16px', maxWidth: '500px', marginBottom: '32px' }}>
              Explore all available government empowerment, skill, and job programs open to Nigerian youth.
            </p>
            {/* Search */}
            <div style={{ display: 'flex', gap: '12px', maxWidth: '600px', flexWrap: 'wrap' }}>
              <input
                style={{ flex: 1, minWidth: '240px', padding: '12px 16px', borderRadius: 'var(--radius-sm)', border: 'none', fontSize: '14px', background: 'rgba(255,255,255,0.95)' }}
                placeholder="🔍 Search programs..."
                value={search} onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Filters */}
        <div style={{ background: 'white', borderBottom: '1px solid var(--gray-200)', padding: '16px 0', position: 'sticky', top: 'var(--nav-height)', zIndex: 10 }}>
          <div className="container">
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setCategory(cat)}
                  className={`btn btn-sm ${category === cat ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ whiteSpace: 'nowrap' }}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Programs Grid */}
        <section className="section">
          <div className="container">
            <div className="flex-between mb-4">
              <p style={{ color: 'var(--gray-500)', fontSize: '14px' }}>
                {loading ? 'Loading...' : `${filtered.length} program${filtered.length !== 1 ? 's' : ''} found`}
              </p>
            </div>

            {loading ? (
              <div className="flex-center" style={{ padding: '80px' }}><div className="spinner"></div></div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <h3>No Programs Found</h3>
                <p>Try adjusting your search or filter criteria.</p>
                <button className="btn btn-secondary" onClick={() => { setSearch(''); setCategory('All'); }}>Clear Filters</button>
              </div>
            ) : (
              <div className="grid-programs">
                {filtered.map(p => <ProgramCard key={p._id} program={p} linkBase={isAuthenticated() ? '/programs' : '/programs'} />)}
              </div>
            )}
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
