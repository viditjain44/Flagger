import React from 'react'

const LABELS = ['ALL', 'CONTEXT_IGNORED', 'UNANSWERED_QUESTION', 'IRRELEVANT_PRODUCT', 'LOOP', 'UNHELPFUL_DEFLECTION']
const DATASETS = ['ALL', 'v1', 'v2']

const LABEL_COLORS = {
  LOOP: 'var(--flag-loop)',
  CONTEXT_IGNORED: 'var(--flag-context)',
  UNANSWERED_QUESTION: 'var(--flag-unanswered)',
  IRRELEVANT_PRODUCT: 'var(--flag-irrelevant)',
  UNHELPFUL_DEFLECTION: 'var(--flag-deflection)',
}

const FilterBar = ({ filters, onChange }) => {
  const selectStyle = {
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    color: 'var(--text)',
    padding: '8px 12px',
    fontSize: '12px',
    fontFamily: 'DM Mono, monospace',
    cursor: 'pointer',
    outline: 'none'
  }

  return (
    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
      <select style={selectStyle} value={filters.dataset}
        onChange={e => onChange({ ...filters, dataset: e.target.value })}>
        {DATASETS.map(d => <option key={d} value={d}>{d === 'ALL' ? 'All Datasets' : `Dataset ${d.toUpperCase()}`}</option>)}
      </select>

      <select style={selectStyle} value={filters.label}
        onChange={e => onChange({ ...filters, label: e.target.value })}>
        {LABELS.map(l => (
          <option key={l} value={l} style={{ color: LABEL_COLORS[l] || 'inherit' }}>
            {l === 'ALL' ? 'All Flag Types' : l.replace(/_/g, ' ')}
          </option>
        ))}
      </select>

      <input
        placeholder="Filter by widgetId..."
        value={filters.widgetId}
        onChange={e => onChange({ ...filters, widgetId: e.target.value })}
        style={{ ...selectStyle, width: '200px' }}
      />
    </div>
  )
}

export default FilterBar