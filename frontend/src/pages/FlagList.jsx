import React, { useEffect, useState, useCallback } from 'react'
import client from '../api/client'
import FlagCard from '../components/FlagCard'
import FilterBar from '../components/FilterBar'
import Loader from '../components/Loader'

const FlagList = () => {
  const [flags, setFlags] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ dataset: 'ALL', label: 'ALL', widgetId: '' })

  const fetchFlags = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 20 }
      if (filters.dataset !== 'ALL') params.dataset = filters.dataset
      if (filters.label !== 'ALL') params.label = filters.label
      if (filters.widgetId) params.widgetId = filters.widgetId

      const res = await client.get('/flags', { params })
      setFlags(res.data.data)
      setTotal(res.data.total)
      setPages(res.data.pages)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [page, filters])

  useEffect(() => {
    fetchFlags()
  }, [fetchFlags])

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters)
    setPage(1)
  }

  const handleDismiss = (id) => {
    setFlags(prev => prev.filter(f => f._id !== id))
    setTotal(prev => prev - 1)
  }

  return (
    <div className="page">
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '6px' }}>Flags</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
          {total} flagged exchanges found
        </p>
      </div>

      <div style={{ marginBottom: '24px' }}>
        <FilterBar filters={filters} onChange={handleFilterChange} />
      </div>

      {loading ? (
        <Loader text="Fetching flags..." />
      ) : flags.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)', fontSize: '13px' }}>
          No flags found. Run analysis from the Dashboard first.
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
            {flags.map(flag => (
              <FlagCard key={flag._id} flag={flag} onDismiss={handleDismiss} />
            ))}
          </div>

          {/* Pagination */}
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: '6px', color: page === 1 ? 'var(--text-muted)' : 'var(--text)',
                padding: '8px 16px', fontSize: '12px', cursor: page === 1 ? 'not-allowed' : 'pointer',
                fontFamily: 'DM Mono, monospace'
              }}>← Prev</button>

            <span style={{ fontSize: '12px', color: 'var(--text-muted)', padding: '0 12px' }}>
              {page} / {pages}
            </span>

            <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
              style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: '6px', color: page === pages ? 'var(--text-muted)' : 'var(--text)',
                padding: '8px 16px', fontSize: '12px', cursor: page === pages ? 'not-allowed' : 'pointer',
                fontFamily: 'DM Mono, monospace'
              }}>Next →</button>
          </div>
        </>
      )}
    </div>
  )
}

export default FlagList