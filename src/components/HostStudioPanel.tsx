import { useMemo, useState } from 'react'
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Link2,
  MessageSquare,
  SlidersHorizontal,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import type { GuestbookWish } from '../data/invitation'
import {
  clearAllRsvps,
  deleteRsvpById,
  deleteWishById,
  getGoogleSheetsWebhookUrl,
  hideAllSeedWishes,
  loadAllRsvps,
  loadGuestbookWishes,
  saveGoogleSheetsWebhookUrl,
  toggleWishHidden,
  type RsvpSubmission,
} from '../lib/rsvpApi'
import { HostContentEditor } from './HostContentEditor'

interface HostStudioPanelProps {
  onDataChanged: (payload: {
    visibleWishes: GuestbookWish[]
    activeRsvp: RsvpSubmission | null
  }) => void
  onPreviewAsGuest: () => void
}

type HostTab = 'editor' | 'links' | 'rsvps' | 'sheets'

const GUEST_LIST_KEY = 'thiep_tot_nghiep_host_guests_v1'
const SENT_TRACKER_KEY = 'thiep_tot_nghiep_host_sent_v1'

const DEFAULT_GUEST_LIST = 'Minh Anh\nTuấn Kiệt\nThảo My\nGia Huy'
const DEFAULT_ZALO_TEMPLATE =
  'Chào {ten} nha! Mình trân trọng gửi bạn thiệp mời Lễ Tốt Nghiệp của mình. Nhớ mở thiệp nhận vé 3D và ký tên lưu bút giúp mình nhé: {link}'

const APPS_SCRIPT_SNIPPET = `function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Thời gian', 'Mã vé', 'Tên khách', 'Trạng thái', 'Số người', 'Vai trò', 'Lời chúc', 'Có chữ ký']);
  }
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    new Date(),
    data.ticketCode || '',
    data.guestName || '',
    data.status === 'attending' ? 'Tham dự' : 'Gửi lời chúc',
    data.guestsCount || 0,
    data.roleTag || '',
    data.wish || '',
    data.hasSignature ? 'Có' : 'Không'
  ]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}`

/**
 * Secret Host Studio Dashboard (?host=1) for the graduate:
 * - Bulk personalized invite link & Zalo message generator
 * - RSVP & Guestbook CSV export dashboard
 * - 1-click Google Sheets Apps Script & Free Hosting guide
 */
export function HostStudioPanel({
  onDataChanged,
  onPreviewAsGuest,
}: HostStudioPanelProps) {
  const { config } = useInvitationConfig()
  const [activeTab, setActiveTab] = useState<HostTab>('editor')
  const [rsvps, setRsvps] = useState<RsvpSubmission[]>(() => loadAllRsvps())
  const [allWishes, setAllWishes] = useState<GuestbookWish[]>(() =>
    loadGuestbookWishes({ includeHidden: true }),
  )
  const [guestListRaw, setGuestListRaw] = useState<string>(() => {
    if (typeof window === 'undefined') return DEFAULT_GUEST_LIST
    return window.localStorage.getItem(GUEST_LIST_KEY) || DEFAULT_GUEST_LIST
  })
  const [messageTemplate, setMessageTemplate] = useState(DEFAULT_ZALO_TEMPLATE)
  const [sentMap, setSentMap] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {}
    try {
      return JSON.parse(
        window.localStorage.getItem(SENT_TRACKER_KEY) || '{}',
      ) as Record<string, boolean>
    } catch {
      return {}
    }
  })
  const [copiedId, setCopiedId] = useState<string>('')
  const [webhookInput, setWebhookInput] = useState<string>(() =>
    getGoogleSheetsWebhookUrl(),
  )
  const [webhookSaved, setWebhookSaved] = useState(false)

  const visibleWishesCount = allWishes.filter((w) => !w.hidden).length
  const hasVisibleSeeds = allWishes.some(
    (w) => w.id.startsWith('wish-seed-') && !w.hidden,
  )

  const handleDeleteRsvp = (id: string) => {
    const { rsvps: nextRsvps, activeRsvp } = deleteRsvpById(id)
    setRsvps(nextRsvps)
    onDataChanged({
      visibleWishes: loadGuestbookWishes({ includeHidden: false }),
      activeRsvp,
    })
  }

  const handleClearAllRsvps = () => {
    const { rsvps: nextRsvps, activeRsvp } = clearAllRsvps()
    setRsvps(nextRsvps)
    onDataChanged({
      visibleWishes: loadGuestbookWishes({ includeHidden: false }),
      activeRsvp,
    })
  }

  const handleToggleWishHidden = (wishId: string) => {
    const { visibleWishes, allWishes: nextAll } = toggleWishHidden(wishId)
    setAllWishes(nextAll)
    onDataChanged({
      visibleWishes,
      activeRsvp: rsvps[0] ?? null,
    })
  }

  const handleDeleteWish = (wishId: string) => {
    const { visibleWishes, allWishes: nextAll } = deleteWishById(wishId)
    setAllWishes(nextAll)
    onDataChanged({
      visibleWishes,
      activeRsvp: rsvps[0] ?? null,
    })
  }

  const handleHideAllSeeds = () => {
    const { visibleWishes, allWishes: nextAll } = hideAllSeedWishes()
    setAllWishes(nextAll)
    onDataChanged({
      visibleWishes,
      activeRsvp: rsvps[0] ?? null,
    })
  }

  const guestNames = useMemo(
    () =>
      guestListRaw
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    [guestListRaw],
  )

  const baseUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://your-site.vercel.app/'

  const makeGuestUrl = (name: string) => {
    const url = new URL(baseUrl)
    url.searchParams.set('to', name)
    return url.toString()
  }

  const handleGuestListChange = (next: string) => {
    setGuestListRaw(next)
    try {
      window.localStorage.setItem(GUEST_LIST_KEY, next)
    } catch {
      // Ignore storage error
    }
  }

  const toggleSent = (name: string) => {
    setSentMap((prev) => {
      const next = { ...prev, [name]: !prev[name] }
      try {
        window.localStorage.setItem(SENT_TRACKER_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage error
      }
      return next
    })
  }

  const copyText = async (text: string, id: string, markSentName?: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Ignore clipboard error in restricted context
    }
    setCopiedId(id)
    window.setTimeout(() => setCopiedId(''), 1800)

    if (markSentName && !sentMap[markSentName]) {
      toggleSent(markSentName)
    }
  }

  const handleExportCsv = () => {
    const headers = [
      'Mã vé',
      'Tên khách',
      'Trạng thái',
      'Số người',
      'Vai trò',
      'Lời chúc',
      'Thời gian',
    ]
    const rows = rsvps.map((r) => [
      r.ticketCode,
      r.guestName,
      r.status === 'attending' ? 'Tham dự' : 'Gửi lời chúc từ xa',
      String(r.guestsCount),
      r.roleTag ?? '',
      (r.wish ?? '').replace(/"/g, '""'),
      r.submittedAt,
    ])
    const csvLines = [
      headers.join(','),
      ...rows.map((cols) => cols.map((c) => `"${c}"`).join(',')),
    ]
    // UTF-8 BOM ensures Vietnamese displays cleanly when opened directly in Excel
    const blob = new Blob([`\uFEFF${csvLines.join('\n')}`], {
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

  const attendingCount = rsvps.filter((r) => r.status === 'attending').length
  const totalHeadcount = rsvps.reduce(
    (sum, r) => sum + (r.status === 'attending' ? r.guestsCount : 0),
    0,
  )

  return (
    <div className="min-h-[100dvh] w-full bg-stage px-4 py-6 text-ink">
      <div className="mx-auto w-full max-w-[680px] overflow-hidden rounded-[14px] border border-ink/10 bg-canvas shadow-[0_24px_60px_-24px_rgba(26,27,30,0.22)]">
        {/* Obsidian Host Studio Header */}
        <header className="flex items-center justify-between gap-3 bg-obsidian px-6 py-5 text-white">
          <div>
            <p className="font-geo text-[9.5px] font-medium tracking-[0.26em] text-champagne-soft uppercase">
              HOST STUDIO · CHẾ ĐỘ CHỦ TIỆC
            </p>
            <h1 className="mt-1 font-serif text-[24px] leading-tight font-light">
              Quản lý thiệp {config.vietnameseTitle}
            </h1>
          </div>
          <button
            type="button"
            onClick={onPreviewAsGuest}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-2 text-[11.5px] font-medium text-white transition-colors hover:bg-white/20"
          >
            <X className="h-3.5 w-3.5" />
            <span>Xem thiệp</span>
          </button>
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
            onClick={() => setActiveTab('sheets')}
            className={`flex cursor-pointer items-center justify-center gap-1.5 py-3.5 transition-colors ${
              activeTab === 'sheets'
                ? 'border-b-2 border-obsidian bg-canvas text-ink'
                : 'text-muted hover:text-ink'
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-champagne" />
            <span>Google Sheets</span>
          </button>
        </nav>

        <div className="p-6">
          {/* TAB 0: FULL CONTENT & TEXT CUSTOMIZATION EDITOR */}
          {activeTab === 'editor' && (
            <HostContentEditor onPreviewAsGuest={onPreviewAsGuest} />
          )}

          {/* TAB 1: BULK PERSONALIZED INVITE LINK GENERATOR */}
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
                  onChange={(e) => handleGuestListChange(e.target.value)}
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
                    (giữ nguyên {'{ten}'} và {'{link}'})
                  </span>
                </label>
                <textarea
                  id="host-zalo-template"
                  rows={2}
                  value={messageTemplate}
                  onChange={(e) => setMessageTemplate(e.target.value)}
                  className="mt-1.5 w-full rounded-[8px] border border-ink/15 bg-alabaster/70 p-3 text-[12.5px] leading-relaxed text-ink focus:border-champagne focus:bg-canvas focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-2.5 flex items-center justify-between text-[12px]">
                  <span className="font-medium text-ink">
                    Danh sách link cá nhân hóa ({guestNames.length} người)
                  </span>
                  <span className="text-muted tabular-nums">
                    Đã gửi:{' '}
                    {guestNames.filter((n) => sentMap[n]).length} /{' '}
                    {guestNames.length}
                  </span>
                </div>

                <ul className="divide-y divide-ink/8 rounded-[10px] border border-ink/10 bg-alabaster/40">
                  {guestNames.map((name) => {
                    const guestUrl = makeGuestUrl(name)
                    const zaloText = messageTemplate
                      .replace(/\{ten\}/g, name)
                      .replace(/\{link\}/g, guestUrl)
                    const isSent = Boolean(sentMap[name])

                    return (
                      <li
                        key={name}
                        className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-3"
                      >
                        <label className="flex min-w-[140px] cursor-pointer items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={isSent}
                            onChange={() => toggleSent(name)}
                            className="h-4 w-4 accent-obsidian"
                          />
                          <span
                            className={`text-[13.5px] font-medium ${
                              isSent
                                ? 'text-muted line-through'
                                : 'text-ink'
                            }`}
                          >
                            {name}
                          </span>
                        </label>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => copyText(guestUrl, `url-${name}`, name)}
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
                              copyText(zaloText, `msg-${name}`, name)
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

                          <a
                            href={guestUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Mở thử thiệp của ${name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-ink/15 bg-canvas text-muted hover:text-ink"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          )}

          {/* TAB 2: RSVP & GUESTBOOK MODERATION DASHBOARD */}
          {activeTab === 'rsvps' && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-3 text-center">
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
                        onClick={handleClearAllRsvps}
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
                    Chưa có phiếu RSVP nào trên thiết bị này.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {rsvps.map((rsvp) => (
                      <li
                        key={rsvp.id}
                        className="rounded-[10px] border border-ink/10 bg-alabaster/40 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-serif text-[18px] italic text-ink">
                              {rsvp.guestName}
                            </span>
                            {rsvp.roleTag && (
                              <span className="ml-2 rounded-full bg-canvas px-2 py-0.5 text-[10px] font-medium text-champagne">
                                {rsvp.roleTag}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2.5">
                            <span className="font-geo text-[11px] font-medium text-accent-wine">
                              {rsvp.ticketCode} ·{' '}
                              {rsvp.status === 'attending'
                                ? `${rsvp.guestsCount} người`
                                : 'Từ xa'}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteRsvp(rsvp.id)}
                              aria-label={`Xóa phiếu RSVP của ${rsvp.guestName}`}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink/12 bg-canvas px-2.5 py-1 text-[10.5px] font-medium text-muted transition-colors hover:border-accent-wine hover:text-accent-wine"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Xóa</span>
                            </button>
                          </div>
                        </div>
                        {rsvp.wish && (
                          <p className="mt-2 text-[12.5px] font-light text-muted">
                            “{rsvp.wish}”
                          </p>
                        )}
                        {rsvp.signatureDataUrl && (
                          <img
                            src={rsvp.signatureDataUrl}
                            alt={`Chữ ký ${rsvp.guestName}`}
                            className="mt-2 h-8 object-contain"
                          />
                        )}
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
                      Ẩn tạm hoặc xóa vĩnh viễn bất kỳ lời chúc nào khỏi trang
                      thiệp công khai
                    </p>
                  </div>
                  {hasVisibleSeeds && (
                    <button
                      type="button"
                      onClick={handleHideAllSeeds}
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
                    {allWishes.map((wish) => {
                      const isSeed = wish.id.startsWith('wish-seed-')
                      return (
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
                              {isSeed && (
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
                                onClick={() => handleToggleWishHidden(wish.id)}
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
                                onClick={() => handleDeleteWish(wish.id)}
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
                      )
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: GOOGLE SHEETS SYNC & FREE HOSTING GUIDE */}
          {activeTab === 'sheets' && (
            <div className="space-y-5 text-[13px] leading-relaxed">
              <div className="rounded-[10px] border border-ink/10 bg-alabaster/60 p-4">
                <p className="font-medium text-ink">
                  1. Dán URL Google Apps Script Web App của bạn
                </p>
                <p className="mt-1 text-[12px] font-light text-muted">
                  Sau khi triển khai Apps Script, dán link dạng{' '}
                  <code className="rounded bg-canvas px-1 py-0.5 text-[11px]">
                    https://script.google.com/macros/s/.../exec
                  </code>{' '}
                  vào đây để test ngay, hoặc dán cố định vào{' '}
                  <code className="rounded bg-canvas px-1 py-0.5 text-[11px]">
                    src/lib/rsvpApi.ts
                  </code>
                  .
                </p>
                <div className="mt-3 flex gap-2">
                  <input
                    type="url"
                    value={webhookInput}
                    onChange={(e) => {
                      setWebhookInput(e.target.value)
                      setWebhookSaved(false)
                    }}
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="flex-1 rounded-[8px] border border-ink/15 bg-canvas px-3 py-2 text-[12.5px] focus:border-champagne focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      saveGoogleSheetsWebhookUrl(webhookInput)
                      setWebhookSaved(true)
                    }}
                    className="cursor-pointer rounded-[8px] bg-obsidian px-4 py-2 text-[12px] font-medium text-white hover:opacity-90"
                  >
                    {webhookSaved ? 'Đã lưu!' : 'Lưu URL'}
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <p className="font-medium text-ink">
                    2. Mã Google Apps Script (copy dán 1 lần dùng mãi)
                  </p>
                  <button
                    type="button"
                    onClick={() => copyText(APPS_SCRIPT_SNIPPET, 'apps-script')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink/15 bg-canvas px-3 py-1 text-[11px] font-medium text-ink hover:border-obsidian"
                  >
                    {copiedId === 'apps-script' ? (
                      <Check className="h-3 w-3 text-accent-wine" />
                    ) : (
                      <Copy className="h-3 w-3 text-champagne" />
                    )}
                    <span>
                      {copiedId === 'apps-script' ? 'Đã copy mã' : 'Copy mã'}
                    </span>
                  </button>
                </div>
                <pre className="mt-2 overflow-x-auto rounded-[8px] bg-obsidian p-3.5 text-[11px] leading-relaxed text-champagne-soft">
                  <code>{APPS_SCRIPT_SNIPPET}</code>
                </pre>
                <ol className="mt-3 list-decimal space-y-1 pl-5 text-[12px] font-light text-muted">
                  <li>Mở 1 file Google Sheets mới trên Google Drive.</li>
                  <li>
                    Chọn menu <strong>Tiện ích mở rộng → Apps Script</strong>,
                    dán đoạn mã trên rồi bấm Lưu.
                  </li>
                  <li>
                    Bấm <strong>Triển khai → Triển khai mới → Ứng dụng web</strong>{' '}
                    (Quyền truy cập chọn <strong>Bất kỳ ai</strong>).
                  </li>
                  <li>Copy đường link Web App dán vào ô phía trên là xong!</li>
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
