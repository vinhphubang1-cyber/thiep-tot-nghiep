import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUp,
  Camera,
  Download,
  Heart,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import {
  likePhotoboothPost,
  type PhotoboothGallerySettings,
  type PhotoboothPost,
} from '../lib/rsvpApi'
import { fireChampagneBurst } from '../utils/confetti'
import { PHOTOBOOTH_FRAMES } from '../utils/photoboothTemplates'

interface CommunityPhotoboothWallProps {
  posts: PhotoboothPost[]
  gallerySettings: PhotoboothGallerySettings
  isRefreshing: boolean
  onRefresh: () => void
  onPostLiked: (postId: string, nextLikes: number) => void
  onGoToBooth: () => void
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

function formatShortDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const dd = String(date.getDate()).padStart(2, '0')
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const hh = String(date.getHours()).padStart(2, '0')
  const min = String(date.getMinutes()).padStart(2, '0')
  return `${dd}/${mm} · ${hh}:${min}`
}

function getFrameLabel(frameKey: string): string {
  return (
    PHOTOBOOTH_FRAMES.find((f) => f.key === frameKey)?.label ?? 'Photobooth'
  )
}

/**
 * Shared Community Photobooth Memory Wall visible on every guest's personalized invitation:
 * - Before graduation day (0 posts): Refined editorial teaser inviting guests to snap together on ceremony day
 * - Once posts are live: 2-column Pinterest-style masonry gallery preserving authentic 2x6" & 4x6" print ratios
 *   with live likes, full-screen Lightbox inspection, and 1-tap photo download.
 */
export function CommunityPhotoboothWall({
  posts,
  gallerySettings,
  isRefreshing,
  onRefresh,
  onPostLiked,
  onGoToBooth,
}: CommunityPhotoboothWallProps) {
  const { config } = useInvitationConfig()
  const [selectedPost, setSelectedPost] = useState<PhotoboothPost | null>(null)
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({})

  const handleHeartPost = async (post: PhotoboothPost) => {
    setLikedIds((prev) => ({ ...prev, [post.id]: true }))
    const optimistic = post.likesCount + 1
    onPostLiked(post.id, optimistic)
    if (selectedPost?.id === post.id) {
      setSelectedPost({ ...selectedPost, likesCount: optimistic })
    }
    fireChampagneBurst(0.5, 0.65)
    const dbLikes = await likePhotoboothPost(post.id)
    if (typeof dbLikes === 'number') {
      onPostLiked(post.id, dbLikes)
      setSelectedPost((curr) =>
        curr && curr.id === post.id ? { ...curr, likesCount: dbLikes } : curr,
      )
    }
  }

  return (
    <section
      id="shared-photobooth-wall"
      aria-label="Kho ảnh kỷ yếu chung của mọi người"
      className="relative overflow-hidden bg-canvas px-5 py-16 text-center"
    >
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
      >
        <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
          SHARED MEMORY WALL
        </p>
        <p className="mt-1 font-script text-[44px] leading-[0.82] text-champagne">
          Our Gallery
        </p>
        <h2 className="mt-2 font-serif text-[26px] leading-snug font-light text-ink">
          Kho Ảnh Kỷ Yếu Chung
        </h2>
        <p className="mx-auto mt-1.5 max-w-[320px] text-[12.5px] leading-relaxed font-light text-muted">
          Mỗi khung ảnh Photobooth mọi người đăng lên sẽ xuất hiện tại đây để cả
          hội cùng ngắm ảnh của nhau trên mọi tấm thiệp
        </p>
      </motion.header>

      {posts.length === 0 ? (
        /* Refined Pre-Ceremony / Ready Gallery Showcase Card */
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: EASE_CINEMA }}
          className="relative mx-auto mt-7 max-w-[356px] overflow-hidden rounded-[14px] border border-champagne/30 bg-alabaster/80 px-6 py-8 shadow-[0_18px_40px_-24px_rgba(26,27,30,0.16)]"
        >
          {/* Decorative fanned print-card silhouette + hand-illustrated stickers */}
          <div
            aria-hidden="true"
            className="relative mx-auto flex h-[116px] w-[220px] items-center justify-center"
          >
            <div className="absolute left-4 top-3 h-[92px] w-[72px] -rotate-8 rounded-[6px] border border-ink/10 bg-canvas p-1.5 shadow-sm">
              <div className="h-[64px] w-full rounded-[3px] bg-stage/75" />
              <div className="mx-auto mt-2 h-1.5 w-8 rounded-full bg-champagne/35" />
            </div>
            <div className="absolute right-4 top-4 h-[92px] w-[72px] rotate-8 rounded-[6px] border border-ink/10 bg-canvas p-1.5 shadow-sm">
              <div className="h-[64px] w-full rounded-[3px] bg-stage/75" />
              <div className="mx-auto mt-2 h-1.5 w-8 rounded-full bg-champagne/35" />
            </div>
            <div className="relative z-10 flex h-[98px] w-[82px] flex-col items-center justify-center rounded-[6px] border border-champagne/40 bg-canvas p-2 shadow-md">
              <img
                src="/assets/stickers/booth-bear.png"
                alt=""
                className="h-14 w-auto object-contain"
              />
              <span className="mt-1 font-geo text-[7.5px] font-medium tracking-[0.18em] text-champagne uppercase">
                CLASS OF 2026
              </span>
            </div>
            <img
              src="/assets/stickers/booth-velvet-bow.png"
              alt=""
              className="pointer-events-none absolute top-0 right-11 z-20 h-9 w-auto rotate-12 drop-shadow-sm"
            />
            <img
              src="/assets/stickers/booth-camera.png"
              alt=""
              className="pointer-events-none absolute bottom-0 left-9 z-20 h-7 w-auto -rotate-8 drop-shadow-sm"
            />
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-champagne/40 bg-canvas px-3 py-1 font-geo text-[9.5px] font-medium tracking-[0.18em] text-accent-wine uppercase">
            <Sparkles className="h-3 w-3 text-champagne" strokeWidth={1.7} />
            <span>
              {gallerySettings.uploadsOpen
                ? 'Đang mở nhận ảnh kỷ yếu'
                : `Hẹn mở cổng · ${config.dateDots}`}
            </span>
          </div>

          <p className="mt-3 font-serif text-[18px] leading-relaxed font-light italic text-ink">
            “{gallerySettings.closedNotice}”
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={onGoToBooth}
              className="cta-sheen inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-obsidian px-4 py-2 text-[11.5px] font-medium text-white shadow-sm transition-opacity hover:opacity-92"
            >
              <Camera
                className="h-3.5 w-3.5 text-champagne-soft"
                strokeWidth={1.7}
              />
              <span>
                {gallerySettings.uploadsOpen
                  ? 'Chụp & đăng ảnh đầu tiên'
                  : 'Chụp thử Photobooth ở trên'}
              </span>
              <ArrowUp className="h-3 w-3 text-champagne-soft" />
            </button>
          </div>
        </motion.div>
      ) : (
        /* Live Populated Shared Masonry Photobooth Wall */
        <div className="mt-6">
          <div className="mb-4 flex items-center justify-between px-1">
            <span className="inline-flex items-center gap-1.5 font-geo text-[10px] font-medium tracking-[0.18em] text-muted uppercase tabular-nums">
              <Sparkles className="h-3 w-3 text-champagne" />
              <span>{posts.length} khung ảnh đã đăng</span>
            </span>

            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-ink/12 bg-alabaster px-3 py-1 text-[11px] font-medium text-ink transition-colors hover:border-champagne disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3 w-3 text-champagne ${isRefreshing ? 'animate-spin' : ''}`}
              />
              <span>Làm mới</span>
            </button>
          </div>

          <div className="columns-2 gap-3 space-y-3 text-left">
            {posts.map((post) => {
              const isLiked = Boolean(likedIds[post.id])
              return (
                <article
                  key={post.id}
                  className="break-inside-avoid overflow-hidden rounded-[10px] border border-ink/8 bg-alabaster/70 p-2 shadow-[0_10px_24px_-16px_rgba(26,27,30,0.22)] transition-transform hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedPost(post)}
                    className="block w-full cursor-pointer overflow-hidden rounded-[6px] bg-stage/60"
                  >
                    <img
                      src={post.imageUrl}
                      alt={`Ảnh Photobooth của ${post.guestName}`}
                      loading="lazy"
                      className="block h-auto w-full object-cover"
                    />
                  </button>

                  <div className="mt-2 px-0.5">
                    <div className="flex items-start justify-between gap-1.5">
                      <div className="min-w-0">
                        <p className="truncate font-serif text-[14.5px] leading-tight italic text-ink">
                          {post.guestName}
                        </p>
                        <p className="mt-0.5 font-geo text-[9px] tracking-[0.1em] text-muted/80 uppercase">
                          {formatShortDate(post.createdAt)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleHeartPost(post)}
                        aria-label={`Thả tim ảnh của ${post.guestName}`}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium tabular-nums transition-colors ${
                          isLiked
                            ? 'border-accent-wine/30 bg-accent-wine/10 text-accent-wine'
                            : 'border-ink/10 bg-canvas text-muted hover:border-accent-wine/40 hover:text-accent-wine'
                        }`}
                      >
                        <Heart
                          className={`h-2.5 w-2.5 ${isLiked ? 'fill-accent-wine text-accent-wine' : ''}`}
                        />
                        <span>{post.likesCount}</span>
                      </button>
                    </div>

                    {post.caption && (
                      <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug font-light text-muted">
                        “{post.caption}”
                      </p>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      {/* Full-Screen Gallery Lightbox Viewer */}
      <AnimatePresence>
        {selectedPost && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Xem khung ảnh của ${selectedPost.guestName}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setSelectedPost(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.26, ease: EASE_CINEMA }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90dvh] w-full max-w-[390px] flex-col overflow-hidden rounded-[14px] bg-obsidian text-white shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                aria-label="Đóng xem ảnh"
                className="absolute top-3 right-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white/90 backdrop-blur-md hover:bg-black"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto bg-black/40 p-4">
                <img
                  src={selectedPost.imageUrl}
                  alt={`Khung ảnh Photobooth của ${selectedPost.guestName}`}
                  className="max-h-[66dvh] w-auto max-w-full rounded-[6px] object-contain shadow-xl"
                />
              </div>

              <div className="border-t border-white/10 bg-obsidian px-5 py-4 text-left">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-serif text-[21px] leading-tight italic text-white">
                      {selectedPost.guestName}
                    </p>
                    <p className="mt-0.5 font-geo text-[10px] tracking-[0.16em] text-champagne-soft/85 uppercase">
                      {getFrameLabel(selectedPost.frameKey)} ·{' '}
                      {formatShortDate(selectedPost.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleHeartPost(selectedPost)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11.5px] font-medium text-white tabular-nums hover:bg-white/18"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          likedIds[selectedPost.id]
                            ? 'fill-champagne-soft text-champagne-soft'
                            : 'text-champagne-soft'
                        }`}
                      />
                      <span>{selectedPost.likesCount}</span>
                    </button>

                    <a
                      href={selectedPost.imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={`photobooth-${selectedPost.guestName}.jpg`}
                      aria-label="Mở hoặc tải ảnh gốc"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-champagne-soft hover:bg-white/18"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                {selectedPost.caption && (
                  <p className="mt-2 text-[12.5px] font-light text-white/80">
                    “{selectedPost.caption}”
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
