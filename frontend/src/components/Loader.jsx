import React from 'react'

const Loader = ({ text = 'Loading...' }) => (
  <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)', fontSize: '13px' }}>
    <div style={{
      width: '32px', height: '32px',
      border: '2px solid var(--border)',
      borderTop: '2px solid var(--accent)',
      borderRadius: '50%',
      margin: '0 auto 16px',
      animation: 'spin 0.8s linear infinite'
    }} />
    {text}
  </div>
)

export default Loader