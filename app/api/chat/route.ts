import { auth } from '@/auth'
import {
  getConversation,
  createConversation,
  getMessages,
  addMessage,
  touchConversation,
} from '@/app/lib/queries'
import { streamChat, type ChatMessage } from '@/app/lib/llm'

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return new Response('Unauthorized', { status: 401 })
  }
  const userId = session.user.id

  let body: { conversationId?: unknown; message?: unknown }
  try {
    body = await req.json()
  } catch {
    return new Response('Invalid JSON', { status: 400 })
  }

  const message = typeof body.message === 'string' ? body.message.trim() : ''
  let conversationId =
    typeof body.conversationId === 'string' ? body.conversationId : null

  if (!message) {
    return new Response('Message is required', { status: 400 })
  }

  // Resolve (and verify ownership of) or create the conversation.
  if (conversationId) {
    const convo = await getConversation(conversationId, userId)
    if (!convo) return new Response('Not found', { status: 404 })
  } else {
    const title = message.length > 80 ? message.slice(0, 80) + '…' : message
    const convo = await createConversation(userId, title)
    conversationId = convo.id
  }

  await addMessage(conversationId, 'user', message)

  const history = (await getMessages(conversationId)).map<ChatMessage>((m) => ({
    role: m.role,
    content: m.content,
  }))

  const convId = conversationId
  const encoder = new TextEncoder()

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let assistant = ''
      try {
        for await (const delta of streamChat(history)) {
          assistant += delta
          controller.enqueue(encoder.encode(delta))
        }
      } catch (err) {
        console.error('chat stream error:', err)
        const notice =
          '\n\n[Error: failed to get a response. Please try again.]'
        assistant += notice
        controller.enqueue(encoder.encode(notice))
      } finally {
        // Persist the assistant reply and bump the conversation's recency.
        if (assistant.trim()) {
          await addMessage(convId, 'assistant', assistant)
        }
        await touchConversation(convId)
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      // Lets the client learn the id of a freshly created conversation.
      'X-Conversation-Id': convId,
    },
  })
}
