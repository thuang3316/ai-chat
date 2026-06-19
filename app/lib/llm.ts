import 'server-only'
import type { Role } from './queries'

// The only file that knows about a specific LLM provider. To swap providers,
// reimplement `streamChat` to yield text deltas and keep this signature.
export type ChatMessage = { role: Role; content: string }

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
const BASE = 'https://generativelanguage.googleapis.com/v1beta/models'

/** Stream a chat completion from Gemini, yielding incremental text chunks. */
export async function* streamChat(
  messages: ChatMessage[]
): AsyncGenerator<string> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set')

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))

  const res = await fetch(`${BASE}/${MODEL}:streamGenerateContent?alt=sse`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({ contents }),
  })

  if (!res.ok || !res.body) {
    const detail = await res.text().catch(() => '')
    throw new Error(`Gemini request failed (${res.status}): ${detail}`)
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    // Server-Sent Events are separated by a blank line.
    let sep: number
    while ((sep = buffer.indexOf('\n\n')) !== -1) {
      const event = buffer.slice(0, sep)
      buffer = buffer.slice(sep + 2)
      const text = extractText(event)
      if (text) yield text
    }
  }
}

/** Pull the text out of one SSE event (`data: {json}` lines). */
function extractText(event: string): string {
  let out = ''
  for (const line of event.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed.startsWith('data:')) continue
    const data = trimmed.slice(5).trim()
    if (!data || data === '[DONE]') continue
    try {
      const json = JSON.parse(data)
      const parts = json?.candidates?.[0]?.content?.parts
      if (Array.isArray(parts)) {
        for (const p of parts) if (typeof p.text === 'string') out += p.text
      }
    } catch {
      // Ignore keep-alive or partially-buffered lines.
    }
  }
  return out
}
