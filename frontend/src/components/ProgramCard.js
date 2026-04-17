import React from 'react';
import { Link } from 'react-router-dom';

const categoryIcons = {
  'Youth Empowerment': '🚀',
  'Skill Acquisition': '🛠️',
  'Job Opportunity': '💼',
  'Entrepreneurship': '💡',
  'Education': '🎓',
  'Agriculture': '🌾',
};

const categoryColors = {
  'Youth Empowerment': 'linear-gradient(135deg, #065f46, #1e40af)',
  'Skill Acquisition': 'linear-gradient(135deg, #7c3aed, #1e40af)',
  'Job Opportunity': 'linear-gradient(135deg, #1e40af, #065f46)',
  'Entrepreneurship': 'linear-gradient(135deg, #92400e, #065f46)',
  'Education': 'linear-gradient(135deg, #1e3a5f, #064e3b)',
  'Agriculture': 'linear-gradient(135deg, #3f6212, #065f46)',
};

export default function ProgramCard({ program, linkBase = '/programs' }) {
  const deadline = new Date(program.deadline);
  const isExpired = deadline < new Date();
  const daysLeft = Math.ceil((deadline - new Date()) / (1000 * 60 * 60 * 24));
  const icon = categoryIcons[program.category] || '📋';
  const gradient = categoryColors[program.category] || 'linear-gradient(135deg, var(--green-700), var(--blue-800))';

  return (
    <div className="program-card">
      <div className="program-card-top" style={{ background: gradient }}>
        <div className="program-card-icon">{icon}</div>
        <div className="program-card-category">{program.category}</div>
        <div className="program-card-title">{program.title}</div>
      </div>

      <div className="program-card-body">
        <p className="program-card-desc">{program.description}</p>
        <div className="program-meta">
          {program.location && (
            <div className="program-meta-item">
              <span>📍</span> {program.location}
            </div>
          )}
          {program.duration && (
            <div className="program-meta-item">
              <span>⏱️</span> {program.duration}
            </div>
          )}
          {program.slots && (
            <div className="program-meta-item">
              <span>👥</span> {program.slots} slots available
            </div>
          )}
          <div className="program-meta-item">
            <span>📅</span>
            {isExpired ? (
              <span style={{ color: 'var(--danger)' }}>Deadline passed</span>
            ) : (
              <span style={{ color: daysLeft <= 7 ? 'var(--warning)' : 'inherit' }}>
                {daysLeft} day{daysLeft !== 1 ? 's' : ''} left to apply
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="program-card-footer">
        <span className={`badge ${isExpired ? 'badge-rejected' : 'badge-approved'}`}>
          {isExpired ? '⛔ Closed' : '✅ Open'}
        </span>
        <Link to={`${linkBase}/${program._id}`} className="btn btn-primary btn-sm">
          View Details →
        </Link>
      </div>
    </div>
  );
}
