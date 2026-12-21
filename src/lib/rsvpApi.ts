import {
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
  signatureDataUrl?: string
  submittedAt: string
}

export interface SubmitRsvpInput {
  guestName: string
  status: AttendanceStatus
  guestsCount: number
  wish: string
  signatureDataUrl?: string
  existingTicketCode?: string
}

const STORAGE_KEYS = {
  rsvp: 'thiep_tot_nghiep_rsvp_v1',
  wishes: 'thiep_tot_nghiep_wishes_v1',
  ticketSeq: 'thiep_tot_nghiep_ticket_seq_v1',
} as const

/**
 * Để kết nối Google Sheets sau này:
 * 1. Tạo Apps Script Web App nhận POST JSON (guestName, status, guestsCount, wish, ticketCode)
 * 2. Dán URL Web App vào GOOGLE_SHEETS_WEBHOOK_URL bên dưới
 * 3. Khi URL khác rỗng, submitRsvp() sẽ tự động gửi song song lên Google Sheets.
 */
const GOOGLE_SHEETS_WEBHOOK_URL = ''

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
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

export function loadGuestbookWishes(): GuestbookWish[] {
  if (typeof window === 'undefined') return DEFAULT_GUESTBOOK_WISHES

  const stored =
    safeParseJson<GuestbookWish[]>(
      window.localStorage.getItem(STORAGE_KEYS.wishes),
    ) ?? []

  const seenIds = new Set(stored.map((item) => item.id))
  const merged = [
    ...stored,
    ...DEFAULT_GUESTBOOK_WISHES.filter((seed) => !seenIds.has(seed.id)),
  ]
  return merged
}

export async function submitRsvp(input: SubmitRsvpInput): Promise<{
  submission: RsvpSubmission
  wishes: GuestbookWish[]
}> {
  const cleanedName = input.guestName.trim()
  const cleanedWish = input.wish.trim()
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
    signatureDataUrl: cleanedSignature,
    submittedAt: nowIso,
  }

  window.localStorage.setItem(STORAGE_KEYS.rsvp, JSON.stringify(submission))

  if (cleanedWish || cleanedSignature) {
    const existingStored =
      safeParseJson<GuestbookWish[]>(
        window.localStorage.getItem(STORAGE_KEYS.wishes),
      ) ?? []

    const newWish: GuestbookWish = {
      id: `wish-${Date.now()}`,
      author: cleanedName,
      message:
        cleanedWish ||
        'Chúc mừng ngày tốt nghiệp thật rực rỡ và đáng nhớ!',
      signatureDataUrl: cleanedSignature,
      createdAt: nowIso,
    }

    const updatedStored = [newWish, ...existingStored]
    window.localStorage.setItem(
      STORAGE_KEYS.wishes,
      JSON.stringify(updatedStored),
    )
  }

  if (GOOGLE_SHEETS_WEBHOOK_URL) {
    try {
      await fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission),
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
