import { motion } from 'framer-motion'

interface BokehSpec {
  id: number
  top: string
  left: string
  size: number
  driftX: number
  driftY: number
  duration: number
  delay: number
  maxOpacity: number
}

// Sparse sunlit champagne bokeh motes positioned along margins so central text stays crisp
const BOKEH_ORBS: BokehSpec[] = [
  { id: 1, top: '12%', left: '6%', size: 22, driftX: 12, driftY: -26, duration: 16, delay: 0, maxOpacity: 0.24 },
  { id: 2, top: '24%', left: '88%', size: 16, driftX: -14, driftY: -22, duration: 18, delay: 2, maxOpacity: 0.22 },
  { id: 3, top: '42%', left: '4%', size: 14, driftX: 10, driftY: -20, duration: 15, delay: 4.5, maxOpacity: 0.2 },
  { id: 4, top: '58%', left: '91%', size: 26, driftX: -12, driftY: -28, duration: 21, delay: 1.2, maxOpacity: 0.18 },
  { id: 5, top: '73%', left: '8%', size: 18, driftX: 15, driftY: -24, duration: 17, delay: 3.6, maxOpacity: 0.22 },
  { id: 6, top: '86%', left: '86%', size: 20, driftX: -10, driftY: -20, duration: 19, delay: 5.5, maxOpacity: 0.2 },
  { id: 7, top: '34%', left: '93%', size: 11, driftX: -8, driftY: -18, duration: 14, delay: 6.2, maxOpacity: 0.25 },
]

export function AmbientBokeh() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 overflow-hidden"
    >
      {BOKEH_ORBS.map((orb) => (
        <motion.span
          key={orb.id}
          className="absolute rounded-full blur-[2px]"
          style={{
            top: orb.top,
            left: orb.left,
            width: orb.size,
            height: orb.size,
            background:
              'radial-gradient(circle, rgba(232,217,191,0.95) 0%, rgba(184,151,104,0.45) 55%, rgba(184,151,104,0) 100%)',
          }}
          initial={{ opacity: 0, x: 0, y: 0, scale: 0.85 }}
          animate={{
            opacity: [0, orb.maxOpacity, orb.maxOpacity * 0.5, orb.maxOpacity, 0],
            x: [0, orb.driftX, orb.driftX * 0.4, 0],
            y: [0, orb.driftY, orb.driftY * 1.4, 0],
            scale: [0.85, 1.12, 0.95, 1.05, 0.85],
          }}
          transition={{
            duration: orb.duration,
            delay: orb.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}
