import { motion } from 'framer-motion'

interface MoteSpec {
  id: number
  kind: 'orb' | 'glint'
  top: string
  left: string
  size: number
  driftX: number
  driftY: number
  duration: number
  delay: number
  maxOpacity: number
}

// Sunlit champagne dust motes & subtle 4-point light glints framing the outer margins
const ATMOSPHERE_MOTES: MoteSpec[] = [
  { id: 1, kind: 'orb', top: '10%', left: '5%', size: 22, driftX: 16, driftY: -36, duration: 11, delay: 0, maxOpacity: 0.48 },
  { id: 2, kind: 'glint', top: '16%', left: '89%', size: 13, driftX: -12, driftY: -24, duration: 7.5, delay: 0.8, maxOpacity: 0.72 },
  { id: 3, kind: 'orb', top: '28%', left: '90%', size: 18, driftX: -18, driftY: -32, duration: 13, delay: 1.4, maxOpacity: 0.44 },
  { id: 4, kind: 'glint', top: '36%', left: '4%', size: 11, driftX: 14, driftY: -22, duration: 8.2, delay: 2.2, maxOpacity: 0.65 },
  { id: 5, kind: 'orb', top: '48%', left: '6%', size: 26, driftX: 18, driftY: -40, duration: 14, delay: 0.5, maxOpacity: 0.4 },
  { id: 6, kind: 'glint', top: '55%', left: '92%', size: 14, driftX: -10, driftY: -28, duration: 7, delay: 3.1, maxOpacity: 0.7 },
  { id: 7, kind: 'orb', top: '67%', left: '88%', size: 20, driftX: -16, driftY: -34, duration: 12, delay: 2.6, maxOpacity: 0.45 },
  { id: 8, kind: 'glint', top: '76%', left: '7%', size: 12, driftX: 12, driftY: -26, duration: 8.8, delay: 1.9, maxOpacity: 0.68 },
  { id: 9, kind: 'orb', top: '84%', left: '10%', size: 15, driftX: 14, driftY: -30, duration: 10.5, delay: 3.8, maxOpacity: 0.46 },
  { id: 10, kind: 'glint', top: '22%', left: '8%', size: 9, driftX: 10, driftY: -20, duration: 6.5, delay: 4.2, maxOpacity: 0.6 },
]

export function AmbientBokeh() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 overflow-hidden"
    >
      {ATMOSPHERE_MOTES.map((mote) =>
        mote.kind === 'orb' ? (
          <motion.span
            key={mote.id}
            className="absolute rounded-full blur-[1.5px]"
            style={{
              top: mote.top,
              left: mote.left,
              width: mote.size,
              height: mote.size,
              background:
                'radial-gradient(circle, rgba(232,217,191,0.95) 0%, rgba(184,151,104,0.62) 52%, rgba(184,151,104,0) 100%)',
            }}
            initial={{ opacity: 0, x: 0, y: 0, scale: 0.75 }}
            animate={{
              opacity: [0, mote.maxOpacity, mote.maxOpacity * 0.45, mote.maxOpacity, 0],
              x: [0, mote.driftX, mote.driftX * 0.35, mote.driftX * 0.9, 0],
              y: [0, mote.driftY * 0.6, mote.driftY * 1.2, mote.driftY * 0.5, 0],
              scale: [0.75, 1.18, 0.92, 1.1, 0.75],
            }}
            transition={{
              duration: mote.duration,
              delay: mote.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ) : (
          <motion.svg
            key={mote.id}
            viewBox="0 0 24 24"
            fill="none"
            className="absolute"
            style={{
              top: mote.top,
              left: mote.left,
              width: mote.size,
              height: mote.size,
            }}
            initial={{ opacity: 0, scale: 0.4, rotate: 0 }}
            animate={{
              opacity: [0, mote.maxOpacity, mote.maxOpacity * 0.25, mote.maxOpacity, 0],
              scale: [0.45, 1.15, 0.7, 1.05, 0.45],
              rotate: [0, 35, 70, 90],
              x: [0, mote.driftX * 0.5, mote.driftX, 0],
              y: [0, mote.driftY * 0.5, mote.driftY, 0],
            }}
            transition={{
              duration: mote.duration,
              delay: mote.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <path
              d="M12 2L13.7 10.3L22 12L13.7 13.7L12 22L10.3 13.7L2 12L10.3 10.3L12 2Z"
              fill="#B89768"
            />
          </motion.svg>
        ),
      )}
    </div>
  )
}
