import {
  COMMUNITY_REACTIONS,
  DEFAULT_GUESTBOOK_WISHES,
  type GuestbookWish,
} from '../data/invitation'
import type { InvitationConfig } from './invitationConfig'
import { supabase } from './supabaseClient'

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

export interface HostGuestLink {
  id: string
  guestName: string
  isSent: boolean
  sortOrder: number
}

export interface HostDashboardData {
  rsvps: RsvpSubmission[]
  wishes: GuestbookWish[]
  guestLinks: HostGuestLink[]
  zaloTemplate: string
  config: Partial<InvitationConfig>
}

// Local device convenience keys ONLY (never the source of truth — DB is Supabase Postgres)
const MY_PASS_CACHE_KEY = 'thiep_tot_nghiep_my_pass_v2'
const HOST_SESSION_TOKEN_KEY = 'thiep_tot_nghiep_host_token_v1'

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function loadMySavedRsvp(): RsvpSubmission | null {
  if (typeof window === 'undefined') return null
  return safeParseJson<RsvpSubmission>(
    window.localStorage.getItem(MY_PASS_CACHE_KEY),
  )
}

export function saveMySavedRsvp(submission: RsvpSubmission | null): void {
  if (typeof window === 'undefined') return
  try {
    if (submission) {
      window.localStorage.setItem(MY_PASS_CACHE_KEY, JSON.stringify(submission))
    } else {
      window.localStorage.removeItem(MY_PASS_CACHE_KEY)
    }
  } catch {
    // Ignore storage error
  }
}

export function getStoredHostToken(): string {
  if (typeof window === 'undefined') return ''
  return window.sessionStorage.getItem(HOST_SESSION_TOKEN_KEY)?.trim() ?? ''
}

export function setStoredHostToken(token: string): void {
  if (typeof window === 'undefined') return
  window.sessionStorage.setItem(HOST_SESSION_TOKEN_KEY, token)
}

export function clearStoredHostToken(): void {
  if (typeof window === 'undefined') return
  window.sessionStorage.removeItem(HOST_SESSION_TOKEN_KEY)
}

// ---------- PUBLIC GUEST READ / WRITE APIS (SUPABASE POSTGRES) ----------

interface DbWishRow {
  id: string
  legacy_key: string | null
  author: string
  role_tag: string | null
  message: string
  photo_data_url: string | null
  signature_data_url: string | null
  is_seed: boolean
  is_hidden: boolean
  created_at: string
}

function mapWishRow(row: DbWishRow): GuestbookWish {
  return {
    id: row.id,
    author: row.author,
    roleTag: row.role_tag ?? undefined,
    message: row.message,
    photoDataUrl: row.photo_data_url ?? undefined,
    signatureDataUrl: row.signature_data_url ?? undefined,
    isSeed: row.is_seed,
    hidden: row.is_hidden,
    createdAt: row.created_at,
  }
}

export async function fetchVisibleWishes(): Promise<GuestbookWish[]> {
  if (!supabase) return DEFAULT_GUESTBOOK_WISHES
  try {
    const { data, error } = await supabase
      .from('guestbook_wishes')
      .select(
        'id, legacy_key, author, role_tag, message, photo_data_url, signature_data_url, is_seed, is_hidden, created_at',
      )
      .order('created_at', { ascending: false })
      .limit(60)

    if (error || !data) return DEFAULT_GUESTBOOK_WISHES
    return (data as DbWishRow[]).map(mapWishRow)
  } catch {
    return DEFAULT_GUESTBOOK_WISHES
  }
}

export async function fetchReactionCountsFromDb(): Promise<{
  reactions: Record<string, number>
  heartCheers: number
}> {
  const defaults: Record<string, number> = {}
  COMMUNITY_REACTIONS.forEach((r) => {
    defaults[r.id] = r.baseCount
  })
  let heartCheers = 48

  if (!supabase) return { reactions: defaults, heartCheers }

  try {
    const { data, error } = await supabase
      .from('reaction_counts')
      .select('id, count')

    if (error || !data) return { reactions: defaults, heartCheers }

    for (const row of data as { id: string; count: number }[]) {
      if (row.id === 'heart_cheers') {
        heartCheers = row.count
      } else {
        defaults[row.id] = row.count
      }
    }
    return { reactions: defaults, heartCheers }
  } catch {
    return { reactions: defaults, heartCheers }
  }
}

export async function incrementReactionInDb(
  counterId: string,
): Promise<number | null> {
  if (!supabase) return null
  try {
    const { data, error } = await supabase.rpc('increment_reaction', {
      p_counter_id: counterId,
    })
    if (error || typeof data !== 'number') return null
    return data
  } catch {
    return null
  }
}

export async function submitRsvp(input: SubmitRsvpInput): Promise<{
  submission: RsvpSubmission
  wishes: GuestbookWish[]
}> {
  if (!supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED')
  }

  const { data, error } = await supabase.rpc('submit_rsvp_entry', {
    p_guest_name: input.guestName.trim(),
    p_status: input.status,
    p_guests_count: input.status === 'attending' ? Math.max(1, input.guestsCount) : 0,
    p_wish: input.wish.trim(),
    p_role_tag: input.roleTag?.trim() || null,
    p_photo_data_url: input.photoDataUrl?.trim() || null,
    p_signature_data_url: input.signatureDataUrl?.trim() || null,
    p_existing_ticket_code: input.existingTicketCode?.trim() || null,
  })

  if (error || !data) {
    throw new Error(error?.message || 'RSVP_SUBMIT_FAILED')
  }

  const submission = data as RsvpSubmission
  saveMySavedRsvp(submission)
  const wishes = await fetchVisibleWishes()

  return { submission, wishes }
}

// ---------- PIN-PROTECTED HOST ADMIN APIS (SUPABASE RPC) ----------

export async function hostLoginWithPin(
  pin: string,
): Promise<{ ok: boolean; token?: string }> {
  if (!supabase) return { ok: false }
  const { data, error } = await supabase.rpc('host_login', {
    p_pin: pin.trim(),
  })
  if (error || !data) return { ok: false }
  const res = data as { ok?: boolean; token?: string }
  if (res.ok && res.token) {
    setStoredHostToken(res.token)
    return { ok: true, token: res.token }
  }
  return { ok: false }
}

export async function hostFetchDashboard(
  token: string,
): Promise<HostDashboardData> {
  if (!supabase) throw new Error('SUPABASE_NOT_CONFIGURED')
  const { data, error } = await supabase.rpc('host_get_dashboard', {
    p_token: token,
  })
  if (error || !data) {
    if (error?.message?.includes('UNAUTHORIZED_HOST')) {
      clearStoredHostToken()
      throw new Error('UNAUTHORIZED_HOST')
    }
    throw new Error(error?.message || 'LOAD_DASHBOARD_FAILED')
  }
  return data as HostDashboardData
}

export async function hostToggleWishHidden(
  token: string,
  wishId: string,
): Promise<void> {
  if (!supabase) throw new Error('SUPABASE_NOT_CONFIGURED')
  const { error } = await supabase.rpc('host_toggle_wish_hidden', {
    p_token: token,
    p_wish_id: wishId,
  })
  if (error) throw new Error(error.message)
}

export async function hostHideSeedWishes(token: string): Promise<void> {
  if (!supabase) throw new Error('SUPABASE_NOT_CONFIGURED')
  const { error } = await supabase.rpc('host_hide_seed_wishes', {
    p_token: token,
  })
  if (error) throw new Error(error.message)
}

export async function hostDeleteWish(
  token: string,
  wishId: string,
): Promise<void> {
  if (!supabase) throw new Error('SUPABASE_NOT_CONFIGURED')
  const { error } = await supabase.rpc('host_delete_wish', {
    p_token: token,
    p_wish_id: wishId,
  })
  if (error) throw new Error(error.message)
}

export async function hostDeleteRsvp(
  token: string,
  rsvpId: string,
): Promise<void> {
  if (!supabase) throw new Error('SUPABASE_NOT_CONFIGURED')
  const { error } = await supabase.rpc('host_delete_rsvp', {
    p_token: token,
    p_rsvp_id: rsvpId,
  })
  if (error) throw new Error(error.message)

  const cached = loadMySavedRsvp()
  if (cached && cached.id === rsvpId) {
    saveMySavedRsvp(null)
  }
}

export async function hostClearAllRsvps(token: string): Promise<void> {
  if (!supabase) throw new Error('SUPABASE_NOT_CONFIGURED')
  const { error } = await supabase.rpc('host_clear_rsvps', {
    p_token: token,
  })
  if (error) throw new Error(error.message)
  saveMySavedRsvp(null)
}

export async function hostSyncGuestLinks(
  token: string,
  names: string[],
  zaloTemplate: string,
): Promise<void> {
  if (!supabase) throw new Error('SUPABASE_NOT_CONFIGURED')
  const { error } = await supabase.rpc('host_sync_guest_links', {
    p_token: token,
    p_names: names,
    p_zalo_template: zaloTemplate,
  })
  if (error) throw new Error(error.message)
}

export async function hostToggleGuestSent(
  token: string,
  guestName: string,
  forceSent?: boolean,
): Promise<void> {
  if (!supabase) throw new Error('SUPABASE_NOT_CONFIGURED')
  const { error } = await supabase.rpc('host_toggle_guest_sent', {
    p_token: token,
    p_guest_name: guestName,
    p_force_sent: forceSent ?? null,
  })
  if (error) throw new Error(error.message)
}

export async function hostChangePin(
  token: string,
  newPin: string,
): Promise<void> {
  if (!supabase) throw new Error('SUPABASE_NOT_CONFIGURED')
  const { error } = await supabase.rpc('host_change_pin', {
    p_token: token,
    p_new_pin: newPin.trim(),
  })
  if (error) throw new Error(error.message)
}
