import type { Role } from '@/app/lib/queries'

export function MessageBubble({
  role,
  content,
}: {
  role: Role
  content: string
}) {
  if (role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] whitespace-pre-wrap break-words rounded-2xl bg-panel px-4 py-2.5">
          {content}
        </div>
      </div>
    )
  }

  // Assistant: full-width, no bubble (like the reference apps). A blinking
  // caret shows while the text is still streaming in (empty content).
  return (
    <div className="whitespace-pre-wrap break-words leading-relaxed">
      {content || <span className="inline-block animate-pulse">▍</span>}
    </div>
  )
}
