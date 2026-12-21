import { motion } from 'framer-motion'

/**
 * Atmospheric dappled window sunlight & swaying leaf shadows
 * rendered via a real soft photographic shadow texture blended onto cotton paper.
 */
export function DappledSunlight() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden mix-blend-multiply"
    >
      <motion.img
        src="/assets/sunlight-leaves-shadow.png"
        alt=""
        draggable={false}
        className="h-full w-full scale-[1.08] object-cover opacity-[0.14] select-none"
        animate={{
          x: [-8, 10, -4, 8, -8],
          y: [-5, 7, -3, 5, -5],
          rotate: [-0.8, 0.9, -0.4, 0.6, -0.8],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </div>
  )
}
