'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logout } from '@/app/actions/auth'
import type { Conversation } from '@/app/lib/queries'

export function Sidebar({
  conversations,
  userName,
}: {
  conversations: Pick<Conversation, 'id' | 'title'>[]
  userName: string
}) {
  const pathname = usePathname()

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-border bg-sidebar">
      <div className="p-3">
        <Link
          href="/chat"
          className="flex items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-sm font-medium transition hover:bg-panel-hover"
        >
          <span className="text-lg leading-none">+</span> New chat
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-2">
        {conversations.length === 0 ? (
          <p className="px-3 py-4 text-sm text-muted">No conversations yet.</p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {conversations.map((c) => {
              const active = pathname === `/chat/${c.id}`
              return (
                <li key={c.id}>
                  <Link
                    href={`/chat/${c.id}`}
                    title={c.title}
                    className={`block truncate rounded-lg px-3 py-2 text-sm transition ${
                      active
                        ? 'bg-panel-hover text-foreground'
                        : 'text-muted hover:bg-panel hover:text-foreground'
                    }`}
                  >
                    {c.title}
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </nav>

      <div className="border-t border-border p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm text-muted" title={userName}>
            {userName}
          </span>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-md px-2 py-1 text-sm text-muted transition hover:bg-panel hover:text-foreground"
            >
              Log out
            </button>
          </form>
        </div>
      </div>
    </aside>
  )
}
