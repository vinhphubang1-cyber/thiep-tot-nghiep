import {
  COMMUNITY_REACTIONS,
  DEFAULT_GUESTBOOK_WISHES,
  type GuestbookWish,
} from '../data/invitation'
import {
  normalizeGuestSession,
  type GuestInviteSession,
} from '../utils/guestSession'
import type { InvitationConfig } from './invitationConfig'
import { supabase } from './supabaseClient'

export type AttendanceStatus = 'attending' | 'declined'

export interface RsvpSubmission {
  id: string
  ticketCode: string
  inviteCode?: string | null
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
  inviteCode?: string
  status: AttendanceStatus
  guestsCount: number
  wish: string
  roleTag?: string
  photoDataUrl?: string
  photoBlob?: Blob | null
  signatureDataUrl?: string
}

export interface HostGuestLink {
  id: string
  guestName: string
  inviteCode?: string
  inviteSession?: GuestInviteSession
  isSent: boolean
  sortOrder: number
}

export interface VerifiedGuestInvite {
  valid: boolean
  guestName?: string
  inviteCode?: string
  inviteSession?: GuestInviteSession
  existingRsvp?: RsvpSubmission | null
}

export interface PhotoboothGallerySettings {
  uploadsOpen: boolean
  closedNotice: string
}

export interface PhotoboothPost {
  id: string
  guestName: string
  caption: string
  frameKey: string
  layoutKey: string
  imageUrl: string
  likesCount: number
  hidden?: boolean
  createdAt: string
}

export const DEFAULT_GALLERY_SETTINGS: PhotoboothGallerySettings = {
  uploadsOpen: false,
  closedNotice:
    'Tới ngày tốt nghiệp nhớ chụp cùng tui rồi đăng lên kho ảnh chung nhé!',
}

export interface HostDashboardData {
  rsvps: RsvpSubmission[]
  wishes: GuestbookWish[]
  guestLinks: HostGuestLink[]
  zaloTemplate: string
  config: Partial<InvitationConfig>
  gallerySettings?: PhotoboothGallerySettings
  photoboothPosts?: PhotoboothPost[]
}

const HOST_SESSION_TOKEN_KEY = 'thiep_tot_nghiep_host_token_v1'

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

export async function verifyGuestInvite(
  guestName: string,
  inviteCode: string,
): Promise<VerifiedGuestInvite> {
  const cleanName = guestName.trim()
  const cleanCode = inviteCode.trim()
  if (!supabase || !cleanName || !cleanCode) {
    return { valid: false }
  }

  try {
    const { data, error } = await supabase.rpc('verify_guest_invite', {
      p_guest_name: cleanName,
      p_invite_code: cleanCode,
    })

    if (error || !data) return { valid: false }
    const res = data as {
      valid?: boolean
      guestName?: string
      inviteCode?: string
      inviteSession?: string
      existingRsvp?: RsvpSubmission | null
    }
    if (res.valid && res.guestName && res.inviteCode) {
      return {
        valid: true,
        guestName: res.guestName,
        inviteCode: res.inviteCode,
        inviteSession: normalizeGuestSession(res.inviteSession),
        existingRsvp: res.existingRsvp ?? null,
      }
    }
    return { valid: false }
  } catch {
    return { valid: false }
  }
}

export interface ThankYouCodeLookupResult {
  ok: boolean
  valid: boolean
  guestName?: string
  inviteCode?: string
  rateLimited?: boolean
}

export async function lookupThankYouGuestByCode(
  code: string,
): Promise<ThankYouCodeLookupResult> {
  const cleanCode = code.trim()
  if (!/^[A-Za-z0-9]{5}$/.test(cleanCode)) {
    return { ok: true, valid: false }
  }

  try {
    const res = await fetch('/api/thankyou-lookup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ code: cleanCode }),
    })

    const data = (await res.json().catch(() => null)) as
      | ThankYouCodeLookupResult
      | null

    if (res.status === 429 || data?.rateLimited) {
      return { ok: false, valid: false, rateLimited: true }
    }

    if (!res.ok || !data) {
      return { ok: false, valid: false }
    }

    return {
      ok: Boolean(data.ok),
      valid: Boolean(data.valid),
      guestName: data.guestName,
      inviteCode: data.inviteCode,
    }
  } catch {
    return { ok: false, valid: false }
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

export async function submitRsvp(input: SubmitRsvpInput & { honeypot?: string }): Promise<{
  submission: RsvpSubmission
  wishes: GuestbookWish[]
}> {
  const guestsCount =
    input.status === 'attending' ? Math.max(1, input.guestsCount) : 0

  let res: Response
  if (input.photoBlob) {
    const form = new FormData()
    form.append('guestName', input.guestName.trim())
    if (input.inviteCode?.trim()) {
      form.append('inviteCode', input.inviteCode.trim())
    }
    form.append('status', input.status)
    form.append('guestsCount', String(guestsCount))
    form.append('wish', input.wish.trim())
    if (input.roleTag?.trim()) {
      form.append('roleTag', input.roleTag.trim())
    }
    if (input.signatureDataUrl?.trim()) {
      form.append('signatureDataUrl', input.signatureDataUrl.trim())
    }
    form.append('website', input.honeypot ?? '')
    form.append('photo', input.photoBlob, 'memory.jpg')

    res = await fetch('/api/rsvp', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
      },
      body: form,
    })
  } else {
    res = await fetch('/api/rsvp', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        guestName: input.guestName.trim(),
        inviteCode: input.inviteCode?.trim() || undefined,
        status: input.status,
        guestsCount,
        wish: input.wish.trim(),
        roleTag: input.roleTag?.trim() || '',
        photoDataUrl: input.photoDataUrl?.trim() || undefined,
        signatureDataUrl: input.signatureDataUrl?.trim() || undefined,
        website: input.honeypot ?? '',
      }),
    })
  }

  const payload = (await res.json().catch(() => ({}))) as {
    submission?: RsvpSubmission
    error?: string
    message?: string
  }

  if (!res.ok || !payload.submission) {
    throw new Error(
      payload.message || payload.error || 'Chưa thể gửi phản hồi lúc này. Bạn vui lòng thử lại sau nhé.',
    )
  }

  const wishes = await fetchVisibleWishes()
  return { submission: payload.submission, wishes }
}

// ---------- PIN-PROTECTED HOST ADMIN APIS (SUPABASE RPC) ----------

export async function hostLoginWithPin(pin: string): Promise<{
  ok: boolean
  token?: string
  locked?: boolean
  retryAfterSeconds?: number
  attemptsRemaining?: number
}> {
  if (!supabase) return { ok: false }
  const { data, error } = await supabase.rpc('host_login', {
    p_pin: pin.trim(),
  })
  if (error || !data) return { ok: false }
  const res = data as {
    ok?: boolean
    token?: string
    locked?: boolean
    retryAfterSeconds?: number
    attemptsRemaining?: number
  }
  if (res.ok && res.token) {
    setStoredHostToken(res.token)
    return { ok: true, token: res.token }
  }
  return {
    ok: false,
    locked: Boolean(res.locked),
    retryAfterSeconds:
      typeof res.retryAfterSeconds === 'number' ? res.retryAfterSeconds : undefined,
    attemptsRemaining:
      typeof res.attemptsRemaining === 'number' ? res.attemptsRemaining : undefined,
  }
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
}

export async function hostClearAllRsvps(token: string): Promise<void> {
  if (!supabase) throw new Error('SUPABASE_NOT_CONFIGURED')
  const { error } = await supabase.rpc('host_clear_rsvps', {
    p_token: token,
  })
  if (error) throw new Error(error.message)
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

export async function hostSetGuestSession(
  token: string,
  guestName: string,
  session: GuestInviteSession,
): Promise<void> {
  if (!supabase) throw new Error('SUPABASE_NOT_CONFIGURED')
  const { error } = await supabase.rpc('host_set_guest_session', {
    p_token: token,
    p_guest_name: guestName,
    p_session: session,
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

// ---------- SHARED PHOTOBOOTH GALLERY APIS (PUBLIC + HOST) ----------

interface DbPhotoboothPostRow {
  id: string
  guest_name: string
  caption: string
  frame_key: string
  layout_key: string
  image_url: string
  likes_count: number
  is_hidden: boolean
  created_at: string
}

function mapPhotoboothRow(row: DbPhotoboothPostRow): PhotoboothPost {
  return {
    id: row.id,
    guestName: row.guest_name,
    caption: row.caption ?? '',
    frameKey: row.frame_key,
    layoutKey: row.layout_key,
    imageUrl: row.image_url,
    likesCount: row.likes_count ?? 0,
    hidden: row.is_hidden,
    createdAt: row.created_at,
  }
}

export async function fetchGallerySettings(): Promise<PhotoboothGallerySettings> {
  if (!supabase) return DEFAULT_GALLERY_SETTINGS
  try {
    const { data, error } = await supabase
      .from('gallery_settings')
      .select('uploads_open, closed_notice')
      .eq('id', 'default')
      .maybeSingle()

    if (error || !data) return DEFAULT_GALLERY_SETTINGS
    const row = data as { uploads_open?: boolean; closed_notice?: string }
    return {
      uploadsOpen: Boolean(row.uploads_open),
      closedNotice:
        row.closed_notice?.trim() || DEFAULT_GALLERY_SETTINGS.closedNotice,
    }
  } catch {
    return DEFAULT_GALLERY_SETTINGS
  }
}

export async function fetchVisiblePhotoboothPosts(): Promise<PhotoboothPost[]> {
  if (!supabase) return []
  try {
    const { data, error } = await supabase
      .from('photobooth_posts')
      .select(
        'id, guest_name, caption, frame_key, layout_key, image_url, likes_count, is_hidden, created_at',
      )
      .order('created_at', { ascending: false })
      .limit(60)

    if (error || !data) return []
    return (data as DbPhotoboothPostRow[]).map(mapPhotoboothRow)
  } catch {
    return []
  }
}

export interface PhotoboothDeviceQuota {
  usedCount: number
  maxPerDevice: number
  remainingCount: number
}

const PHOTOBOOTH_DEVICE_ID_KEY = 'thiep_pb_device_id_v1'

function getOrCreateLocalDeviceHint(): string {
  if (typeof window === 'undefined') return ''
  try {
    const existing = window.localStorage.getItem(PHOTOBOOTH_DEVICE_ID_KEY)?.trim()
    if (existing && /^[A-Za-z0-9_-]{12,48}$/.test(existing)) {
      return existing
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '')
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`
    window.localStorage.setItem(PHOTOBOOTH_DEVICE_ID_KEY, generated)
    return generated
  } catch {
    return ''
  }
}

export async function fetchPhotoboothDeviceQuota(): Promise<PhotoboothDeviceQuota> {
  try {
    const hint = getOrCreateLocalDeviceHint()
    const res = await fetch('/api/photobooth', {
      method: 'GET',
      credentials: 'same-origin',
      headers: hint ? { 'x-device-id': hint } : undefined,
    })
    if (!res.ok) {
      return { usedCount: 0, maxPerDevice: 10, remainingCount: 10 }
    }
    const data = (await res.json()) as Partial<PhotoboothDeviceQuota>
    const maxPerDevice = Number(data.maxPerDevice ?? 10)
    const usedCount = Number(data.usedCount ?? 0)
    return {
      usedCount,
      maxPerDevice,
      remainingCount: Math.max(0, maxPerDevice - usedCount),
    }
  } catch {
    return { usedCount: 0, maxPerDevice: 10, remainingCount: 10 }
  }
}

export interface PublishPhotoboothInput {
  blob: Blob
  guestName: string
  caption: string
  frameKey: string
  layoutKey: string
}

export interface PublishPhotoboothResult {
  post: PhotoboothPost
  quota: PhotoboothDeviceQuota
}

export async function uploadAndPublishPhotoboothPost(
  input: PublishPhotoboothInput,
): Promise<PublishPhotoboothResult> {
  const form = new FormData()
  form.append('image', input.blob, 'photobooth.jpg')
  form.append('guestName', input.guestName.trim())
  form.append('caption', input.caption.trim())
  form.append('frameKey', input.frameKey)
  form.append('layoutKey', input.layoutKey)
  const hint = getOrCreateLocalDeviceHint()
  if (hint) {
    form.append('deviceId', hint)
  }

  const res = await fetch('/api/photobooth', {
    method: 'POST',
    credentials: 'same-origin',
    body: form,
  })

  const payload = (await res.json().catch(() => ({}))) as {
    post?: PhotoboothPost
    quota?: PhotoboothDeviceQuota
    error?: string
    message?: string
  }

  if (!res.ok || !payload.post) {
    const errCode = payload.error || 'PUBLISH_POST_FAILED'
    const err = new Error(
      payload.message || 'Chưa thể đăng ảnh lúc này. Bạn vui lòng thử lại sau nhé!',
    ) as Error & { code?: string }
    err.code = errCode
    throw err
  }

  return {
    post: payload.post,
    quota: payload.quota ?? { usedCount: 1, maxPerDevice: 10, remainingCount: 9 },
  }
}

export async function likePhotoboothPost(
  postId: string,
): Promise<number | null> {
  if (!supabase) return null
  try {
    const { data, error } = await supabase.rpc('like_photobooth_post', {
      p_post_id: postId,
    })
    if (error || typeof data !== 'number') return null
    return data
  } catch {
    return null
  }
}

export async function hostSetGallerySettings(
  token: string,
  uploadsOpen: boolean,
  closedNotice?: string,
): Promise<PhotoboothGallerySettings> {
  if (!supabase) throw new Error('SUPABASE_NOT_CONFIGURED')
  const { data, error } = await supabase.rpc('host_set_gallery_settings', {
    p_token: token,
    p_uploads_open: uploadsOpen,
    p_closed_notice: closedNotice?.trim() || null,
  })
  if (error || !data) throw new Error(error?.message || 'UPDATE_GALLERY_FAILED')
  const res = data as { uploadsOpen?: boolean; closedNotice?: string }
  return {
    uploadsOpen: Boolean(res.uploadsOpen),
    closedNotice: res.closedNotice || DEFAULT_GALLERY_SETTINGS.closedNotice,
  }
}

export async function hostTogglePhotoboothHidden(
  token: string,
  postId: string,
): Promise<void> {
  if (!supabase) throw new Error('SUPABASE_NOT_CONFIGURED')
  const { error } = await supabase.rpc('host_toggle_photobooth_hidden', {
    p_token: token,
    p_post_id: postId,
  })
  if (error) throw new Error(error.message)
}

export async function hostDeletePhotoboothPost(
  token: string,
  postId: string,
): Promise<void> {
  if (!supabase) throw new Error('SUPABASE_NOT_CONFIGURED')
  const { error } = await supabase.rpc('host_delete_photobooth_post', {
    p_token: token,
    p_post_id: postId,
  })
  if (error) throw new Error(error.message)
}
