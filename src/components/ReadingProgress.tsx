import { motion, useScroll, useSpring } from 'framer-motion'

/**
 * Ultra-thin champagne reading progress line pinned across the top of the 430px artboard.
 */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-1/2 z-40 h-[2px] w-full max-w-[430px] -translate-x-1/2 bg-ink/[0.05]"
    >
      <motion.span
        style={{ scaleX }}
        className="block h-full w-full origin-left bg-gradient-to-r from-champagne-soft via-champagne to-accent-wine/75"
      />
    </div>
  )
}
