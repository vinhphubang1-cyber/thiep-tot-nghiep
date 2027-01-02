import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Camera,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Heart,
  KeyRound,
  Link2,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Sunset,
  Trash2,
  Unlock,
  Users,
  X,
} from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import type { GuestbookWish } from '../data/invitation'
import {
  clearStoredHostToken,
  DEFAULT_GALLERY_SETTINGS,
  getStoredHostToken,
  hostChangePin,
  hostClearAllRsvps,
  hostDeletePhotoboothPost,
  hostDeleteRsvp,
  hostDeleteWish,
  hostFetchDashboard,
  hostHideSeedWishes,
  hostLoginWithPin,
  hostSetGallerySettings,
  hostSetGuestSession,
  hostSyncGuestLinks,
  hostToggleGuestSent,
  hostTogglePhotoboothHidden,
  hostToggleWishHidden,
  type HostGuestLink,
  type PhotoboothGallerySettings,
  type PhotoboothPost,
  type RsvpSubmission,
} from '../lib/rsvpApi'
import {
  getGuestSessionLabel,
  getGuestSessionTimeDisplay,
  normalizeGuestSession,
  type GuestInviteSession,
} from '../utils/guestSession'
import {
  buildGroupInviteUrl,
  buildPersonalizedInviteUrl,
  buildThankYouUrl,
  deriveStableInviteCode,
  encodeGroupOgToken,
  formatInviteToParam,
  generateInviteCode,
  sanitizeGroupName,
} from '../utils/inviteLink'
import { detectBrowserEnv } from '../utils/inAppBrowser'
import { HostContentEditor } from './HostContentEditor'

interface HostStudioPanelProps {
  onPublicDataDirty: () => void
  onPreviewAsGuest: () => void
}

type HostTab = 'editor' | 'links' | 'rsvps' | 'security'

interface LocalGroupLinkEntry {
  id: string
  groupName: string
  session: GuestInviteSession
  sent: boolean
}

const LOCAL_GROUP_LINKS_KEY = 'pbv_host_group_links_v1'

/** Parses a multi-line pasted list of group names, stripping leading bullets (`-`, `•`, `*`, `1.`). */
function parseGroupNamesBatch(raw: string): string[] {
  const seen = new Set<string>()
  const names: string[] = []
  for (const line of raw.split(/\r?\n/)) {
    const cleaned = sanitizeGroupName(
      line.replace(/^\s*(?:[-–—•·*]+|\d+[.)])\s*/, ''),
    )
    if (!cleaned) continue
    const key = cleaned.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    names.push(cleaned)
  }
  return names
}

function loadLocalGroupLinks(): LocalGroupLinkEntry[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(LOCAL_GROUP_LINKS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    const seen = new Set<string>()
    const entries: LocalGroupLinkEntry[] = []
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue
      const rec = item as Record<string, unknown>
      const groupName = sanitizeGroupName(String(rec.groupName ?? ''))
      if (!groupName) continue
      const id = groupName.toLowerCase()
      if (seen.has(id)) continue
      seen.add(id)
      entries.push({
        id,
        groupName,
        session: normalizeGuestSession(rec.session),
        sent: Boolean(rec.sent),
      })
      if (entries.length >= 100) break
    }
    return entries
  } catch {
    return []
  }
}

const DEFAULT_ZALO_TEMPLATE = `[THƯ MỜI THAM DỰ LỄ TỐT NGHIỆP]

🎓 Vậy là quãng đường Đại học của Phú Băng Vinh đã chính thức khép lại, đánh dấu 01 cột mốc thật đáng nhớ.

💌 Thân mời {ten} đến tham dự lễ tốt nghiệp và cùng nhau chụp ảnh lưu giữ kỷ niệm.

❤️ Sẽ thật trọn vẹn và ý nghĩa hơn nếu có sự hiện diện của {ten} trong ngày đặc biệt này để cùng chia sẻ niềm vui và lưu giữ những khoảnh khắc đẹp.
-------------------------------

☎️ HƯỚNG DẪN CHỈ ĐƯỜNG VÀ LIÊN HỆ HỖ TRỢ TRONG NGÀY LỄ:
💁 Khánh Linh: 0906756901
💁‍♂️ Thành Sơn: 0377782490

💌 Thiệp mời của {ten}: {link}`

/**
 * PIN-Protected Host Studio Dashboard (?host=1) backed 100% by Supabase PostgreSQL:
 * - Tab 1: Live Content & Text Editor (writes straight to public.invitation_settings)
 * - Tab 2: Bulk Personalized Invite Link & Zalo Message Generator (public.host_guest_links)
 * - Tab 3: RSVP & Guestbook Moderation (Hide/Unhide/Delete/CSV Export)
 * - Tab 4: Database Status & Change Host PIN (bcrypt in private.host_secrets)
 */
export function HostStudioPanel({
  onPublicDataDirty,
  onPreviewAsGuest,
}: HostStudioPanelProps) {
  const { config, refreshConfig } = useInvitationConfig()

  const [hostToken, setHostToken] = useState<string>(() => getStoredHostToken())
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState('')
  const [isLoggingIn, setIsLoggingIn] = useState(false)

  const [activeTab, setActiveTab] = useState<HostTab>('editor')
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false)
  const [dashboardError, setDashboardError] = useState('')

  const [rsvps, setRsvps] = useState<RsvpSubmission[]>([])
  const [allWishes, setAllWishes] = useState<GuestbookWish[]>([])
  const [photoboothPosts, setPhotoboothPosts] = useState<PhotoboothPost[]>([])
  const [gallerySettings, setGallerySettings] =
    useState<PhotoboothGallerySettings>(DEFAULT_GALLERY_SETTINGS)
  const [closedNoticeInput, setClosedNoticeInput] = useState(
    DEFAULT_GALLERY_SETTINGS.closedNotice,
  )
  const [isUpdatingGallery, setIsUpdatingGallery] = useState(false)
  const [gallerySaveNotice, setGallerySaveNotice] = useState('')
  const [guestLinks, setGuestLinks] = useState<HostGuestLink[]>([])
  const [guestListRaw, setGuestListRaw] = useState('')
  const [sessionFilter, setSessionFilter] = useState<
    'everyone' | GuestInviteSession
  >('everyone')
  const [sentFilter, setSentFilter] = useState<'all' | 'unsent' | 'sent'>('all')
  const [groupNameInput, setGroupNameInput] = useState('')
  const [groupSessionInput, setGroupSessionInput] =
    useState<GuestInviteSession>('all')
  const [recentGroupLinks, setRecentGroupLinks] = useState<
    LocalGroupLinkEntry[]
  >(() => loadLocalGroupLinks())
  const [messageTemplate, setMessageTemplate] = useState(DEFAULT_ZALO_TEMPLATE)
  const [isSavingLinks, setIsSavingLinks] = useState(false)
  const [linksSavedNotice, setLinksSavedNotice] = useState('')
  const [copiedId, setCopiedId] = useState('')

  const [newPin, setNewPin] = useState('')
  const [pinChangeNotice, setPinChangeNotice] = useState('')
  const [pinChangeError, setPinChangeError] = useState('')
  const [draftSessionSalt] = useState(() => generateInviteCode())

  const loadDashboard = useCallback(async (token: string) => {
    if (!token) return
    setIsLoadingDashboard(true)
    setDashboardError('')
    try {
      const data = await hostFetchDashboard(token)
      setRsvps(data.rsvps ?? [])
      setAllWishes(data.wishes ?? [])
      setPhotoboothPosts(data.photoboothPosts ?? [])
      if (data.gallerySettings) {
        setGallerySettings(data.gallerySettings)
        setClosedNoticeInput(data.gallerySettings.closedNotice)
      }
      const links = data.guestLinks ?? []
      setGuestLinks(links)
      setGuestListRaw(links.map((item) => item.guestName).join('\n'))
      if (data.zaloTemplate) {
        setMessageTemplate(data.zaloTemplate)
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED_HOST') {
        setHostToken('')
        setPinError('Phiên đăng nhập đã hết hạn. Vui lòng nhập lại mã PIN.')
      } else {
        setDashboardError(
          'Không thể tải dữ liệu lúc này. Bấm Làm mới để thử lại.',
        )
      }
    } finally {
      setIsLoadingDashboard(false)
    }
  }, [])

  useEffect(() => {
    if (hostToken) {
      void loadDashboard(hostToken)
    }
  }, [hostToken, loadDashboard])

  const handlePinSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!pinInput.trim()) {
      setPinError('Vui lòng nhập mã PIN Chủ Tiệc.')
      return
    }
    setPinError('')
    setIsLoggingIn(true)
    try {
      const res = await hostLoginWithPin(pinInput)
      if (res.ok && res.token) {
        setHostToken(res.token)
        setPinInput('')
      } else if (res.locked) {
        const mins = Math.max(1, Math.ceil((res.retryAfterSeconds ?? 900) / 60))
        setPinError(
          `Nhập sai mã PIN quá 5 lần. Cổng quản lý đang tạm khóa khoảng ${mins} phút để bảo vệ thiệp.`,
        )
      } else if (typeof res.attemptsRemaining === 'number') {
        setPinError(
          `Mã PIN chưa chính xác (còn ${res.attemptsRemaining} lượt thử trước khi tạm khóa).`,
        )
      } else {
        setPinError('Mã PIN chưa chính xác. Vui lòng kiểm tra lại nhé.')
      }
    } catch {
      setPinError('Không thể kết nối lúc này. Vui lòng thử lại sau vài giây.')
    } finally {
      setIsLoggingIn(false)
    }
  }

  const handleLogout = () => {
    clearStoredHostToken()
    setHostToken('')
  }

  const sentMap = useMemo(() => {
    const map: Record<string, boolean> = {}
    guestLinks.forEach((g) => {
      map[g.guestName] = g.isSent
    })
    return map
  }, [guestLinks])

  const sessionMap = useMemo(() => {
    const map: Record<string, GuestInviteSession> = {}
    guestLinks.forEach((g) => {
      map[g.guestName] = normalizeGuestSession(g.inviteSession)
    })
    return map
  }, [guestLinks])

  const savedCodeMap = useMemo(() => {
    const map: Record<string, string> = {}
    guestLinks.forEach((g) => {
      if (g.inviteCode && /^[A-Za-z0-9]{5}$/.test(g.inviteCode)) {
        map[g.guestName] = g.inviteCode
      } else if (g.id && !g.id.startsWith('tmp-')) {
        map[g.guestName] = deriveStableInviteCode(g.id)
      }
    })
    return map
  }, [guestLinks])

  const guestNames = useMemo(
    () =>
      guestListRaw
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    [guestListRaw],
  )

  const sessionCounts = useMemo(() => {
    let morning = 0
    let afternoon = 0
    let all = 0
    guestNames.forEach((name) => {
      const s = sessionMap[name] ?? 'all'
      if (s === 'morning') morning += 1
      else if (s === 'afternoon') afternoon += 1
      else all += 1
    })
    return { morning, afternoon, all }
  }, [guestNames, sessionMap])

  const sessionFilteredGuestNames = useMemo(() => {
    if (sessionFilter === 'everyone') return guestNames
    return guestNames.filter(
      (name) => (sessionMap[name] ?? 'all') === sessionFilter,
    )
  }, [guestNames, sessionFilter, sessionMap])

  const sentCounts = useMemo(() => {
    let sent = 0
    let unsent = 0
    sessionFilteredGuestNames.forEach((name) => {
      if (sentMap[name]) sent += 1
      else unsent += 1
    })
    return {
      total: sessionFilteredGuestNames.length,
      sent,
      unsent,
    }
  }, [sessionFilteredGuestNames, sentMap])

  const filteredGuestNames = useMemo(() => {
    if (sentFilter === 'sent') {
      return sessionFilteredGuestNames.filter((name) => Boolean(sentMap[name]))
    }
    if (sentFilter === 'unsent') {
      return sessionFilteredGuestNames.filter((name) => !sentMap[name])
    }
    return sessionFilteredGuestNames
  }, [sessionFilteredGuestNames, sentFilter, sentMap])

  const baseUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://pbv-graduation.vercel.app/'

  const getGuestCode = (name: string) => {
    const saved = savedCodeMap[name]
    if (saved) return saved
    return deriveStableInviteCode(`${draftSessionSalt}:${name}`)
  }

  const makeGuestUrl = (name: string, explicitCode?: string) => {
    return buildPersonalizedInviteUrl(
      baseUrl,
      name,
      explicitCode || getGuestCode(name),
    )
  }

  const thankYouBaseUrl = buildThankYouUrl(baseUrl)

  const makeThankYouUrl = (name: string, explicitCode?: string) => {
    return buildThankYouUrl(
      baseUrl,
      name,
      explicitCode || getGuestCode(name),
    )
  }

  const ensurePersistedGuestCode = async (name: string): Promise<string> => {
    const existing = savedCodeMap[name]
    if (existing) return existing
    if (!hostToken) return getGuestCode(name)

    await hostSyncGuestLinks(hostToken, guestNames, messageTemplate)
    const fresh = await hostFetchDashboard(hostToken)
    const freshLinks = fresh.guestLinks ?? []
    setGuestLinks(freshLinks)
    setGuestListRaw(freshLinks.map((item) => item.guestName).join('\n'))
    const matched = freshLinks.find((item) => item.guestName === name)
    if (matched?.inviteCode) return matched.inviteCode
    if (matched?.id) return deriveStableInviteCode(matched.id)
    return getGuestCode(name)
  }

  const handleSaveGuestLinks = async () => {
    if (!hostToken) return
    setIsSavingLinks(true)
    setLinksSavedNotice('')
    try {
      await hostSyncGuestLinks(hostToken, guestNames, messageTemplate)
      await loadDashboard(hostToken)
      setLinksSavedNotice('Đã lưu danh sách khách & mẫu tin nhắn thành công!')
    } finally {
      setIsSavingLinks(false)
    }
  }

  const handleToggleSent = async (name: string, forceSent?: boolean) => {
    if (!hostToken) return
    const nextVal = forceSent ?? !sentMap[name]
    setGuestLinks((prev) => {
      const exists = prev.some((g) => g.guestName === name)
      if (!exists) {
        return [
          ...prev,
          {
            id: `tmp-${name}`,
            guestName: name,
            inviteSession: 'all',
            isSent: nextVal,
            sortOrder: prev.length,
          },
        ]
      }
      return prev.map((g) =>
        g.guestName === name ? { ...g, isSent: nextVal } : g,
      )
    })
    try {
      await hostSyncGuestLinks(hostToken, guestNames, messageTemplate)
      await hostToggleGuestSent(hostToken, name, nextVal)
    } catch {
      void loadDashboard(hostToken)
    }
  }

  const handleChangeGuestSession = async (
    name: string,
    nextSession: GuestInviteSession,
  ) => {
    if (!hostToken) return
    setGuestLinks((prev) => {
      const exists = prev.some((g) => g.guestName === name)
      if (!exists) {
        return [
          ...prev,
          {
            id: `tmp-${name}`,
            guestName: name,
            inviteSession: nextSession,
            isSent: false,
            sortOrder: prev.length,
          },
        ]
      }
      return prev.map((g) =>
        g.guestName === name ? { ...g, inviteSession: nextSession } : g,
      )
    })

    try {
      if (!savedCodeMap[name]) {
        await hostSyncGuestLinks(hostToken, guestNames, messageTemplate)
      }
      await hostSetGuestSession(hostToken, name, nextSession)
      if (!savedCodeMap[name]) {
        void loadDashboard(hostToken)
      }
    } catch {
      void loadDashboard(hostToken)
    }
  }

  const handleCopyGuestInvite = async (
    name: string,
    mode: 'url' | 'msg' | 'thanks',
  ) => {
    const id = `${mode}-${name}`
    try {
      const persistedCode = await ensurePersistedGuestCode(name)
      const guestUrl = makeGuestUrl(name, persistedCode)
      const guestSession = sessionMap[name] ?? 'all'
      const sessionLabel = getGuestSessionLabel(guestSession).toLowerCase()
      const sessionTime = getGuestSessionTimeDisplay(config, guestSession)
      const renderedTemplate = messageTemplate
        .replace(/\{ten\}|\[TÊN\]/g, name)
        .replace(/\{link\}/g, guestUrl)
        .replace(/\{ca\}/g, sessionLabel)
        .replace(/\{gio\}/g, sessionTime)
      const finalInviteMessage = messageTemplate.includes('{link}')
        ? renderedTemplate
        : `${renderedTemplate.trimEnd()}\n\n${guestUrl}`
      const textToCopy =
        mode === 'thanks'
          ? makeThankYouUrl(name, persistedCode)
          : mode === 'url'
            ? guestUrl
            : finalInviteMessage
      try {
        await navigator.clipboard.writeText(textToCopy)
      } catch {
        // Ignore clipboard restriction
      }
      setCopiedId(id)
      window.setTimeout(() => setCopiedId(''), 1800)

      if (mode !== 'thanks' && typeof window !== 'undefined') {
        const slug = formatInviteToParam(name, persistedCode)
        if (slug) {
          const ogCoverUrl = `${window.location.origin}/og/${encodeURIComponent(slug)}-${guestSession}-v4.jpg`
          void fetch(ogCoverUrl).catch(() => undefined)
        }
        void fetch(guestUrl).catch(() => undefined)
      }

      if (mode !== 'thanks' && !sentMap[name]) {
        void handleToggleSent(name, true)
      }
    } catch {
      // Keep UI responsive if sync fails
    }
  }

  const persistLocalGroupLinks = (next: LocalGroupLinkEntry[]) => {
    setRecentGroupLinks(next)
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(LOCAL_GROUP_LINKS_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage quota restrictions
    }
  }

  const parsedDraftGroups = useMemo(
    () => parseGroupNamesBatch(groupNameInput),
    [groupNameInput],
  )

  const handleAddGroupLinks = () => {
    if (parsedDraftGroups.length === 0) return
    const existingById = new Map(
      recentGroupLinks.map((entry) => [entry.id, entry]),
    )
    const additions: LocalGroupLinkEntry[] = []
    for (const groupName of parsedDraftGroups) {
      const id = groupName.toLowerCase()
      const existing = existingById.get(id)
      if (existing) {
        // Update session if re-added with a new default session while preserving sent state
        existingById.set(id, {
          ...existing,
          groupName,
          session: groupSessionInput,
        })
      } else {
        additions.push({
          id,
          groupName,
          session: groupSessionInput,
          sent: false,
        })
      }
    }
    const next = [...additions, ...Array.from(existingById.values())].slice(
      0,
      100,
    )
    persistLocalGroupLinks(next)
    setGroupNameInput('')
  }

  const handleSetGroupSession = (id: string, session: GuestInviteSession) => {
    persistLocalGroupLinks(
      recentGroupLinks.map((entry) =>
        entry.id === id ? { ...entry, session } : entry,
      ),
    )
  }

  const handleToggleGroupSent = (id: string, forceSent?: boolean) => {
    persistLocalGroupLinks(
      recentGroupLinks.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              sent: typeof forceSent === 'boolean' ? forceSent : !entry.sent,
            }
          : entry,
      ),
    )
  }

  const handleRemoveLocalGroupLink = (id: string) => {
    persistLocalGroupLinks(recentGroupLinks.filter((entry) => entry.id !== id))
  }

  const handleClearAllGroupLinks = () => {
    persistLocalGroupLinks([])
  }

  const makeGroupUrl = (groupName: string, session: GuestInviteSession) => {
    return buildGroupInviteUrl(baseUrl, groupName, session)
  }

  const handleCopyGroupInvite = async (
    rawGroupName: string,
    session: GuestInviteSession,
    mode: 'url' | 'msg',
    copyKey: string,
  ) => {
    const cleanGroup = sanitizeGroupName(rawGroupName)
    if (!cleanGroup) return

    const groupUrl = makeGroupUrl(cleanGroup, session)
    const sessionLabel = getGuestSessionLabel(session).toLowerCase()
    const sessionTime = getGuestSessionTimeDisplay(config, session)
    const renderedTemplate = messageTemplate
      .replace(/\{ten\}|\[TÊN\]/g, cleanGroup)
      .replace(/\{link\}/g, groupUrl)
      .replace(/\{ca\}/g, sessionLabel)
      .replace(/\{gio\}/g, sessionTime)
    const finalMessage = messageTemplate.includes('{link}')
      ? renderedTemplate
      : `${renderedTemplate.trimEnd()}\n\n${groupUrl}`
    const textToCopy = mode === 'url' ? groupUrl : finalMessage

    try {
      await navigator.clipboard.writeText(textToCopy)
    } catch {
      // Ignore clipboard restriction
    }

    setCopiedId(copyKey)
    window.setTimeout(() => setCopiedId(''), 1800)

    const id = cleanGroup.toLowerCase()
    const exists = recentGroupLinks.some((entry) => entry.id === id)
    if (exists) {
      handleToggleGroupSent(id, true)
    } else {
      persistLocalGroupLinks(
        [
          { id, groupName: cleanGroup, session, sent: true },
          ...recentGroupLinks,
        ].slice(0, 100),
      )
    }

    if (typeof window !== 'undefined') {
      const ogToken = encodeGroupOgToken(cleanGroup)
      if (ogToken) {
        const ogCoverUrl = `${window.location.origin}/og/${encodeURIComponent(ogToken)}-${session}-v4.jpg`
        void fetch(ogCoverUrl).catch(() => undefined)
      }
      void fetch(groupUrl).catch(() => undefined)
    }
  }

  const handleDeleteRsvp = async (id: string) => {
    if (!hostToken) return
    setRsvps((prev) => prev.filter((item) => item.id !== id))
    await hostDeleteRsvp(hostToken, id)
    onPublicDataDirty()
  }

  const handleClearAllRsvps = async () => {
    if (!hostToken) return
    setRsvps([])
    await hostClearAllRsvps(hostToken)
    onPublicDataDirty()
  }

  const handleToggleWishHidden = async (wishId: string) => {
    if (!hostToken) return
    setAllWishes((prev) =>
      prev.map((w) => (w.id === wishId ? { ...w, hidden: !w.hidden } : w)),
    )
    await hostToggleWishHidden(hostToken, wishId)
    onPublicDataDirty()
  }

  const handleHideAllSeeds = async () => {
    if (!hostToken) return
    setAllWishes((prev) =>
      prev.map((w) => (w.isSeed ? { ...w, hidden: true } : w)),
    )
    await hostHideSeedWishes(hostToken)
    onPublicDataDirty()
  }

  const handleDeleteWish = async (wishId: string) => {
    if (!hostToken) return
    setAllWishes((prev) => prev.filter((w) => w.id !== wishId))
    await hostDeleteWish(hostToken, wishId)
    onPublicDataDirty()
  }

  const handleToggleGalleryUploads = async () => {
    if (!hostToken || isUpdatingGallery) return
    setIsUpdatingGallery(true)
    setGallerySaveNotice('')
    const nextOpen = !gallerySettings.uploadsOpen
    try {
      const updated = await hostSetGallerySettings(
        hostToken,
        nextOpen,
        closedNoticeInput,
      )
      setGallerySettings(updated)
      setGallerySaveNotice(
        updated.uploadsOpen
          ? 'Đã mở cổng đăng ảnh! Khách có thể chụp và đăng lên Kho Ảnh Chung ngay.'
          : 'Đã tạm khóa cổng đăng ảnh và hiển thị lời hẹn ngày tốt nghiệp.',
      )
      onPublicDataDirty()
    } finally {
      setIsUpdatingGallery(false)
    }
  }

  const handleSaveClosedNotice = async () => {
    if (!hostToken || isUpdatingGallery || !closedNoticeInput.trim()) return
    setIsUpdatingGallery(true)
    setGallerySaveNotice('')
    try {
      const updated = await hostSetGallerySettings(
        hostToken,
        gallerySettings.uploadsOpen,
        closedNoticeInput,
      )
      setGallerySettings(updated)
      setClosedNoticeInput(updated.closedNotice)
      setGallerySaveNotice('Đã lưu lời nhắn hẹn ngày tốt nghiệp!')
      onPublicDataDirty()
    } finally {
      setIsUpdatingGallery(false)
    }
  }

  const handleTogglePhotoboothHidden = async (postId: string) => {
    if (!hostToken) return
    setPhotoboothPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, hidden: !p.hidden } : p)),
    )
    await hostTogglePhotoboothHidden(hostToken, postId)
    onPublicDataDirty()
  }

  const handleDeletePhotoboothPost = async (postId: string) => {
    if (!hostToken) return
    setPhotoboothPosts((prev) => prev.filter((p) => p.id !== postId))
    await hostDeletePhotoboothPost(hostToken, postId)
    onPublicDataDirty()
  }

  const handleChangePinSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setPinChangeNotice('')
    setPinChangeError('')
    const trimmed = newPin.trim()
    if (trimmed.length < 4 || trimmed.length > 32) {
      setPinChangeError('Mã PIN mới cần từ 4 đến 32 ký tự.')
      return
    }
    try {
      await hostChangePin(hostToken, trimmed)
      setNewPin('')
      setPinChangeNotice('Đã đổi mã PIN mới thành công!')
    } catch {
      setPinChangeError('Không thể đổi mã PIN lúc này. Vui lòng thử lại.')
    }
  }

  const handleExportCsv = () => {
    const headers = [
      'Mã vé',
      'Tên khách',
      'Nguồn',
      'Trạng thái',
      'Số người',
      'Lời chúc',
      'Thời gian',
    ]
    const rows = rsvps.map((r) => [
      r.ticketCode,
      r.guestName,
      r.inviteCode ? `Thư mời riêng (-${r.inviteCode})` : 'Khách tự nhập',
      r.status === 'attending' ? 'Tham dự' : 'Gửi lời chúc từ xa',
      String(r.guestsCount),
      (r.wish ?? '').replace(/"/g, '""'),
      r.submittedAt,
    ])
    const csvLines = [
      headers.join(','),
      ...rows.map((cols) => cols.map((c) => `"${c}"`).join(',')),
    ]
    const csvText = `\uFEFF${csvLines.join('\n')}`
    if (detectBrowserEnv().isInAppBrowser) {
      void navigator.clipboard
        ?.writeText(csvText)
        .then(() => {
          setDashboardError(
            'Đã sao chép bảng danh sách vào bộ nhớ tạm. Để tải tệp CSV trực tiếp, vui lòng mở trang bằng Safari hoặc Chrome.',
          )
        })
        .catch(() => {
          setDashboardError(
            'Trình duyệt trong ứng dụng không hỗ trợ tải tệp CSV. Vui lòng chạm dấu ⋯ → Mở bằng Safari hoặc Chrome.',
          )
        })
      return
    }
    const blob = new Blob([csvText], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'danh-sach-khach-moi-le-tot-nghiep.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.setTimeout(() => URL.revokeObjectURL(url), 800)
  }

  // ---------- PIN LOCK SCREEN ----------
  if (!hostToken) {
    return (
      <div className="flex min-h-[100dvh] w-full items-center justify-center bg-stage px-4 py-8 text-ink">
        <div className="w-full max-w-[390px] overflow-hidden rounded-[16px] border border-ink/10 bg-canvas shadow-[0_24px_64px_-22px_rgba(26,27,30,0.24)]">
          <div className="bg-obsidian px-6 py-6 text-center text-white">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-champagne-soft/35 bg-white/5 text-champagne-soft">
              <Lock className="h-5 w-5" strokeWidth={1.6} />
            </div>
            <p className="mt-3 font-geo text-[9.5px] font-medium tracking-[0.26em] text-champagne-soft uppercase">
              QUẢN LÝ THIỆP
            </p>
            <h1 className="mt-1 font-serif text-[25px] font-light">
              Đăng nhập Chủ Tiệc
            </h1>
            <p className="mt-1 text-[12px] font-light text-white/65">
              Nhập mã PIN để quản lý nội dung thiệp, danh sách khách mời và lưu
              bút
            </p>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4 p-6">
            <div>
              <label
                htmlFor="host-pin-input"
                className="block text-[12px] font-medium text-muted"
              >
                Mã PIN Chủ Tiệc
              </label>
              <input
                id="host-pin-input"
                type="password"
                inputMode="numeric"
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value)
                  if (pinError) setPinError('')
                }}
                placeholder="Nhập mã PIN..."
                className="mt-1.5 w-full rounded-[10px] border border-ink/15 bg-alabaster/80 px-4 py-3 text-center font-geo text-[18px] tracking-[0.35em] text-ink placeholder:text-[13px] placeholder:tracking-normal placeholder:text-muted/60 focus:border-champagne focus:bg-canvas focus:outline-none"
              />
              {pinError && (
                <p className="mt-2 text-center text-[12px] text-accent-wine">
                  {pinError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full cursor-pointer rounded-full bg-obsidian py-3 font-geo text-[11px] font-medium tracking-[0.2em] text-white uppercase shadow-md transition-opacity hover:opacity-92 disabled:opacity-55"
            >
              {isLoggingIn ? 'Đang xác thực...' : 'Mở khóa quản trị'}
            </button>

            <button
              type="button"
              onClick={onPreviewAsGuest}
              className="w-full cursor-pointer py-1.5 text-center text-[12px] font-normal text-muted underline underline-offset-4 hover:text-ink"
            >
              Quay lại xem thiệp
            </button>
          </form>
        </div>
      </div>
    )
  }

  const visibleWishesCount = allWishes.filter((w) => !w.hidden).length
  const visiblePhotosCount = photoboothPosts.filter((p) => !p.hidden).length
  const hasVisibleSeeds = allWishes.some((w) => w.isSeed && !w.hidden)
  const attendingCount = rsvps.filter((r) => r.status === 'attending').length
  const totalHeadcount = rsvps.reduce(
    (sum, r) => sum + (r.status === 'attending' ? r.guestsCount : 0),
    0,
  )

  return (
    <div className="min-h-[100dvh] w-full bg-stage px-4 py-6 text-ink">
      <div className="mx-auto w-full max-w-[700px] overflow-hidden rounded-[14px] border border-ink/10 bg-canvas shadow-[0_24px_60px_-24px_rgba(26,27,30,0.22)]">
        {/* Obsidian Host Studio Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 bg-obsidian px-6 py-5 text-white">
          <div>
            <p className="font-geo text-[9.5px] font-medium tracking-[0.26em] text-champagne-soft uppercase">
              QUẢN LÝ THIỆP · CHỦ TIỆC
            </p>
            <h1 className="mt-1 font-serif text-[24px] leading-tight font-light">
              Quản lý thiệp {config.vietnameseTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadDashboard(hostToken)}
              aria-label="Làm mới dữ liệu"
              title="Làm mới dữ liệu"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/8 text-white/85 transition-colors hover:bg-white/18"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoadingDashboard ? 'animate-spin' : ''}`}
              />
            </button>
            <button
              type="button"
              onClick={onPreviewAsGuest}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-2 text-[11.5px] font-medium text-white transition-colors hover:bg-white/20"
            >
              <X className="h-3.5 w-3.5" />
              <span>Xem thiệp</span>
            </button>
          </div>
        </header>

        {/* Tabs */}
        <nav
          aria-label="Mục quản lý chủ tiệc"
          className="grid grid-cols-2 border-b border-ink/10 bg-alabaster/70 text-[12px] font-medium sm:grid-cols-4"
        >
          <button
            type="button"
            onClick={() => setActiveTab('editor')}
            className={`flex cursor-pointer items-center justify-center gap-1.5 py-3.5 transition-colors ${
              activeTab === 'editor'
                ? 'border-b-2 border-obsidian bg-canvas text-ink'
                : 'text-muted hover:text-ink'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-champagne" />
            <span>Sửa nội dung</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('links')}
            className={`flex cursor-pointer items-center justify-center gap-1.5 py-3.5 transition-colors ${
              activeTab === 'links'
                ? 'border-b-2 border-obsidian bg-canvas text-ink'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Link2 className="h-3.5 w-3.5 text-champagne" />
            <span>Tạo link mời</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rsvps')}
            className={`flex cursor-pointer items-center justify-center gap-1.5 py-3.5 transition-colors ${
              activeTab === 'rsvps'
                ? 'border-b-2 border-obsidian bg-canvas text-ink'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Users className="h-3.5 w-3.5 text-champagne" />
            <span>Khách & Lưu bút</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`flex cursor-pointer items-center justify-center gap-1.5 py-3.5 transition-colors ${
              activeTab === 'security'
                ? 'border-b-2 border-obsidian bg-canvas text-ink'
                : 'text-muted hover:text-ink'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-champagne" />
            <span>Bảo mật</span>
          </button>
        </nav>

        <div className="p-6">
          {dashboardError && (
            <div className="mb-4 rounded-[8px] border border-accent-wine/25 bg-accent-wine/5 px-4 py-2.5 text-[12px] text-accent-wine">
              {dashboardError}
            </div>
          )}

          {/* TAB 1: FULL CONTENT & TEXT CUSTOMIZATION EDITOR (SUPABASE) */}
          {activeTab === 'editor' && (
            <HostContentEditor
              hostToken={hostToken}
              onConfigSaved={() => {
                void refreshConfig()
                onPublicDataDirty()
              }}
              onPreviewAsGuest={onPreviewAsGuest}
            />
          )}

          {/* TAB 2: BULK PERSONALIZED INVITE LINK GENERATOR (SUPABASE) */}
          {activeTab === 'links' && (
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="host-guest-list"
                  className="block text-[12.5px] font-medium text-ink"
                >
                  Danh sách tên bạn bè (mỗi người 1 dòng)
                </label>
                <textarea
                  id="host-guest-list"
                  rows={4}
                  value={guestListRaw}
                  onChange={(e) => {
                    setGuestListRaw(e.target.value)
                    setLinksSavedNotice('')
                  }}
                  placeholder="Minh Anh&#10;Tuấn Kiệt&#10;Thảo My..."
                  className="mt-1.5 w-full rounded-[8px] border border-ink/15 bg-alabaster/70 p-3 text-[13.5px] leading-relaxed text-ink focus:border-champagne focus:bg-canvas focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="host-zalo-template"
                  className="block text-[12.5px] font-medium text-ink"
                >
                  Mẫu tin nhắn gửi Zalo / Messenger{' '}
                  <span className="font-light text-muted">
                    (hỗ trợ {'{ten}'}, {'{link}'}, {'{ca}'}, {'{gio}'})
                  </span>
                </label>
                <textarea
                  id="host-zalo-template"
                  rows={14}
                  value={messageTemplate}
                  onChange={(e) => {
                    setMessageTemplate(e.target.value)
                    setLinksSavedNotice('')
                  }}
                  className="mt-1.5 w-full rounded-[8px] border border-ink/15 bg-alabaster/70 p-3 text-[12.5px] leading-relaxed text-ink focus:border-champagne focus:bg-canvas focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => void handleSaveGuestLinks()}
                  disabled={isSavingLinks}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-obsidian px-4 py-2 text-[11.5px] font-medium text-white hover:opacity-90 disabled:opacity-55"
                >
                  <Save className="h-3.5 w-3.5 text-champagne-soft" />
                  <span>
                    {isSavingLinks ? 'Đang lưu...' : 'Lưu danh sách'}
                  </span>
                </button>
                {linksSavedNotice && (
                  <span className="text-[12px] font-medium text-accent-wine">
                    {linksSavedNotice}
                  </span>
                )}
              </div>

              {/* Quick Banner for Post-Graduation Thank-You Page (/cam-on) */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[10px] border border-champagne/35 bg-alabaster/70 px-3.5 py-3">
                <div className="min-w-[200px] flex-1">
                  <p className="text-[12px] font-semibold text-ink">
                    Link Thiệp Cảm Ơn sau lễ (/cam-on)
                  </p>
                  <p className="mt-0.5 text-[11px] font-light text-muted">
                    Quét QR chung vào <strong>/cam-on</strong> rồi dán link
                    thiệp mời để mở khóa, hoặc bấm <em>Copy cảm ơn</em> từng
                    người bên dưới.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard
                        .writeText(thankYouBaseUrl)
                        .catch(() => {})
                      setCopiedId('thanks-base')
                      window.setTimeout(() => setCopiedId(''), 1800)
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink/15 bg-canvas px-3 py-1.5 text-[11px] font-medium text-ink hover:border-obsidian"
                  >
                    {copiedId === 'thanks-base' ? (
                      <Check className="h-3 w-3 text-accent-wine" />
                    ) : (
                      <Copy className="h-3 w-3 text-champagne" />
                    )}
                    <span>
                      {copiedId === 'thanks-base'
                        ? 'Đã copy /cam-on'
                        : 'Copy link chung'}
                    </span>
                  </button>
                  <a
                    href={thankYouBaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-ink/15 bg-canvas px-3 py-1.5 text-[11px] font-medium text-muted hover:border-obsidian hover:text-ink"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>Mở /cam-on</span>
                  </a>
                </div>
              </div>

              {/* Dedicated Stateless Group Invitation Link Generator (excluded from individual DB guest list) */}
              <div className="space-y-3 rounded-[12px] border border-champagne/40 bg-alabaster/75 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-champagne" />
                    <p className="text-[13px] font-semibold text-ink">
                      Link mời theo Nhóm
                    </p>
                  </div>
                  <span className="rounded-full border border-champagne/40 bg-canvas px-2.5 py-0.5 text-[10.5px] font-medium text-muted">
                    Reset tên mỗi lần vào
                  </span>
                </div>

                <p className="text-[11.5px] leading-relaxed font-light text-muted">
                  Dán danh sách nhiều nhóm (<strong>mỗi nhóm 1 dòng</strong>, tự
                  bỏ dấu <code>-</code> đầu dòng). Bên ngoài thiệp hiện tên
                  nhóm; khi xác nhận từng thành viên tự điền tên riêng (không
                  cộng vào danh sách khách cá nhân).
                </p>

                <div className="space-y-2.5">
                  <textarea
                    id="host-group-name-input"
                    rows={3}
                    value={groupNameInput}
                    onChange={(e) => setGroupNameInput(e.target.value)}
                    placeholder={
                      'Nhập hoặc dán nhiều nhóm (mỗi nhóm 1 dòng):\n- 12A1 thu nhỏ\n- Đội Công tác xã hội\n- Lớp DH39NH'
                    }
                    className="w-full rounded-[8px] border border-ink/15 bg-canvas p-3 text-[13px] leading-relaxed text-ink placeholder:font-light placeholder:text-muted/65 focus:border-champagne focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div
                      role="group"
                      aria-label="Chọn buổi mặc định khi tạo nhóm"
                      className="inline-flex items-center rounded-full border border-ink/12 bg-canvas p-0.5"
                    >
                      {(
                        [
                          { key: 'morning', label: 'Buổi sáng', icon: Sun },
                          {
                            key: 'afternoon',
                            label: 'Buổi chiều',
                            icon: Sunset,
                          },
                          { key: 'all', label: 'Cả ngày', icon: null },
                        ] as const
                      ).map((opt) => {
                        const Icon = opt.icon
                        const active = groupSessionInput === opt.key
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => setGroupSessionInput(opt.key)}
                            aria-pressed={active}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                              active
                                ? 'bg-obsidian text-white'
                                : 'text-muted hover:text-ink'
                            }`}
                          >
                            {Icon && <Icon className="h-3 w-3" />}
                            <span>{opt.label}</span>
                          </button>
                        )
                      })}
                    </div>

                    <button
                      type="button"
                      disabled={parsedDraftGroups.length === 0}
                      onClick={handleAddGroupLinks}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-obsidian px-3.5 py-1.5 text-[11.5px] font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5 text-champagne-soft" />
                      <span>
                        {parsedDraftGroups.length > 0
                          ? `Tạo ${parsedDraftGroups.length} link nhóm`
                          : 'Tạo link nhóm'}
                      </span>
                    </button>
                  </div>
                </div>

                {recentGroupLinks.length > 0 && (
                  <div className="border-t border-ink/8 pt-3">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                      <span className="font-medium text-ink tabular-nums">
                        Danh sách link nhóm ({recentGroupLinks.length} nhóm) ·
                        Đã gửi:{' '}
                        {recentGroupLinks.filter((entry) => entry.sent).length}/
                        {recentGroupLinks.length}
                      </span>
                      <button
                        type="button"
                        onClick={handleClearAllGroupLinks}
                        className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-muted hover:text-accent-wine"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Xóa hết</span>
                      </button>
                    </div>

                    <ul className="divide-y divide-ink/8 overflow-hidden rounded-[9px] border border-ink/10 bg-canvas">
                      {recentGroupLinks.map((entry) => {
                        const entryUrl = makeGroupUrl(
                          entry.groupName,
                          entry.session,
                        )
                        const urlKey = `group-url-${entry.id}`
                        const msgKey = `group-msg-${entry.id}`
                        return (
                          <li
                            key={entry.id}
                            className="space-y-2 px-3 py-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleGroupSent(entry.id)}
                                className="flex min-w-0 cursor-pointer items-center gap-2 text-left"
                              >
                                <span
                                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
                                    entry.sent
                                      ? 'border-obsidian bg-obsidian text-white'
                                      : 'border-ink/25 bg-canvas text-transparent'
                                  }`}
                                >
                                  <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                                </span>
                                <span
                                  className={`truncate text-[12.5px] font-medium ${
                                    entry.sent
                                      ? 'text-muted line-through'
                                      : 'text-ink'
                                  }`}
                                >
                                  {entry.groupName}
                                </span>
                              </button>

                              <div
                                role="group"
                                aria-label={`Chọn buổi cho nhóm ${entry.groupName}`}
                                className="inline-flex shrink-0 items-center rounded-full border border-ink/12 bg-alabaster/70 p-0.5"
                              >
                                {(
                                  [
                                    { key: 'morning', label: 'Sáng' },
                                    { key: 'afternoon', label: 'Chiều' },
                                    { key: 'all', label: 'Cả ngày' },
                                  ] as const
                                ).map((opt) => (
                                  <button
                                    key={opt.key}
                                    type="button"
                                    onClick={() =>
                                      handleSetGroupSession(entry.id, opt.key)
                                    }
                                    aria-pressed={entry.session === opt.key}
                                    className={`cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors ${
                                      entry.session === opt.key
                                        ? 'bg-obsidian text-white'
                                        : 'text-muted hover:text-ink'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleCopyGroupInvite(
                                    entry.groupName,
                                    entry.session,
                                    'url',
                                    urlKey,
                                  )
                                }
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink/15 bg-canvas px-2.5 py-1 text-[11px] font-medium text-ink hover:border-obsidian"
                              >
                                {copiedId === urlKey ? (
                                  <Check className="h-3 w-3 text-accent-wine" />
                                ) : (
                                  <Copy className="h-3 w-3 text-champagne" />
                                )}
                                <span>
                                  {copiedId === urlKey
                                    ? 'Đã copy'
                                    : 'Copy link'}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  void handleCopyGroupInvite(
                                    entry.groupName,
                                    entry.session,
                                    'msg',
                                    msgKey,
                                  )
                                }
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-obsidian px-2.5 py-1 text-[11px] font-medium text-white hover:opacity-90"
                              >
                                {copiedId === msgKey ? (
                                  <Check className="h-3 w-3 text-champagne-soft" />
                                ) : (
                                  <MessageSquare className="h-3 w-3 text-champagne-soft" />
                                )}
                                <span>
                                  {copiedId === msgKey
                                    ? 'Đã copy tin'
                                    : 'Copy tin Zalo'}
                                </span>
                              </button>

                              <a
                                href={entryUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Mở thử link nhóm ${entry.groupName}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-ink/15 bg-canvas text-muted hover:text-ink"
                              >
                                <ExternalLink className="h-3 w-3" />
                              </a>

                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveLocalGroupLink(entry.id)
                                }
                                aria-label={`Xóa nhóm ${entry.groupName}`}
                                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-ink/12 bg-canvas text-muted hover:border-accent-wine hover:text-accent-wine"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}
              </div>

              <div>
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                  <span className="font-medium text-ink">
                    Danh sách link cá nhân hóa ({guestNames.length} người)
                  </span>
                  <span className="text-muted tabular-nums">
                    Đã gửi: {guestNames.filter((n) => sentMap[n]).length} /{' '}
                    {guestNames.length}
                  </span>
                </div>

                {/* Session Filter Pills & Quick Counts */}
                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      {
                        key: 'everyone',
                        label: `Tất cả (${guestNames.length})`,
                      },
                      {
                        key: 'morning',
                        label: `Buổi sáng (${sessionCounts.morning})`,
                      },
                      {
                        key: 'afternoon',
                        label: `Buổi chiều (${sessionCounts.afternoon})`,
                      },
                      {
                        key: 'all',
                        label: `Cả ngày (${sessionCounts.all})`,
                      },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setSessionFilter(item.key)}
                      className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors tabular-nums ${
                        sessionFilter === item.key
                          ? 'border-obsidian bg-obsidian text-white'
                          : 'border-ink/12 bg-canvas text-muted hover:border-champagne hover:text-ink'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {/* Sent / Unsent Status Filter Pills */}
                <div className="mb-3 flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      {
                        key: 'all',
                        label: `Mọi trạng thái (${sentCounts.total})`,
                        activeClass: 'border-obsidian bg-obsidian text-white',
                      },
                      {
                        key: 'unsent',
                        label: `Chưa gửi (${sentCounts.unsent})`,
                        activeClass: 'border-champagne bg-champagne text-white',
                      },
                      {
                        key: 'sent',
                        label: `Đã gửi (${sentCounts.sent})`,
                        activeClass:
                          'border-accent-wine bg-accent-wine text-white',
                      },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setSentFilter(item.key)}
                      className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors tabular-nums ${
                        sentFilter === item.key
                          ? item.activeClass
                          : 'border-ink/12 bg-canvas text-muted hover:border-champagne hover:text-ink'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <ul className="divide-y divide-ink/8 rounded-[10px] border border-ink/10 bg-alabaster/40">
                  {filteredGuestNames.length === 0 ? (
                    <li className="px-4 py-6 text-center text-[12px] font-light text-muted">
                      Chưa có khách nào thuộc nhóm này.
                    </li>
                  ) : (
                    filteredGuestNames.map((name) => {
                      const persistedCode = savedCodeMap[name]
                      const guestUrl = persistedCode
                        ? makeGuestUrl(name, persistedCode)
                        : ''
                      const isSent = Boolean(sentMap[name])
                      const currentSession = sessionMap[name] ?? 'all'

                      return (
                        <li
                          key={name}
                          className="flex flex-col gap-2.5 px-3.5 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
                        >
                          <div className="flex flex-wrap items-center gap-2.5">
                            <label className="flex cursor-pointer items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={isSent}
                                onChange={() => void handleToggleSent(name)}
                                className="h-4 w-4 accent-obsidian"
                              />
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`text-[13.5px] font-medium ${
                                    isSent
                                      ? 'text-muted line-through'
                                      : 'text-ink'
                                  }`}
                                >
                                  {name}
                                </span>
                                <span
                                  title="Mã định danh cuối link mời riêng của khách"
                                  className="rounded border border-ink/10 bg-canvas px-1.5 py-0.5 font-mono text-[10.5px] font-medium tracking-[0.04em] text-muted"
                                >
                                  {persistedCode
                                    ? `${persistedCode}`
                                    : 'Chưa lưu'}
                                </span>
                              </div>
                            </label>

                            {/* Per-Guest Session Switcher (Sáng / Chiều / Cả ngày) */}
                            <div
                              role="group"
                              aria-label={`Chọn buổi mời cho ${name}`}
                              className="inline-flex items-center rounded-full border border-ink/12 bg-canvas p-0.5"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  void handleChangeGuestSession(name, 'morning')
                                }
                                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
                                  currentSession === 'morning'
                                    ? 'bg-champagne text-white shadow-2xs'
                                    : 'text-muted hover:text-ink'
                                }`}
                              >
                                <Sun className="h-2.5 w-2.5" strokeWidth={2} />
                                <span>Sáng</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleChangeGuestSession(
                                    name,
                                    'afternoon',
                                  )
                                }
                                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
                                  currentSession === 'afternoon'
                                    ? 'bg-accent-wine text-white shadow-2xs'
                                    : 'text-muted hover:text-ink'
                                }`}
                              >
                                <Sunset
                                  className="h-2.5 w-2.5"
                                  strokeWidth={2}
                                />
                                <span>Chiều</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleChangeGuestSession(name, 'all')
                                }
                                className={`cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
                                  currentSession === 'all'
                                    ? 'bg-obsidian text-white shadow-2xs'
                                    : 'text-muted hover:text-ink'
                                }`}
                              >
                                Cả ngày
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyGuestInvite(name, 'url')
                              }
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink/15 bg-canvas px-2.5 py-1 text-[11px] font-medium text-ink hover:border-obsidian"
                            >
                              {copiedId === `url-${name}` ? (
                                <Check className="h-3 w-3 text-accent-wine" />
                              ) : (
                                <Copy className="h-3 w-3 text-champagne" />
                              )}
                              <span>
                                {copiedId === `url-${name}`
                                  ? 'Đã copy'
                                  : 'Copy link'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyGuestInvite(name, 'thanks')
                              }
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-champagne/45 bg-canvas px-2.5 py-1 text-[11px] font-medium text-ink hover:border-obsidian"
                            >
                              {copiedId === `thanks-${name}` ? (
                                <Check className="h-3 w-3 text-accent-wine" />
                              ) : (
                                <Heart className="h-3 w-3 text-accent-wine" />
                              )}
                              <span>
                                {copiedId === `thanks-${name}`
                                  ? 'Đã copy'
                                  : 'Copy cảm ơn'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyGuestInvite(name, 'msg')
                              }
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-obsidian px-2.5 py-1 text-[11px] font-medium text-white hover:opacity-90"
                            >
                              {copiedId === `msg-${name}` ? (
                                <Check className="h-3 w-3 text-champagne-soft" />
                              ) : (
                                <MessageSquare className="h-3 w-3 text-champagne-soft" />
                              )}
                              <span>
                                {copiedId === `msg-${name}`
                                  ? 'Đã copy tin'
                                  : 'Copy tin Zalo'}
                              </span>
                            </button>

                            {guestUrl ? (
                              <a
                                href={guestUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Mở thử thiệp của ${name}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-ink/15 bg-canvas text-muted hover:text-ink"
                              >
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  void ensurePersistedGuestCode(name).then(
                                    (code) => {
                                      window.open(
                                        makeGuestUrl(name, code),
                                        '_blank',
                                        'noopener,noreferrer',
                                      )
                                    },
                                  )
                                }}
                                aria-label={`Lưu và mở thử thiệp của ${name}`}
                                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-ink/15 bg-canvas text-muted hover:text-ink"
                              >
                                <ExternalLink className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </li>
                      )
                    })
                  )}
                </ul>
              </div>
            </div>
          )}

          {/* TAB 3: RSVP & GUESTBOOK MODERATION DASHBOARD (SUPABASE) */}
          {activeTab === 'rsvps' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
                <div className="rounded-[10px] border border-ink/8 bg-alabaster p-3.5">
                  <p className="font-geo text-[24px] font-light text-ink tabular-nums">
                    {attendingCount}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">Phiếu sẽ tham dự</p>
                </div>
                <div className="rounded-[10px] border border-ink/8 bg-alabaster p-3.5">
                  <p className="font-geo text-[24px] font-light text-ink tabular-nums">
                    {totalHeadcount}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">Tổng số khách</p>
                </div>
                <div className="rounded-[10px] border border-ink/8 bg-alabaster p-3.5">
                  <p className="font-geo text-[24px] font-light text-ink tabular-nums">
                    {visibleWishesCount}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    Lời chúc đang hiện
                  </p>
                </div>
                <div className="rounded-[10px] border border-ink/8 bg-alabaster p-3.5">
                  <p className="font-geo text-[24px] font-light text-ink tabular-nums">
                    {visiblePhotosCount}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    Ảnh Kho Chung
                  </p>
                </div>
              </div>

              {/* SUBSECTION A: RSVP SUBMISSIONS */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13px] font-medium text-ink">
                    Phiếu xác nhận tham dự ({rsvps.length})
                  </p>
                  <div className="flex items-center gap-2">
                    {rsvps.length > 0 && (
                      <button
                        type="button"
                        onClick={() => void handleClearAllRsvps()}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink/15 bg-canvas px-3 py-1.5 text-[11px] font-medium text-muted transition-colors hover:border-accent-wine hover:text-accent-wine"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Xóa hết</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      disabled={rsvps.length === 0}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-obsidian px-3.5 py-1.5 text-[11px] font-medium text-white hover:opacity-90 disabled:opacity-40"
                    >
                      <Download className="h-3.5 w-3.5 text-champagne-soft" />
                      <span>Xuất Excel (.CSV)</span>
                    </button>
                  </div>
                </div>

                {rsvps.length === 0 ? (
                  <p className="rounded-[10px] border border-dashed border-ink/15 bg-alabaster/50 py-6 text-center text-[12.5px] font-light text-muted">
                    Chưa có khách nào gửi xác nhận tham dự.
                  </p>
                ) : (
                  <ul className="divide-y divide-ink/8 overflow-hidden rounded-[10px] border border-ink/10 bg-alabaster/40">
                    {rsvps.map((rsvp) => (
                      <li
                        key={rsvp.id}
                        className="flex items-center justify-between gap-2.5 px-3.5 py-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="truncate font-serif text-[16.5px] italic text-ink">
                            {rsvp.guestName}
                          </span>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 font-geo text-[10px] font-medium tabular-nums ${
                              rsvp.status === 'attending'
                                ? 'bg-obsidian text-white'
                                : 'bg-canvas text-accent-wine ring-1 ring-accent-wine/25'
                            }`}
                          >
                            {rsvp.status === 'attending'
                              ? `Tham dự · ${rsvp.guestsCount} người`
                              : 'Từ xa'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleDeleteRsvp(rsvp.id)}
                          aria-label={`Xóa phiếu xác nhận của ${rsvp.guestName}`}
                          title="Xóa phiếu xác nhận"
                          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/12 bg-canvas text-muted transition-colors hover:border-accent-wine hover:text-accent-wine"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* SUBSECTION B: GUESTBOOK WISHES MODERATION (HIDE / SHOW / DELETE) */}
              <div className="space-y-3 border-t border-ink/10 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[13px] font-medium text-ink">
                      Quản lý Tường Lưu Bút ({allWishes.length} lời chúc)
                    </p>
                    <p className="text-[11.5px] font-light text-muted">
                      Ẩn tạm hoặc xóa lời chúc khỏi thiệp mời
                    </p>
                  </div>
                  {hasVisibleSeeds && (
                    <button
                      type="button"
                      onClick={() => void handleHideAllSeeds()}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-champagne/40 bg-alabaster px-3 py-1.5 text-[11px] font-medium text-champagne transition-colors hover:border-champagne hover:text-ink"
                    >
                      <EyeOff className="h-3 w-3" />
                      <span>Ẩn 3 lời chúc mẫu</span>
                    </button>
                  )}
                </div>

                {allWishes.length === 0 ? (
                  <p className="rounded-[10px] border border-dashed border-ink/15 bg-alabaster/50 py-6 text-center text-[12.5px] font-light text-muted">
                    Tường Lưu Bút hiện chưa có lời chúc nào.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {allWishes.map((wish) => (
                      <li
                        key={wish.id}
                        className={`rounded-[10px] border p-4 transition-colors ${
                          wish.hidden
                            ? 'border-dashed border-ink/15 bg-alabaster/30 opacity-65'
                            : 'border-ink/10 bg-canvas'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-serif text-[17px] italic text-ink">
                              {wish.author}
                            </span>
                            {wish.roleTag && (
                              <span className="rounded-full bg-alabaster px-2 py-0.5 text-[10px] font-medium text-champagne">
                                {wish.roleTag}
                              </span>
                            )}
                            {wish.isSeed && (
                              <span className="rounded-full border border-ink/10 bg-alabaster px-2 py-0.5 text-[9.5px] font-medium text-muted">
                                Mẫu sẵn
                              </span>
                            )}
                            {wish.hidden && (
                              <span className="rounded-full bg-accent-wine/10 px-2 py-0.5 text-[9.5px] font-medium text-accent-wine">
                                Đang ẩn khỏi thiệp
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleToggleWishHidden(wish.id)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink/15 bg-canvas px-2.5 py-1 text-[11px] font-medium text-ink transition-colors hover:border-obsidian"
                            >
                              {wish.hidden ? (
                                <>
                                  <Eye className="h-3 w-3 text-champagne" />
                                  <span>Hiện lại</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-3 w-3 text-muted" />
                                  <span>Ẩn</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => void handleDeleteWish(wish.id)}
                              aria-label={`Xóa lời chúc của ${wish.author}`}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink/15 bg-canvas px-2.5 py-1 text-[11px] font-medium text-muted transition-colors hover:border-accent-wine hover:text-accent-wine"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Xóa</span>
                            </button>
                          </div>
                        </div>

                        <p className="mt-2 text-[12.5px] leading-relaxed font-light text-ink/85">
                          “{wish.message}”
                        </p>

                        {(wish.photoDataUrl || wish.signatureDataUrl) && (
                          <div className="mt-2.5 flex items-center gap-3">
                            {wish.photoDataUrl && (
                              <img
                                src={wish.photoDataUrl}
                                alt={`Ảnh đính kèm từ ${wish.author}`}
                                className="h-12 w-12 rounded-[6px] object-cover"
                              />
                            )}
                            {wish.signatureDataUrl && (
                              <img
                                src={wish.signatureDataUrl}
                                alt={`Chữ ký ${wish.author}`}
                                className="h-8 object-contain"
                              />
                            )}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* SUBSECTION C: SHARED PHOTOBOOTH GALLERY CONTROL & MODERATION */}
              <div className="space-y-4 border-t border-ink/10 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-ink/10 bg-alabaster/70 p-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Camera className="h-4 w-4 text-champagne" />
                      <p className="text-[13px] font-medium text-ink">
                        Kho Ảnh Photobooth Chung ({photoboothPosts.length} ảnh)
                      </p>
                    </div>
                    <p className="mt-1 text-[11.5px] font-light text-muted">
                      {gallerySettings.uploadsOpen
                        ? 'Đang mở cổng — khách chụp xong bấm Đăng sẽ hiện công khai trên mọi thiệp.'
                        : 'Đang khóa hẹn ngày lễ — khách bấm Đăng sẽ nhận thông báo hẹn chụp ngày tốt nghiệp.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleToggleGalleryUploads()}
                    disabled={isUpdatingGallery}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-[11.5px] font-medium transition-opacity hover:opacity-92 disabled:opacity-55 ${
                      gallerySettings.uploadsOpen
                        ? 'border border-accent-wine/30 bg-canvas text-accent-wine'
                        : 'bg-obsidian text-white'
                    }`}
                  >
                    {gallerySettings.uploadsOpen ? (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        <span>Khóa hẹn ngày lễ</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="h-3.5 w-3.5 text-champagne-soft" />
                        <span>Mở cổng đăng ảnh</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="host-gallery-closed-notice"
                    className="block text-[12px] font-medium text-muted"
                  >
                    Lời nhắn khi khách bấm “Đăng lên Kho Ảnh” trước ngày tốt
                    nghiệp
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="host-gallery-closed-notice"
                      type="text"
                      maxLength={240}
                      value={closedNoticeInput}
                      onChange={(e) => {
                        setClosedNoticeInput(e.target.value)
                        setGallerySaveNotice('')
                      }}
                      className="flex-1 rounded-[8px] border border-ink/15 bg-alabaster/70 px-3 py-2 text-[12.5px] text-ink focus:border-champagne focus:bg-canvas focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void handleSaveClosedNotice()}
                      disabled={isUpdatingGallery}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] bg-obsidian px-3.5 py-2 text-[11.5px] font-medium text-white hover:opacity-90 disabled:opacity-55"
                    >
                      <Save className="h-3.5 w-3.5 text-champagne-soft" />
                      <span>Lưu</span>
                    </button>
                  </div>
                  {gallerySaveNotice && (
                    <p className="text-[11.5px] font-medium text-accent-wine">
                      {gallerySaveNotice}
                    </p>
                  )}
                </div>

                {photoboothPosts.length === 0 ? (
                  <p className="rounded-[10px] border border-dashed border-ink/15 bg-alabaster/50 py-6 text-center text-[12.5px] font-light text-muted">
                    Chưa có khung ảnh Photobooth nào được đăng lên kho chung.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {photoboothPosts.map((post) => (
                      <div
                        key={post.id}
                        className={`overflow-hidden rounded-[10px] border p-2.5 transition-opacity ${
                          post.hidden
                            ? 'border-dashed border-ink/20 bg-alabaster/30 opacity-60'
                            : 'border-ink/10 bg-canvas'
                        }`}
                      >
                        <img
                          src={post.imageUrl}
                          alt={`Ảnh của ${post.guestName}`}
                          className="h-40 w-full rounded-[6px] bg-alabaster object-contain"
                        />
                        <div className="mt-2">
                          <p className="truncate font-serif text-[15px] italic text-ink">
                            {post.guestName}
                          </p>
                          {post.caption && (
                            <p className="truncate text-[11px] font-light text-muted">
                              “{post.caption}”
                            </p>
                          )}
                        </div>
                        <div className="mt-2.5 flex items-center justify-between gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void handleTogglePhotoboothHidden(post.id)
                            }
                            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border border-ink/15 bg-canvas py-1 text-[10.5px] font-medium text-ink hover:border-obsidian"
                          >
                            {post.hidden ? (
                              <>
                                <Eye className="h-3 w-3 text-champagne" />
                                <span>Hiện</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3 w-3 text-muted" />
                                <span>Ẩn</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleDeletePhotoboothPost(post.id)
                            }
                            aria-label={`Xóa ảnh của ${post.guestName}`}
                            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border border-ink/15 bg-canvas py-1 text-[10.5px] font-medium text-muted hover:border-accent-wine hover:text-accent-wine"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Xóa</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: SECURITY & CHANGE HOST PIN */}
          {activeTab === 'security' && (
            <div className="space-y-5 text-[13px]">
              <form
                onSubmit={handleChangePinSubmit}
                className="space-y-3 rounded-[10px] border border-ink/10 bg-canvas p-4"
              >
                <div className="flex items-center gap-2 font-medium text-ink">
                  <KeyRound className="h-4 w-4 text-champagne" />
                  <span>Đổi mã PIN Chủ Tiệc</span>
                </div>
                <p className="text-[12px] font-light text-muted">
                  Cập nhật mã PIN riêng để bảo vệ trang quản lý thiệp của bạn.
                </p>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={newPin}
                    onChange={(e) => {
                      setNewPin(e.target.value)
                      setPinChangeNotice('')
                      setPinChangeError('')
                    }}
                    placeholder="Nhập mã PIN mới (từ 4 ký tự)..."
                    className="flex-1 rounded-[8px] border border-ink/15 bg-alabaster/70 px-3 py-2 text-[13px] focus:border-champagne focus:bg-canvas focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer rounded-[8px] bg-obsidian px-4 py-2 text-[12px] font-medium text-white hover:opacity-90"
                  >
                    Cập nhật PIN
                  </button>
                </div>
                {pinChangeNotice && (
                  <p className="text-[12px] font-medium text-champagne">
                    {pinChangeNotice}
                  </p>
                )}
                {pinChangeError && (
                  <p className="text-[12px] text-accent-wine">
                    {pinChangeError}
                  </p>
                )}
              </form>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/15 bg-canvas px-4 py-2 text-[12px] font-medium text-muted transition-colors hover:border-accent-wine hover:text-accent-wine"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Đăng xuất phiên Chủ Tiệc</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
