'use client'

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { useRouter } from 'next/navigation'
import type { Role } from '@/app/lib/queries'
import { MessageBubble } from './MessageBubble'

type UIMessage = { id: string; role: Role; content: string }

export function ChatThread({
  conversationId: initialConversationId,
  initialMessages,
}: {
  conversationId?: string
  initialMessages: UIMessage[]
}) {
  const router = useRouter()
  const [messages, setMessages] = useState<UIMessage[]>(initialMessages)
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)

  // Track the conversation id locally so a chat that starts on /chat (no id)
  // can keep appending to the same conversation once the server creates it.
  const convIdRef = useRef<string | undefined>(initialConversationId)

  const bottomRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send() {
    const text = input.trim()
    if (!text || streaming) return

    setInput('')
    setStreaming(true)

    const userMsg: UIMessage = { id: crypto.randomUUID(), role: 'user', content: text }
    const assistantId = crypto.randomUUID()
    // Append the user message plus an empty assistant message to stream into.
    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantId, role: 'assistant', content: '' },
    ])

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: convIdRef.current,
          message: text,
        }),
      })

      if (!res.ok || !res.body) {
        throw new Error(`Request failed (${res.status})`)
      }

      const wasNew = !convIdRef.current
      const returnedId = res.headers.get('X-Conversation-Id')
      if (returnedId) convIdRef.current = returnedId

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: m.content + chunk } : m
          )
        )
      }

      // For a brand-new conversation, reflect the id in the URL without a
      // remount (keeps the streamed text on screen), then refresh so the
      // sidebar picks up the new conversation. For existing ones, just
      // refresh to re-sort the sidebar by recency.
      if (wasNew && returnedId) {
        window.history.replaceState(null, '', `/chat/${returnedId}`)
      }
      router.refresh()
    } catch (err) {
      console.error(err)
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content:
                  m.content ||
                  'Something went wrong. Please try again.',
              }
            : m
        )
      )
    } finally {
      setStreaming(false)
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    send()
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const isEmpty = messages.length === 0

  const composer = (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex items-end gap-2 rounded-2xl border border-border bg-panel px-3 py-2.5">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="How can I help you today?"
          className="max-h-40 flex-1 resize-none bg-transparent py-1.5 outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={!input.trim() || streaming}
          className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-accent-foreground transition hover:opacity-90 disabled:opacity-40"
        >
          Send
        </button>
      </div>
    </form>
  )

  if (isEmpty) {
    // Centered greeting + composer, like the empty-state screenshots.
    return (
      <div className="flex h-full flex-col items-center justify-center px-4">
        <h1 className="mb-8 text-3xl font-semibold">
          How can I help you today?
        </h1>
        <div className="w-full max-w-2xl">{composer}</div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
          {messages.map((m) => (
            <MessageBubble key={m.id} role={m.role} content={m.content} />
          ))}
          <div ref={bottomRef} />
        </div>
      </div>
      <div className="px-4 pb-6">
        <div className="mx-auto max-w-2xl">{composer}</div>
      </div>
    </div>
  )
}
