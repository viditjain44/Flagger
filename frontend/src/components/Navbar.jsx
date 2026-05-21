import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const Navbar = () => {
  const location = useLocation()

  const links = [
    { path: '/', label: 'Dashboard' },
    { path: '/flags', label: 'Flags' },
  ]

  return (
    <nav style={{
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      padding: '0 32px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: '60px',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{
          width: '28px', height: '28px',
          background: 'var(--accent)',
          borderRadius: '6px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '14px', fontWeight: '700',
          fontFamily: 'Syne, sans-serif'
        }}>F</div>
        <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: '700', fontSize: '18px' }}>
          FLAGGER
        </span>
      </div>

      <div style={{ display: 'flex', gap: '4px' }}>
        {links.map(link => (
          <Link key={link.path} to={link.path} style={{
            padding: '6px 16px',
            borderRadius: '6px',
            textDecoration: 'none',
            fontSize: '13px',
            color: location.pathname === link.path ? 'var(--text)' : 'var(--text-muted)',
            background: location.pathname === link.path ? 'var(--surface2)' : 'transparent',
            border: location.pathname === link.path ? '1px solid var(--border)' : '1px solid transparent',
            transition: 'all 0.2s'
          }}>
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  )
}

export default Navbar