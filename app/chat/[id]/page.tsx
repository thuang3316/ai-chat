import { notFound } from 'next/navigation'
import { verifySession } from '@/app/lib/dal'
import { getConversation, getMessages } from '@/app/lib/queries'
import { ChatThread } from '@/app/components/ChatThread'

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { userId } = await verifySession()

  // Ownership check: only the owner can load this conversation.
  const conversation = await getConversation(id, userId)
  if (!conversation) notFound()

  const messages = await getMessages(id)

  return (
    <ChatThread
      conversationId={id}
      initialMessages={messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
      }))}
    />
  )
}
