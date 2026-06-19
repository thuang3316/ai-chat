import 'server-only'
import { query } from './db'

export type Role = 'user' | 'assistant'

export type User = {
  id: string
  email: string
  name: string
  password_hash: string
}

export type Conversation = {
  id: string
  user_id: string
  title: string
  created_at: string
  updated_at: string
}

export type Message = {
  id: string
  conversation_id: string
  role: Role
  content: string
  created_at: string
}

// --- Users -----------------------------------------------------------------

export async function createUser(
  email: string,
  name: string,
  passwordHash: string
): Promise<User> {
  const rows = await query<User>(
    `INSERT INTO users (email, name, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, email, name, password_hash`,
    [email, name, passwordHash]
  )
  return rows[0]
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const rows = await query<User>(
    `SELECT id, email, name, password_hash FROM users WHERE email = $1`,
    [email]
  )
  return rows[0] ?? null
}

export async function getUserById(id: string): Promise<User | null> {
  const rows = await query<User>(
    `SELECT id, email, name, password_hash FROM users WHERE id = $1`,
    [id]
  )
  return rows[0] ?? null
}

// --- Conversations ---------------------------------------------------------

/** Conversations for a user, most recently active first (for the sidebar). */
export async function listConversations(
  userId: string
): Promise<Conversation[]> {
  return query<Conversation>(
    `SELECT id, user_id, title, created_at, updated_at
       FROM conversations
      WHERE user_id = $1
      ORDER BY updated_at DESC`,
    [userId]
  )
}

/** A single conversation, scoped to its owner (null if not found / not owned). */
export async function getConversation(
  id: string,
  userId: string
): Promise<Conversation | null> {
  const rows = await query<Conversation>(
    `SELECT id, user_id, title, created_at, updated_at
       FROM conversations
      WHERE id = $1 AND user_id = $2`,
    [id, userId]
  )
  return rows[0] ?? null
}

export async function createConversation(
  userId: string,
  title: string
): Promise<Conversation> {
  const rows = await query<Conversation>(
    `INSERT INTO conversations (user_id, title)
     VALUES ($1, $2)
     RETURNING id, user_id, title, created_at, updated_at`,
    [userId, title]
  )
  return rows[0]
}

/** Bump updated_at so the conversation rises to the top of the sidebar. */
export async function touchConversation(id: string): Promise<void> {
  await query(`UPDATE conversations SET updated_at = now() WHERE id = $1`, [id])
}

// --- Messages --------------------------------------------------------------

export async function getMessages(
  conversationId: string
): Promise<Message[]> {
  return query<Message>(
    `SELECT id, conversation_id, role, content, created_at
       FROM messages
      WHERE conversation_id = $1
      ORDER BY created_at ASC`,
    [conversationId]
  )
}

export async function addMessage(
  conversationId: string,
  role: Role,
  content: string
): Promise<Message> {
  const rows = await query<Message>(
    `INSERT INTO messages (conversation_id, role, content)
     VALUES ($1, $2, $3)
     RETURNING id, conversation_id, role, content, created_at`,
    [conversationId, role, content]
  )
  return rows[0]
}
