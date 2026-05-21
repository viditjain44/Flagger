import React, { useEffect, useState } from 'react'
import client from '../api/client'
import StatCard from '../components/StatCard'
import Loader from '../components/Loader'

const Dashboard = () => {
  const [status, setStatus] = useState(null)
  const [flagStats, setFlagStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [dataset, setDataset] = useState('v1')

  useEffect(() => {
    fetchStatus()
    fetchFlagStats()
  }, [])

  const fetchStatus = async () => {
    try {
      const res = await client.get('/analysis/status')
      setStatus(res.data.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchFlagStats = async () => {
    try {
      const [v1, v2] = await Promise.all([
        client.get('/flags?dataset=v1&limit=1'),
        client.get('/flags?dataset=v2&limit=1')
      ])
      setFlagStats({ v1: v1.data.total, v2: v2.data.total })
    } catch (err) {
      console.error(err)
    }
  }

  const runAnalysis = async () => {
    setRunning(true)
    try {
      await client.post('/analysis/run', { dataset })
      alert(`Analysis started for dataset ${dataset}! Check status after a few minutes.`)
      setTimeout(fetchStatus, 3000)
    } catch (err) {
      alert('Error starting analysis')
    } finally {
      setRunning(false)
    }
  }

  if (loading) return <Loader text="Loading dashboard..." />

  return (
    <div className="page">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '6px' }}>Dashboard</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
          Conversation quality analysis overview
        </p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '40px' }}>
        <StatCard label="Total Flags" value={status?.totalFlags} accent="var(--accent)" />
        <StatCard label="V1 Flags (March)" value={flagStats?.v1} accent="var(--flag-unanswered)" />
        <StatCard label="V2 Flags (April)" value={flagStats?.v2} accent="var(--flag-irrelevant)" />
        <StatCard label="Last Processed" value={status?.processed ?? 0} accent="var(--flag-deflection)" />
      </div>

      {/* Run Analysis */}
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '28px',
        marginBottom: '32px'
      }}>
        <h2 style={{ fontSize: '16px', marginBottom: '16px' }}>Run Analysis</h2>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <select value={dataset} onChange={e => setDataset(e.target.value)} style={{
            background: 'var(--surface2)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            color: 'var(--text)',
            padding: '10px 16px',
            fontSize: '13px',
            fontFamily: 'DM Mono, monospace',
            cursor: 'pointer',
            outline: 'none'
          }}>
            <option value="v1">Dataset V1 — March 2026</option>
            <option value="v2">Dataset V2 — April 2026</option>
          </select>

          <button onClick={runAnalysis} disabled={running} style={{
            background: running ? 'var(--surface2)' : 'var(--accent)',
            border: 'none',
            borderRadius: '8px',
            color: 'var(--text)',
            padding: '10px 24px',
            fontSize: '13px',
            fontFamily: 'DM Mono, monospace',
            cursor: running ? 'not-allowed' : 'pointer',
            fontWeight: '500',
            transition: 'all 0.2s'
          }}>
            {running ? 'Starting...' : '▶ Run Analysis'}
          </button>
        </div>

        {status?.running && (
          <div style={{ marginTop: '16px', fontSize: '12px', color: 'var(--flag-deflection)' }}>
            ● Analysis running — {status.processed} / {status.total} processed
          </div>
        )}
      </div>

      {/* Analysis Status */}
      {status && (
        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '28px'
        }}>
          <h2 style={{ fontSize: '16px', marginBottom: '16px' }}>Last Run Status</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px' }}>
            {[
              { label: 'Status', value: status.running ? '● Running' : '○ Idle' },
              { label: 'Processed', value: status.processed },
              { label: 'Flagged', value: status.flagged },
              { label: 'Last Run', value: status.lastRun ? new Date(status.lastRun).toLocaleTimeString() : 'Never' }
            ].map(item => (
              <div key={item.label} style={{ padding: '16px', background: 'var(--surface2)', borderRadius: '8px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>{item.label}</div>
                <div style={{ fontSize: '18px', fontFamily: 'Syne, sans-serif', fontWeight: '700' }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard