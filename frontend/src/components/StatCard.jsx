import React from 'react'

const StatCard = ({ label, value, accent }) => (
  <div style={{
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    padding: '24px',
    borderTop: `3px solid ${accent || 'var(--accent)'}`,
    animation: 'fadeIn 0.4s ease'
  }}>
    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px', letterSpacing: '1px' }}>
      {label.toUpperCase()}
    </div>
    <div style={{ fontSize: '36px', fontFamily: 'Syne, sans-serif', fontWeight: '800' }}>
      {value ?? '—'}
    </div>
  </div>
)

export default StatCard