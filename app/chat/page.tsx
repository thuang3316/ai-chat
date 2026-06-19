import { ChatThread } from '@/app/components/ChatThread'

// New chat: empty thread with the centered greeting + composer.
export default function NewChatPage() {
  return <ChatThread initialMessages={[]} />
}
