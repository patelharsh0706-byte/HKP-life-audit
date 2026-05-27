'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Bot, Send, User, AlertTriangle, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { MarkdownViewer } from './markdown-viewer'

interface Message {
  role: 'user' | 'assistant'
  content: string
  streaming?: boolean
}

const SUGGESTED_PROMPTS = [
  'Give me a full life audit — scan all 15 domains for blind spots.',
  'What are my top 3 financial priorities right now?',
  'What should I focus on for career growth this quarter?',
  'Are there any time-sensitive items I might be missing?',
]

export function ChatShell() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = useCallback(async (text: string) => {
    if (!text.trim() || loading) return
    setInput('')
    setApiError(null)

    const userMsg: Message = { role: 'user', content: text.trim() }
    const newMessages = [...messages, userMsg]
    setMessages([...newMessages, { role: 'assistant', content: '', streaming: true }])
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }))
        throw new Error(err.error ?? `HTTP ${res.status}`)
      }

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      let accumulated = ''

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          accumulated += decoder.decode(value, { stream: true })
          setMessages(prev => {
            const next = [...prev]
            next[next.length - 1] = { role: 'assistant', content: accumulated, streaming: true }
            return next
          })
        }
      }

      setMessages(prev => {
        const next = [...prev]
        next[next.length - 1] = { role: 'assistant', content: accumulated, streaming: false }
        return next
      })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error'
      setApiError(msg)
      setMessages(prev => prev.slice(0, -1)) // remove the empty assistant message
    } finally {
      setLoading(false)
    }
  }, [messages, loading])

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send(input)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-3rem)]">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-slate-200 bg-white shrink-0">
        <Bot className="h-5 w-5 text-slate-700" strokeWidth={1.5} />
        <span className="font-semibold text-slate-900">Chief of Staff</span>
        <Badge variant="outline" className="text-[10px] text-slate-500">claude-sonnet-4-6</Badge>
        <Badge variant="outline" className="text-[10px] text-slate-500">16 agents · 15 domains</Badge>
        {loading && (
          <span className="ml-auto flex items-center gap-1 text-xs text-slate-400">
            <Loader2 className="h-3 w-3 animate-spin" />
            Thinking...
          </span>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 bg-slate-50 flex flex-col gap-4">
        {/* API error banner */}
        {apiError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
            <AlertTriangle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-red-700">Error</p>
              <p className="text-xs text-red-600 mt-0.5">{apiError}</p>
              {apiError.includes('ANTHROPIC_API_KEY') && (
                <p className="text-xs text-red-500 mt-1 font-mono">
                  Add ANTHROPIC_API_KEY to Frontend/.env.local, then rebuild.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Welcome + suggestions */}
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center flex-1 gap-6 py-12">
            <div className="text-center">
              <div className="h-12 w-12 rounded-full bg-slate-200 flex items-center justify-center mx-auto mb-3">
                <Bot className="h-6 w-6 text-slate-600" />
              </div>
              <h2 className="text-base font-semibold text-slate-800">Chief of Staff ready</h2>
              <p className="text-sm text-slate-500 mt-1 max-w-sm">
                Route your query across all 15 life domains. I&apos;ll delegate to the right specialist and synthesize findings.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 max-w-xl w-full">
              {SUGGESTED_PROMPTS.map(p => (
                <button
                  key={p}
                  onClick={() => send(p)}
                  className="text-left rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-600 hover:border-slate-300 hover:bg-slate-50 transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message thread */}
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            {/* Avatar */}
            <div className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
              msg.role === 'user' ? 'bg-slate-700' : 'bg-slate-200'
            }`}>
              {msg.role === 'user'
                ? <User className="h-3.5 w-3.5 text-white" />
                : <Bot className="h-3.5 w-3.5 text-slate-600" />
              }
            </div>

            {/* Bubble */}
            <div className={`max-w-2xl rounded-xl px-4 py-3 ${
              msg.role === 'user'
                ? 'bg-slate-800 text-white text-sm'
                : 'bg-white border border-slate-200'
            }`}>
              {msg.role === 'user' ? (
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              ) : msg.content ? (
                <MarkdownViewer content={msg.content} />
              ) : (
                <span className="flex gap-1 items-center text-slate-400 text-sm">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Analyzing your vault...
                </span>
              )}
              {msg.streaming && msg.content && (
                <span className="inline-block h-4 w-0.5 bg-slate-400 animate-pulse ml-0.5 align-middle" />
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-6 py-4 border-t border-slate-200 bg-white shrink-0">
        <div className="flex items-end gap-3 max-w-3xl mx-auto">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Chief of Staff anything across your 15 life domains..."
            rows={1}
            className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-slate-400 focus:ring-0 transition-colors min-h-[42px] max-h-40"
            style={{ height: 'auto' }}
            onInput={e => {
              const t = e.currentTarget
              t.style.height = 'auto'
              t.style.height = Math.min(t.scrollHeight, 160) + 'px'
            }}
          />
          <button
            onClick={() => send(input)}
            disabled={loading || !input.trim()}
            className="rounded-xl bg-slate-800 p-2.5 text-white disabled:bg-slate-200 disabled:text-slate-400 transition-colors shrink-0"
            aria-label="Send"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        <p className="text-center text-[10px] text-slate-400 mt-2">
          Enter to send · Shift+Enter for new line · Context: all 15 domains + knowledge base
        </p>
      </div>
    </div>
  )
}
