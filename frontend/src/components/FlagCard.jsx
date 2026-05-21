import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'

const LABEL_COLORS = {
  LOOP: 'var(--flag-loop)',
  CONTEXT_IGNORED: 'var(--flag-context)',
  UNANSWERED_QUESTION: 'var(--flag-unanswered)',
  IRRELEVANT_PRODUCT: 'var(--flag-irrelevant)',
  UNHELPFUL_DEFLECTION: 'var(--flag-deflection)',
}

const FlagCard = ({ flag, onDismiss }) => {
  const navigate = useNavigate()
  const [dismissing, setDismissing] = useState(false)
  const color = LABEL_COLORS[flag.label] || 'var(--accent)'

  const handleDismiss = async (e) => {
    e.stopPropagation()
    setDismissing(true)
    try {
      await client.delete(`/flags/${flag._id}`)
      onDismiss(flag._id)
    } catch (err) {
      console.error(err)
      setDismissing(false)
    }
  }

  return (
    <div onClick={() => navigate(`/conversation/${flag.conversationId}?dataset=${flag.dataset}`)}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderLeft: `4px solid ${color}`,
        borderRadius: '10px',
        padding: '20px',
        cursor: 'pointer',
        transition: 'all 0.2s',
        animation: 'fadeIn 0.3s ease',
      }}
      onMouseEnter={e => e.currentTarget.style.borderColor = color}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{
            background: `${color}22`,
            color: color,
            border: `1px solid ${color}44`,
            borderRadius: '4px',
            padding: '2px 10px',
            fontSize: '11px',
            letterSpacing: '0.5px',
            fontWeight: '500'
          }}>
            {flag.label?.replace(/_/g, ' ')}
          </span>
          <span style={{
            background: 'var(--surface2)',
            color: 'var(--text-muted)',
            borderRadius: '4px',
            padding: '2px 8px',
            fontSize: '11px'
          }}>
            Dataset {flag.dataset?.toUpperCase()}
          </span>
        </div>

        <button onClick={handleDismiss} disabled={dismissing} style={{
          background: 'transparent',
          border: '1px solid var(--border)',
          borderRadius: '6px',
          color: 'var(--text-muted)',
          padding: '4px 10px',
          fontSize: '11px',
          cursor: 'pointer',
          fontFamily: 'DM Mono, monospace'
        }}>
          {dismissing ? '...' : 'Dismiss'}
        </button>
      </div>

      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
        {flag.conversationId}
      </div>

      <div style={{ fontSize: '13px', color: 'var(--text)', lineHeight: '1.6' }}>
        {flag.explanation}
      </div>

      {flag.widgetId && (
        <div style={{ marginTop: '12px', fontSize: '11px', color: 'var(--text-muted)' }}>
          Brand: {flag.widgetId}
        </div>
      )}
    </div>
  )
}

export default FlagCard