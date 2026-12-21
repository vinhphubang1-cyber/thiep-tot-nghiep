import {
  COMMUNITY_REACTIONS,
  DEFAULT_GUESTBOOK_WISHES,
  type GuestbookWish,
} from '../data/invitation'

export type AttendanceStatus = 'attending' | 'declined'

export interface RsvpSubmission {
  id: string
  ticketCode: string
  guestName: string
  status: AttendanceStatus
  guestsCount: number
  wish: string
  roleTag?: string
  photoDataUrl?: string
  signatureDataUrl?: string
  submittedAt: string
}

export interface SubmitRsvpInput {
  guestName: string
  status: AttendanceStatus
  guestsCount: number
  wish: string
  roleTag?: string
  photoDataUrl?: string
  signatureDataUrl?: string
  existingTicketCode?: string
}

const STORAGE_KEYS = {
  rsvp: 'thiep_tot_nghiep_rsvp_v1',
  rsvpList: 'thiep_tot_nghiep_rsvp_list_v1',
  wishes: 'thiep_tot_nghiep_wishes_v1',
  hiddenWishes: 'thiep_tot_nghiep_hidden_wishes_v1',
  deletedWishes: 'thiep_tot_nghiep_deleted_wishes_v1',
  ticketSeq: 'thiep_tot_nghiep_ticket_seq_v1',
  reactions: 'thiep_tot_nghiep_reactions_v1',
  webhookOverride: 'thiep_tot_nghiep_sheets_webhook_v1',
} as const

/**
 * Dán URL Google Apps Script Web App của bạn vào đây để đồng bộ RSVP & Lưu bút trực tiếp lên Google Sheets.
 * (Hoặc cấu hình nhanh ngay trong giao diện Chủ Tiệc ?host=1)
 */
const DEFAULT_GOOGLE_SHEETS_WEBHOOK_URL = ''

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function loadIdSet(key: string): Set<string> {
  if (typeof window === 'undefined') return new Set()
  const arr = safeParseJson<string[]>(window.localStorage.getItem(key)) ?? []
  return new Set(arr)
}

function saveIdSet(key: string, set: Set<string>): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(Array.from(set)))
  } catch {
    // Ignore storage quota errors
  }
}

export function getGoogleSheetsWebhookUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_GOOGLE_SHEETS_WEBHOOK_URL
  return (
    window.localStorage.getItem(STORAGE_KEYS.webhookOverride)?.trim() ||
    DEFAULT_GOOGLE_SHEETS_WEBHOOK_URL
  )
}

export function saveGoogleSheetsWebhookUrl(url: string): void {
  if (typeof window === 'undefined') return
  const cleaned = url.trim()
  if (cleaned) {
    window.localStorage.setItem(STORAGE_KEYS.webhookOverride, cleaned)
  } else {
    window.localStorage.removeItem(STORAGE_KEYS.webhookOverride)
  }
}

function allocateTicketCode(): string {
  const currentRaw = window.localStorage.getItem(STORAGE_KEYS.ticketSeq)
  const current = currentRaw ? Number.parseInt(currentRaw, 10) : 17
  const next = Number.isFinite(current) ? current + 1 : 18
  window.localStorage.setItem(STORAGE_KEYS.ticketSeq, String(next))
  return `#${String(next).padStart(3, '0')}`
}

export function loadSavedRsvp(): RsvpSubmission | null {
  if (typeof window === 'undefined') return null
  return safeParseJson<RsvpSubmission>(
    window.localStorage.getItem(STORAGE_KEYS.rsvp),
  )
}

export function loadAllRsvps(): RsvpSubmission[] {
  if (typeof window === 'undefined') return []
  const list =
    safeParseJson<RsvpSubmission[]>(
      window.localStorage.getItem(STORAGE_KEYS.rsvpList),
    ) ?? []
  if (list.length > 0) return list
  const single = loadSavedRsvp()
  return single ? [single] : []
}

export function deleteRsvpById(rsvpId: string): {
  rsvps: RsvpSubmission[]
  activeRsvp: RsvpSubmission | null
} {
  const remaining = loadAllRsvps().filter((item) => item.id !== rsvpId)
  try {
    window.localStorage.setItem(STORAGE_KEYS.rsvpList, JSON.stringify(remaining))
    const currentSingle = loadSavedRsvp()
    if (currentSingle && currentSingle.id === rsvpId) {
      if (remaining[0]) {
        window.localStorage.setItem(
          STORAGE_KEYS.rsvp,
          JSON.stringify(remaining[0]),
        )
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.rsvp)
      }
    }
  } catch {
    // Ignore storage error
  }
  return {
    rsvps: remaining,
    activeRsvp: loadSavedRsvp(),
  }
}

export function clearAllRsvps(): {
  rsvps: RsvpSubmission[]
  activeRsvp: RsvpSubmission | null
} {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.rsvpList)
    window.localStorage.removeItem(STORAGE_KEYS.rsvp)
  } catch {
    // Ignore storage error
  }
  return { rsvps: [], activeRsvp: null }
}

export function loadGuestbookWishes(options?: {
  includeHidden?: boolean
}): GuestbookWish[] {
  const includeHidden = options?.includeHidden ?? false
  if (typeof window === 'undefined') return DEFAULT_GUESTBOOK_WISHES

  const stored =
    safeParseJson<GuestbookWish[]>(
      window.localStorage.getItem(STORAGE_KEYS.wishes),
    ) ?? []
  const hiddenIds = loadIdSet(STORAGE_KEYS.hiddenWishes)
  const deletedIds = loadIdSet(STORAGE_KEYS.deletedWishes)

  const seenIds = new Set(stored.map((item) => item.id))
  const combined = [
    ...stored,
    ...DEFAULT_GUESTBOOK_WISHES.filter((seed) => !seenIds.has(seed.id)),
  ]

  return combined
    .filter((item) => !deletedIds.has(item.id))
    .map((item) => ({
      ...item,
      hidden: hiddenIds.has(item.id),
    }))
    .filter((item) => includeHidden || !item.hidden)
}

export function toggleWishHidden(wishId: string): {
  visibleWishes: GuestbookWish[]
  allWishes: GuestbookWish[]
} {
  const hiddenIds = loadIdSet(STORAGE_KEYS.hiddenWishes)
  if (hiddenIds.has(wishId)) {
    hiddenIds.delete(wishId)
  } else {
    hiddenIds.add(wishId)
  }
  saveIdSet(STORAGE_KEYS.hiddenWishes, hiddenIds)

  return {
    visibleWishes: loadGuestbookWishes({ includeHidden: false }),
    allWishes: loadGuestbookWishes({ includeHidden: true }),
  }
}

export function deleteWishById(wishId: string): {
  visibleWishes: GuestbookWish[]
  allWishes: GuestbookWish[]
} {
  // Remove from custom stored wishes if present
  const existingStored =
    safeParseJson<GuestbookWish[]>(
      window.localStorage.getItem(STORAGE_KEYS.wishes),
    ) ?? []
  const filteredStored = existingStored.filter((item) => item.id !== wishId)
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.wishes,
      JSON.stringify(filteredStored),
    )
  } catch {
    // Ignore storage error
  }

  // Also record in deletedIds so seed wishes stay deleted too
  const deletedIds = loadIdSet(STORAGE_KEYS.deletedWishes)
  deletedIds.add(wishId)
  saveIdSet(STORAGE_KEYS.deletedWishes, deletedIds)

  const hiddenIds = loadIdSet(STORAGE_KEYS.hiddenWishes)
  if (hiddenIds.delete(wishId)) {
    saveIdSet(STORAGE_KEYS.hiddenWishes, hiddenIds)
  }

  return {
    visibleWishes: loadGuestbookWishes({ includeHidden: false }),
    allWishes: loadGuestbookWishes({ includeHidden: true }),
  }
}

export function hideAllSeedWishes(): {
  visibleWishes: GuestbookWish[]
  allWishes: GuestbookWish[]
} {
  const hiddenIds = loadIdSet(STORAGE_KEYS.hiddenWishes)
  DEFAULT_GUESTBOOK_WISHES.forEach((seed) => hiddenIds.add(seed.id))
  saveIdSet(STORAGE_KEYS.hiddenWishes, hiddenIds)

  return {
    visibleWishes: loadGuestbookWishes({ includeHidden: false }),
    allWishes: loadGuestbookWishes({ includeHidden: true }),
  }
}

export function loadReactionCounts(): Record<string, number> {
  const defaults: Record<string, number> = {}
  COMMUNITY_REACTIONS.forEach((item) => {
    defaults[item.id] = item.baseCount
  })
  if (typeof window === 'undefined') return defaults

  const stored =
    safeParseJson<Record<string, number>>(
      window.localStorage.getItem(STORAGE_KEYS.reactions),
    ) ?? {}

  const merged: Record<string, number> = { ...defaults }
  COMMUNITY_REACTIONS.forEach((item) => {
    const val = stored[item.id]
    if (
      typeof val === 'number' &&
      Number.isFinite(val) &&
      val >= item.baseCount
    ) {
      merged[item.id] = val
    }
  })
  return merged
}

export function incrementReactionCount(id: string): Record<string, number> {
  const current = loadReactionCounts()
  const updated = {
    ...current,
    [id]: (current[id] ?? 0) + 1,
  }
  try {
    window.localStorage.setItem(STORAGE_KEYS.reactions, JSON.stringify(updated))
  } catch {
    // Ignore storage quota errors
  }
  return updated
}

export async function submitRsvp(input: SubmitRsvpInput): Promise<{
  submission: RsvpSubmission
  wishes: GuestbookWish[]
}> {
  const cleanedName = input.guestName.trim()
  const cleanedWish = input.wish.trim()
  const cleanedRole = input.roleTag?.trim() || undefined
  const cleanedPhoto = input.photoDataUrl?.trim() || undefined
  const cleanedSignature = input.signatureDataUrl?.trim() || undefined
  const nowIso = new Date().toISOString()

  const ticketCode = input.existingTicketCode || allocateTicketCode()

  const submission: RsvpSubmission = {
    id: `rsvp-${Date.now()}`,
    ticketCode,
    guestName: cleanedName,
    status: input.status,
    guestsCount: input.status === 'attending' ? Math.max(1, input.guestsCount) : 0,
    wish: cleanedWish,
    roleTag: cleanedRole,
    photoDataUrl: cleanedPhoto,
    signatureDataUrl: cleanedSignature,
    submittedAt: nowIso,
  }

  try {
    window.localStorage.setItem(STORAGE_KEYS.rsvp, JSON.stringify(submission))

    const existingList = loadAllRsvps().filter(
      (item) => item.ticketCode !== submission.ticketCode,
    )
    window.localStorage.setItem(
      STORAGE_KEYS.rsvpList,
      JSON.stringify([submission, ...existingList]),
    )
  } catch {
    const compactSubmission = { ...submission, photoDataUrl: undefined }
    window.localStorage.setItem(
      STORAGE_KEYS.rsvp,
      JSON.stringify(compactSubmission),
    )
  }

  if (cleanedWish || cleanedSignature || cleanedPhoto || cleanedRole) {
    const existingStored =
      safeParseJson<GuestbookWish[]>(
        window.localStorage.getItem(STORAGE_KEYS.wishes),
      ) ?? []

    const newWish: GuestbookWish = {
      id: `wish-${Date.now()}`,
      author: cleanedName,
      roleTag: cleanedRole,
      message:
        cleanedWish ||
        'Chúc mừng ngày tốt nghiệp thật rực rỡ và đáng nhớ!',
      photoDataUrl: cleanedPhoto,
      signatureDataUrl: cleanedSignature,
      createdAt: nowIso,
    }

    const updatedStored = [newWish, ...existingStored]
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.wishes,
        JSON.stringify(updatedStored),
      )
    } catch {
      const lighterStored = [
        { ...newWish, photoDataUrl: undefined },
        ...existingStored.slice(0, 12),
      ]
      window.localStorage.setItem(
        STORAGE_KEYS.wishes,
        JSON.stringify(lighterStored),
      )
    }
  }

  const webhookUrl = getGoogleSheetsWebhookUrl()
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketCode: submission.ticketCode,
          guestName: submission.guestName,
          status: submission.status,
          guestsCount: submission.guestsCount,
          roleTag: submission.roleTag ?? '',
          wish: submission.wish,
          hasSignature: Boolean(submission.signatureDataUrl),
          submittedAt: submission.submittedAt,
        }),
      })
    } catch {
      // Fall back gracefully to local persistence if offline
    }
  }

  return {
    submission,
    wishes: loadGuestbookWishes(),
  }
}
