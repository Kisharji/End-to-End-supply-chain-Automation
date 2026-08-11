import { useState, useRef, useEffect } from 'react'
import { Panel } from '@/components/common/Panel'
import { Send, Bot, User, BookOpen } from 'lucide-react'
import api from '@/lib/api'

interface Message { id: number; role: 'user' | 'assistant'; text: string; ts: string }

const KNOWLEDGE_BASE = [
  'Mumbai FC SOP v2.3 — Inbound Process',
  'Delhi NCR Returns Policy 2024',
  'National Festive Season Playbook',
  'Supplier Escalation Matrix Q2 2024',
  'RFID Calibration Manual ESP32 v2.4',
  'Route Contingency Guide — NH48',
  'Cold Chain Protocol — Grocery Category',
]

const CANNED_DEFAULT = "I'm the ShopSphere RAG Assistant. I can answer questions about your operations, SOPs, supplier policies, and fulfillment playbooks. What would you like to know?"

let _mid = 1

export default function RAGPage() {
  const [messages, setMessages] = useState<Message[]>([
    { id: _mid++, role: 'assistant', text: CANNED_DEFAULT, ts: new Date().toLocaleTimeString() }
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = async () => {
    if (!input.trim()) return
    const userMsg: Message = { id: _mid++, role: 'user', text: input.trim(), ts: new Date().toLocaleTimeString() }
    setMessages(prev => [...prev, userMsg])
    const queryText = input.trim()
    setInput('')
    setTyping(true)
    try {
      const response = await api.post('/rag/query', { query: queryText })
      const reply: Message = {
        id: _mid++,
        role: 'assistant',
        text: response.data.answer,
        ts: new Date().toLocaleTimeString()
      }
      setMessages(prev => [...prev, reply])
    } catch (err) {
      console.error(err)
      const errReply: Message = {
        id: _mid++,
        role: 'assistant',
        text: "Error: Failed to fetch answer from RAG server. Please verify your backend is running and your LLM API key is correctly configured.",
        ts: new Date().toLocaleTimeString()
      }
      setMessages(prev => [...prev, errReply])
    } finally {
      setTyping(false)
    }
  }


  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 960, margin: '0 auto' }}>
      <div>
        <h1 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)' }}>RAG Assistant</h1>
        <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
          AI assistant grounded in ShopSphere SOPs, policies, and operational playbooks
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 220px', gap: 8, alignItems: 'start' }}>
        {/* Chat */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', height: 560 }}>
          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {messages.map(m => (
              <div key={m.id} style={{ display: 'flex', gap: 8, flexDirection: m.role === 'user' ? 'row-reverse' : 'row' }}>
                <div style={{
                  width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
                  background: m.role === 'user' ? 'var(--color-bg-active)' : 'rgba(56,139,253,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {m.role === 'user' ? <User size={13} style={{ color: 'var(--color-text-secondary)' }} /> : <Bot size={13} style={{ color: 'var(--color-accent-blue)' }} />}
                </div>
                <div style={{ maxWidth: '78%' }}>
                  <div style={{
                    padding: '8px 11px', borderRadius: 4, fontSize: 12, lineHeight: 1.6,
                    background: m.role === 'user' ? 'var(--color-bg-active)' : 'var(--color-bg-secondary)',
                    border: '1px solid var(--color-border-subtle)',
                    color: 'var(--color-text-primary)',
                    whiteSpace: 'pre-wrap',
                  }}>
                    {m.text}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--color-text-disabled)', marginTop: 2, textAlign: m.role === 'user' ? 'right' : 'left' }}>
                    {m.ts}
                  </div>
                </div>
              </div>
            ))}
            {typing && (
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'rgba(56,139,253,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bot size={13} style={{ color: 'var(--color-accent-blue)' }} />
                </div>
                <div style={{ padding: '8px 12px', background: 'var(--color-bg-secondary)', borderRadius: 4, border: '1px solid var(--color-border-subtle)', display: 'flex', gap: 3, alignItems: 'center' }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--color-text-muted)', animation: `bounce 1.2s ${i * 0.2}s ease-in-out infinite` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <div style={{ borderTop: '1px solid var(--color-border-default)', padding: 10, display: 'flex', gap: 6 }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              placeholder="Ask about SOPs, policies, supplier escalation, RFID troubleshooting…"
              style={{
                flex: 1, padding: '7px 10px', borderRadius: 4,
                background: 'var(--color-bg-canvas)', border: '1px solid var(--color-border-default)',
                color: 'var(--color-text-primary)', fontSize: 12, outline: 'none',
              }}
              onFocus={e => { e.currentTarget.style.borderColor = 'var(--color-accent-blue)' }}
              onBlur={e => { e.currentTarget.style.borderColor = 'var(--color-border-default)' }}
            />
            <button className="btn btn-primary" onClick={send} disabled={!input.trim() || typing}>
              <Send size={13} />
            </button>
          </div>
        </div>

        {/* Sidebar: knowledge base */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Panel title="Knowledge Base" subtitle={`${KNOWLEDGE_BASE.length} documents`}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {KNOWLEDGE_BASE.map(doc => (
                <div key={doc} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, padding: '5px 0', borderBottom: '1px solid var(--color-border-subtle)', fontSize: 11 }}>
                  <BookOpen size={11} style={{ color: 'var(--color-text-muted)', flexShrink: 0, marginTop: 1 }} />
                  <span style={{ color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>{doc}</span>
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="Try asking">
            {[
              'What is the restock SOP for Mumbai FC?',
              'How to handle supplier delay escalation?',
              'RFID reader shows weak signal — what to do?',
              'Festive season pre-positioning guide?',
            ].map(q => (
              <button key={q} onClick={() => { setInput(q) }}
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '5px 0', fontSize: 11, color: 'var(--color-accent-blue)', background: 'none', border: 'none', cursor: 'pointer', borderBottom: '1px solid var(--color-border-subtle)', lineHeight: 1.4 }}
                onMouseEnter={e => { e.currentTarget.style.color = '#79c0ff' }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-accent-blue)' }}
              >
                → {q}
              </button>
            ))}
          </Panel>
        </div>
      </div>

      <style>{`
        @keyframes bounce { 0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; } 40% { transform: scale(1); opacity: 1; } }
      `}</style>
    </div>
  )
}
