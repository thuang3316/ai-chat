import { verifySession } from '@/app/lib/dal'
import { listConversations } from '@/app/lib/queries'
import { Sidebar } from '@/app/components/Sidebar'

// Shared shell for /chat and /chat/[id]: the sidebar + conversation list.
export default async function ChatLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { userId, name, email } = await verifySession()
  const conversations = await listConversations(userId)

  return (
    <div className="flex h-screen">
      <Sidebar
        conversations={conversations.map((c) => ({ id: c.id, title: c.title }))}
        userName={name || email}
      />
      <main className="flex h-screen min-w-0 flex-1 flex-col">{children}</main>
    </div>
  )
}
