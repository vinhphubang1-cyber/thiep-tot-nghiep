import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useInvitationConfig } from '../context/InvitationConfigContext'
import { getDisplayImageSrc } from '../utils/responsiveImage'

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const

export function ClosingPortrait() {
  const { config } = useInvitationConfig()
  const footerRef = useRef<HTMLElement | null>(null)
  const { scrollYProgress: footerProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  })

  // Gentle cinema drift kept subtle so the upper HUB sign & head never sink into the bottom text
  const portraitY = useTransform(footerProgress, [0, 1], [-12, 6])
  const portraitScale = useTransform(footerProgress, [0, 1], [1.05, 1.0])

  return (
    <div className="bg-canvas">
      {/* Mature Full-Bleed 2:3 Cinema Closing Portrait — continuous to bottom edge with zero text-over-signage collision */}
      <footer
        ref={footerRef}
        aria-label="Lời cảm ơn kết thiệp"
        className="relative w-full overflow-hidden bg-canvas"
      >
        <div className="relative aspect-[2/3] min-h-[610px] w-full overflow-hidden">
          <motion.div
            style={{ y: portraitY, scale: portraitScale }}
            className="h-full w-full will-change-transform"
          >
            <img
              src={getDisplayImageSrc(config.closingImage)}
              alt="Khoảnh khắc hướng về mái trường HUB khép lại bốn năm đại học"
              loading="lazy"
              decoding="async"
              className="editorial-photo animate-ken-burns h-full w-full object-cover object-top"
            />
          </motion.div>

          {/* Subtle airy top dissolve from pure white #FFFFFF canvas into sunlit sky above HUB crest */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-canvas via-canvas/55 to-transparent"
          />

          {/* Silky multi-stop cinema vignette strictly over the lower blazer half (zero hard seam or black slab) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%]"
            style={{
              background:
                'linear-gradient(to top, rgba(14,15,18,0.94) 0%, rgba(14,15,18,0.72) 42%, rgba(14,15,18,0.26) 74%, rgba(14,15,18,0) 100%)',
            }}
          />

          {/* Mature Closing Typography anchored cleanly in the lower dark blazer zone below HUB & head */}
          <div
            style={{
              paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 84px)',
            }}
            className="absolute inset-x-0 bottom-0 px-7 text-center text-white"
          >
            <motion.p
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.9, ease: EASE_CINEMA }}
              className="font-script text-[56px] leading-[0.84] text-champagne-soft drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)]"
            >
              {config.closingScriptWord}
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, delay: 0.12, ease: EASE_CINEMA }}
              className="mx-auto mt-2.5 max-w-[300px] text-[12.5px] leading-[1.7] font-light text-balance text-white/88 drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]"
            >
              {config.closingMessage}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, delay: 0.24, ease: EASE_CINEMA }}
            >
              <p className="mt-3.5 font-serif text-[21px] font-light tracking-[0.03em] text-white">
                {config.graduateName}
              </p>
              <p className="mt-1 font-geo text-[9.5px] tracking-[0.26em] text-white/60 uppercase tabular-nums">
                {config.dateDots}
              </p>
            </motion.div>
          </div>
        </div>
      </footer>
    </div>
  )
}
