import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
  type PanInfo,
} from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import { getDisplayImageSrc } from '../utils/responsiveImage'
import { playCameraShutter } from '../utils/soundEffects'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

/**
 * Solo Graduation Portrait Lookbook Gallery:
 * 1 wide uncropped 3:2 feature + 2-column staggered masonry showing ALL 2:3 portraits clearly,
 * with swipeable full-resolution Lightbox on tap.
 */
export function EditorialLookbookGallery() {
  const { config } = useInvitationConfig()
  const gallery = config.lookbookGallery
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null)
  const [direction, setDirection] = useState(1)
  const sectionRef = useRef<HTMLElement | null>(null)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const watermarkX = useTransform(scrollYProgress, [0, 1], [-24, 24])

  const total = gallery.length
  const featurePhoto = gallery[0]
  const portraitPhotos = gallery.slice(1).map((photo, offset) => ({
    photo,
    index: offset + 1,
  }))
  const leftColumnPhotos = portraitPhotos.filter((_, idx) => idx % 2 === 0)
  const rightColumnPhotos = portraitPhotos.filter((_, idx) => idx % 2 === 1)

  const openPhoto = (idx: number) => {
    setDirection(1)
    setSelectedIdx(idx)
    playCameraShutter()
  }

  const goPrev = () => {
    setDirection(-1)
    setSelectedIdx((prev) => (prev === null ? null : (prev - 1 + total) % total))
    playCameraShutter()
  }

  const goNext = () => {
    setDirection(1)
    setSelectedIdx((prev) => (prev === null ? null : (prev + 1) % total))
    playCameraShutter()
  }

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (info.offset.x < -50 || info.velocity.x < -300) goNext()
    else if (info.offset.x > 50 || info.velocity.x > 300) goPrev()
  }

  useEffect(() => {
    if (selectedIdx === null) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIdx(null)
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedIdx])

  const activeItem = selectedIdx !== null ? gallery[selectedIdx] : null

  return (
    <section
      ref={sectionRef}
      aria-label="Bộ ảnh kỷ yếu tốt nghiệp"
      className="relative overflow-hidden bg-canvas px-6 pt-6 pb-16 text-center"
    >
      <motion.span
        aria-hidden="true"
        style={{ x: watermarkX }}
        className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 font-serif text-[50px] leading-none font-light tracking-[0.14em] whitespace-nowrap text-ink/[0.045] uppercase select-none will-change-transform"
      >
        PORTRAITS
      </motion.span>

      <motion.header
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.85, ease: EASE_CINEMA }}
        className="relative"
      >
        <p className="font-geo text-[9.5px] font-medium tracking-[0.28em] text-champagne uppercase">
          GRADUATION PORTRAITS
        </p>
        <h2 className="mt-1.5 font-serif text-[27px] leading-snug font-light text-ink">
          Chân dung ngày tốt nghiệp
        </h2>
      </motion.header>

      {/* Full Uncropped Editorial Portrait Layout (1 Wide 3:2 + All 2:3 Portraits) */}
      <div className="mt-7 space-y-5 text-left">
        {/* Wide 3:2 Full-Frame Feature (zero dark overlay or edge cropping) */}
        {featurePhoto && (
          <motion.figure
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, ease: EASE_CINEMA }}
            className="group space-y-2"
          >
            <button
              type="button"
              onClick={() => openPhoto(0)}
              aria-label={`Phóng to ảnh: ${featurePhoto.caption || featurePhoto.alt}`}
              className="relative block aspect-[3/2] w-full cursor-pointer overflow-hidden rounded-[8px] bg-alabaster shadow-[0_14px_32px_-18px_rgba(26,27,30,0.22)] focus:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
            >
              <img
                src={getDisplayImageSrc(featurePhoto.src)}
                alt={featurePhoto.alt}
                loading="lazy"
                decoding="async"
                className="editorial-photo h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.025]"
              />
            </button>
            {featurePhoto.caption.trim() && (
              <figcaption className="text-[11.5px] leading-relaxed font-light text-muted">
                {featurePhoto.caption}
              </figcaption>
            )}
          </motion.figure>
        )}

        {/* True 2-Column Staggered Editorial Masonry showing every 2:3 portrait clearly */}
        {portraitPhotos.length > 0 && (
          <div className="grid grid-cols-2 items-start gap-3.5">
            <div className="space-y-4">
              {leftColumnPhotos.map(({ photo, index }) => (
                <motion.figure
                  key={photo.id}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.85, ease: EASE_CINEMA }}
                  className="group space-y-2"
                >
                  <button
                    type="button"
                    onClick={() => openPhoto(index)}
                    aria-label={`Phóng to ảnh: ${photo.caption || photo.alt}`}
                    className="relative block aspect-[2/3] w-full cursor-pointer overflow-hidden rounded-[8px] bg-alabaster shadow-[0_12px_28px_-16px_rgba(26,27,30,0.2)] focus:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
                  >
                    <img
                      src={getDisplayImageSrc(photo.src)}
                      alt={photo.alt}
                      loading="lazy"
                      decoding="async"
                      className="editorial-photo h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </button>
                  {photo.caption.trim() && (
                    <figcaption className="text-[11.5px] leading-relaxed font-light text-muted">
                      {photo.caption}
                    </figcaption>
                  )}
                </motion.figure>
              ))}
            </div>

            <div className="mt-6 space-y-4">
              {rightColumnPhotos.map(({ photo, index }) => (
                <motion.figure
                  key={photo.id}
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.85, delay: 0.08, ease: EASE_CINEMA }}
                  className="group space-y-2"
                >
                  <button
                    type="button"
                    onClick={() => openPhoto(index)}
                    aria-label={`Phóng to ảnh: ${photo.caption || photo.alt}`}
                    className="relative block aspect-[2/3] w-full cursor-pointer overflow-hidden rounded-[8px] bg-alabaster shadow-[0_12px_28px_-16px_rgba(26,27,30,0.2)] focus:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
                  >
                    <img
                      src={getDisplayImageSrc(photo.src)}
                      alt={photo.alt}
                      loading="lazy"
                      decoding="async"
                      className="editorial-photo h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </button>
                  {photo.caption.trim() && (
                    <figcaption className="text-[11.5px] leading-relaxed font-light text-muted">
                      {photo.caption}
                    </figcaption>
                  )}
                </motion.figure>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Swipeable Full-Album Lightbox */}
      <AnimatePresence>
        {activeItem && selectedIdx !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={() => setSelectedIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-5 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.93, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE_CINEMA }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[400px]"
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="font-geo text-[11px] font-medium tracking-[0.22em] text-champagne-soft tabular-nums">
                  {selectedIdx + 1} / {total}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIdx(null)}
                  aria-label="Đóng ảnh album"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
                >
                  <X className="h-4 w-4" strokeWidth={1.7} />
                </button>
              </div>

              <div className="relative overflow-hidden rounded-[8px] bg-black">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.img
                    key={activeItem.id}
                    src={activeItem.src}
                    alt={activeItem.alt}
                    decoding="async"
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.25}
                    onDragEnd={handleDragEnd}
                    initial={{ opacity: 0, x: direction > 0 ? 34 : -34 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction > 0 ? -34 : 34 }}
                    transition={{ duration: 0.28, ease: EASE_CINEMA }}
                    className="max-h-[75dvh] w-full cursor-grab bg-black object-contain shadow-2xl active:cursor-grabbing"
                  />
                </AnimatePresence>

                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Ảnh trước"
                  className="absolute top-1/2 left-2.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-sm hover:bg-black/70"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Ảnh tiếp theo"
                  className="absolute top-1/2 right-2.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-sm hover:bg-black/70"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
                </button>
              </div>

              <p className="mt-4 text-center font-sans text-[13.5px] font-light text-white/90">
                {activeItem.caption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
