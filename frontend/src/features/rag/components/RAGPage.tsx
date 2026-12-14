import { useState, useRef, useEffect } from 'react'
import { Panel } from '@/components/common/Panel'
import { Send, Bot, User, BookOpen, FileText } from 'lucide-react'
import api from '@/lib/api'

interface RAGSource {
  filename: string
  doc_title: string
  relevance_score: number
}

interface Message {
  id: number
  role: 'user' | 'assistant'
  text: string
  ts: string
  sources?: RAGSource[]
}

const KNOWLEDGE_BASE = [
  'Mumbai FC SOP v2.3 — Inbound Process',
  'Delhi NCR Returns Policy 2024',
  'National Festive Season Playbook',
  'Supplier Escalation Matrix Q2 2024',
  'RFID Calibration Manual ESP32 v2.4',
  'Route Contingency Guide — NH48',
  'Cold Chain Protocol — Grocery Category',
]

const SUGGESTED_QUERIES = [
  'What is the restock SOP for Mumbai FC?',
  'How to handle supplier delay escalation?',
  'RFID reader shows weak signal — what to do?',
  'Festive season pre-positioning guide?',
]

const CANNED_DEFAULT =
  "I'm the ShopSphere RAG Assistant. Ask about operational SOPs, supplier escalation policies, RFID calibration, or fulfillment playbooks."

let _mid = 1

export default function RAGPage() {
  const [messages, setMessages] = useState<Message[]>([
    { id: _mid++, role: 'assistant', text: CANNED_DEFAULT, ts: new Date().toLocaleTimeString() },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    if (!input.trim() || typing) return
    const queryText = input.trim()
    const userMsg: Message = { id: _mid++, role: 'user', text: queryText, ts: new Date().toLocaleTimeString() }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setTyping(true)

    try {
      const response = await api.post('/rag/query', { query: queryText })
      const reply: Message = {
        id: _mid++,
        role: 'assistant',
        text: response.data.answer,
        sources: response.data.sources || [],
        ts: new Date().toLocaleTimeString(),
      }
      setMessages((prev) => [...prev, reply])
    } catch (err) {
      console.error(err)
      setMessages((prev) => [
        ...prev,
        {
          id: _mid++,
          role: 'assistant',
          text: 'Error: Unable to reach the RAG endpoint. Confirm the backend server is running and an LLM API key is configured.',
          ts: new Date().toLocaleTimeString(),
        },
      ])
    } finally {
      setTyping(false)
    }
  }

  return (
    <div className="flex flex-col gap-4 max-w-6xl mx-auto">
      <div>
        <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>
          RAG Assistant
        </h1>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
          Operational Q&amp;A grounded in ShopSphere SOPs, policies, and fulfillment playbooks
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-start">
        {/* Chat panel */}
        <div className="panel lg:col-span-3 flex flex-col" style={{ height: 560 }}>
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
            {messages.map((m) => (
              <div key={m.id} className={`flex gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div
                  className="w-7 h-7 rounded-md shrink-0 flex items-center justify-center"
                  style={{
                    background: m.role === 'user' ? 'var(--color-bg-tertiary)' : 'var(--color-bg-active)',
                    border: '1px solid var(--color-border-subtle)',
                  }}
                >
                  {m.role === 'user'
                    ? <User size={14} aria-hidden="true" style={{ color: 'var(--color-text-secondary)' }} />
                    : <Bot size={14} aria-hidden="true" style={{ color: 'var(--color-accent-blue)' }} />}
                </div>

                <div className="max-w-[82%] min-w-0">
                  <div
                    className="rounded-md px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap"
                    style={{
                      background: m.role === 'user' ? 'var(--color-bg-active)' : 'var(--color-bg-secondary)',
                      border: '1px solid var(--color-border-subtle)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    {m.text}
                  </div>

                  {m.sources && m.sources.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {m.sources.map((src) => (
                        <span key={src.filename} className="badge badge-info" style={{ fontSize: 10 }}>
                          <FileText size={10} aria-hidden="true" />
                          {src.filename} ({Math.round(src.relevance_score * 100)}%)
                        </span>
                      ))}
                    </div>
                  )}

                  <div
                    className={`mt-1 text-[10px] ${m.role === 'user' ? 'text-right' : 'text-left'}`}
                    style={{ color: 'var(--color-text-disabled)' }}
                  >
                    {m.ts}
                  </div>
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex gap-2.5 items-center">
                <div
                  className="w-7 h-7 rounded-md shrink-0 flex items-center justify-center"
                  style={{ background: 'var(--color-bg-active)', border: '1px solid var(--color-border-subtle)' }}
                >
                  <Bot size={14} aria-hidden="true" style={{ color: 'var(--color-accent-blue)' }} />
                </div>
                <div
                  className="rounded-md px-3 py-2 text-xs"
                  style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-subtle)', color: 'var(--color-text-muted)' }}
                >
                  Searching SOP index and synthesizing answer…
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              send()
            }}
            className="flex items-center gap-2 p-3"
            style={{ borderTop: '1px solid var(--color-border-subtle)' }}
          >
            <label htmlFor="rag-query-input" className="sr-only">Ask SOP question</label>
            <input
              id="rag-query-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about SOPs, policies, supplier escalation, RFID troubleshooting…"
              className="control-input flex-1"
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!input.trim() || typing}
              aria-label="Send query"
            >
              <Send size={14} aria-hidden="true" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>

        {/* Knowledge base sidebar */}
        <div className="flex flex-col gap-4">
          <Panel title="Knowledge Base" subtitle={`${KNOWLEDGE_BASE.length} core documents`}>
            <div className="flex flex-col">
              {KNOWLEDGE_BASE.map((doc) => (
                <div
                  key={doc}
                  className="flex items-start gap-2 py-2 last:border-b-0"
                  style={{ borderBottom: '1px solid var(--color-border-subtle)', fontSize: 12 }}
                >
                  <BookOpen size={13} aria-hidden="true" className="shrink-0 mt-0.5" style={{ color: 'var(--color-text-muted)' }} />
                  <span style={{ color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>{doc}</span>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Suggested Prompts">
            <div className="flex flex-col">
              {SUGGESTED_QUERIES.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setInput(q)}
                  className="text-left py-2 text-xs transition-colors hover:underline last:border-b-0"
                  style={{
                    color: 'var(--color-accent-blue)',
                    borderBottom: '1px solid var(--color-border-subtle)',
                    lineHeight: 1.45,
                  }}
                >
                  → {q}
                </button>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}
