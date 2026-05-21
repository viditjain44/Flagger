import React, { useEffect, useState } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import client from '../api/client'
import Loader from '../components/Loader'

const LABEL_COLORS = {
  LOOP: 'var(--flag-loop)',
  CONTEXT_IGNORED: 'var(--flag-context)',
  UNANSWERED_QUESTION: 'var(--flag-unanswered)',
  IRRELEVANT_PRODUCT: 'var(--flag-irrelevant)',
  UNHELPFUL_DEFLECTION: 'var(--flag-deflection)',
}

const ConversationDetail = () => {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const dataset = searchParams.get('dataset') || 'v1'

  const [messages, setMessages] = useState([])
  const [flags, setFlags] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [msgRes, flagRes] = await Promise.all([
          client.get(`/conversations/${id}/messages?dataset=${dataset}`),
          client.get(`/flags/${id}`)
        ])
        setMessages(msgRes.data.data)
        setFlags(flagRes.data.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id, dataset])

  const getFlagForIndex = (index) => flags.find(f => f.flaggedMessageIndex === index)

  if (loading) return <Loader text="Loading conversation..." />

  return (
    <div className="page">
      <button onClick={() => navigate(-1)} style={{
        background: 'transparent', border: '1px solid var(--border)',
        borderRadius: '6px', color: 'var(--text-muted)',
        padding: '6px 14px', fontSize: '12px', cursor: 'pointer',
        fontFamily: 'DM Mono, monospace', marginBottom: '24px'
      }}>← Back</button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '4px' }}>
          Conversation
        </h1>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{id}</div>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Dataset: {dataset.toUpperCase()} · {flags.length} flag(s)</div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {messages.map((msg, index) => {
          const flag = getFlagForIndex(index)
          const isEvent = msg.messageType === 'event'
          const isUser = msg.sender === 'user'

          return (
            <div key={msg._id}>
              {isEvent ? (
                <div style={{
                  textAlign: 'center', fontSize: '11px',
                  color: 'var(--text-muted)', padding: '4px 0',
                  borderTop: '1px dashed var(--border)',
                  borderBottom: '1px dashed var(--border)'
                }}>
                  [event] {msg.metadata?.eventType || 'user interaction'}
                </div>
              ) : (
                <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
                  <div style={{
                    maxWidth: '70%',
                    background: isUser ? 'var(--surface2)' : 'var(--surface)',
                    border: `1px solid ${flag ? LABEL_COLORS[flag.label] : 'var(--border)'}`,
                    borderRadius: isUser ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                    padding: '14px 16px',
                  }}>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '6px', letterSpacing: '0.5px' }}>
                      [{index}] {msg.sender?.toUpperCase()}
                    </div>
                    <div style={{ fontSize: '13px', lineHeight: '1.6', color: 'var(--text)' }}>
                      {msg.text}
                    </div>

                    {flag && (
                      <div style={{
                        marginTop: '12px',
                        padding: '10px 12px',
                        background: `${LABEL_COLORS[flag.label]}15`,
                        border: `1px solid ${LABEL_COLORS[flag.label]}44`,
                        borderRadius: '6px',
                        fontSize: '11px',
                        color: LABEL_COLORS[flag.label]
                      }}>
                        <div style={{ fontWeight: '600', marginBottom: '4px' }}>
                          ▲ {flag.label?.replace(/_/g, ' ')}
                        </div>
                        <div style={{ color: 'var(--text)', opacity: 0.8 }}>{flag.explanation}</div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ConversationDetail