import { clerkClient } from '@clerk/nuxt/server'
import { eq } from 'drizzle-orm'
import type { H3Event } from 'h3'
import { users } from '~~/server/db/schema'

const CLERK_PIN_PREFIX = 'clerk:'

export interface AuthUser {
  id: number
  clerkUserId: string
  email: string
  name: string
  slug: string
}

function getClerkMarker(userId: string): string {
  return `${CLERK_PIN_PREFIX}${userId}`
}

function getClerkEmail(clerkUser: any): string | null {
  const emailAddresses = clerkUser?.emailAddresses as Array<{ id: string; emailAddress: string }> | undefined
  if (!emailAddresses || emailAddresses.length === 0) return null

  const primaryId = clerkUser?.primaryEmailAddressId as string | null | undefined
  const primary = emailAddresses.find(address => address.id === primaryId) ?? emailAddresses[0]
  const email = primary?.emailAddress?.trim().toLowerCase()
  return email || null
}

function getClerkDisplayName(clerkUser: any, email: string): string {
  const firstName = (clerkUser?.firstName as string | null | undefined)?.trim() ?? ''
  const lastName = (clerkUser?.lastName as string | null | undefined)?.trim() ?? ''
  const fullName = [firstName, lastName].filter(Boolean).join(' ')

  if (fullName) return fullName

  const username = (clerkUser?.username as string | null | undefined)?.trim()
  if (username) return username

  const emailName = email.split('@')[0]?.trim()
  if (emailName) return emailName

  return 'Ticket Owner'
}

async function generateUniqueSlug(baseName: string): Promise<string> {
  const baseSlug = generateSlug(baseName) || 'user'
  let slug = baseSlug
  let attempt = 1

  while (true) {
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.slug, slug)).get()
    if (!existing) return slug

    attempt += 1
    slug = `${baseSlug}-${attempt}`
  }
}

function toAuthUser(row: { id: number; email: string; name: string; slug: string; pin: string }): AuthUser {
  return {
    id: row.id,
    clerkUserId: row.pin.replace(CLERK_PIN_PREFIX, ''),
    email: row.email,
    name: row.name,
    slug: row.slug,
  }
}

export async function getCurrentAuthUser(event: H3Event): Promise<AuthUser | null> {
  const auth = event.context.auth?.()

  if (!auth?.isAuthenticated || !auth.userId) {
    return null
  }

  const marker = getClerkMarker(auth.userId)

  let localUser = await db.select().from(users).where(eq(users.pin, marker)).get()
  const clerkUser = await clerkClient(event).users.getUser(auth.userId)
  const email = getClerkEmail(clerkUser)

  if (!email) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Signed-in user does not have a verified email address in Clerk',
    })
  }

  const name = getClerkDisplayName(clerkUser, email)
  const now = new Date().toISOString()

  if (!localUser) {
    localUser = await db.select().from(users).where(eq(users.email, email)).get()
  }

  if (!localUser) {
    const slug = await generateUniqueSlug(name)
    const inserted = await db.insert(users).values({
      email,
      pin: marker,
      name,
      slug,
      createdAt: now,
      updatedAt: now,
    }).returning()

    return toAuthUser(inserted[0])
  }

  const updates: { email?: string; name?: string; pin?: string; updatedAt?: string } = {}

  if (localUser.pin !== marker) updates.pin = marker
  if (localUser.email !== email) updates.email = email
  if (localUser.name !== name) updates.name = name

  if (Object.keys(updates).length > 0) {
    updates.updatedAt = now
    await db.update(users).set(updates).where(eq(users.id, localUser.id))
    localUser = { ...localUser, ...updates }
  }

  return toAuthUser(localUser)
}

export async function requireAuth(event: H3Event): Promise<AuthUser> {
  const user = await getCurrentAuthUser(event)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  return user
}

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
