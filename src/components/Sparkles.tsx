import { motion } from 'framer-motion'

interface SparkleSpec {
  id: number
  top: string
  left: string
  size: number
  delay: number
  duration: number
  variant: 'star' | 'dot'
  tone: string
}

const SPARKLES: SparkleSpec[] = [
  { id: 1, top: '14%', left: '18%', size: 11, delay: 0.2, duration: 3.4, variant: 'star', tone: '#C8A96E' },
  { id: 2, top: '10%', left: '72%', size: 13, delay: 1.1, duration: 3.9, variant: 'star', tone: '#D8BC82' },
  { id: 3, top: '26%', left: '86%', size: 8, delay: 0.6, duration: 2.8, variant: 'dot', tone: '#C8A96E' },
  { id: 4, top: '34%', left: '8%', size: 9, delay: 1.7, duration: 3.6, variant: 'star', tone: '#DFC690' },
  { id: 5, top: '52%', left: '90%', size: 11, delay: 2.3, duration: 4.1, variant: 'star', tone: '#C8A96E' },
  { id: 6, top: '66%', left: '12%', size: 6, delay: 0.9, duration: 3.1, variant: 'dot', tone: '#C8A96E' },
  { id: 7, top: '76%', left: '82%', size: 10, delay: 1.4, duration: 3.5, variant: 'star', tone: '#D5B67A' },
  { id: 8, top: '20%', left: '46%', size: 5, delay: 2.0, duration: 2.9, variant: 'dot', tone: '#E0C892' },
  { id: 9, top: '44%', left: '16%', size: 5, delay: 2.6, duration: 3.3, variant: 'dot', tone: '#C8A96E' },
  { id: 10, top: '82%', left: '30%', size: 9, delay: 0.4, duration: 3.8, variant: 'star', tone: '#C8A96E' },
  { id: 11, top: '16%', left: '84%', size: 5, delay: 1.9, duration: 3.0, variant: 'dot', tone: '#DFC690' },
  { id: 12, top: '62%', left: '88%', size: 5, delay: 0.8, duration: 2.7, variant: 'dot', tone: '#C8A96E' },
]

export function Sparkles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {SPARKLES.map((item) => (
        <motion.span
          key={item.id}
          className="absolute block"
          style={{
            top: item.top,
            left: item.left,
            width: item.size,
            height: item.size,
          }}
          initial={{ opacity: 0, scale: 0.45 }}
          animate={{
            opacity: [0, 0.9, 0.25, 0.85, 0],
            scale: [0.45, 1.12, 0.72, 1.04, 0.45],
            y: [0, -5, -2, -7, 0],
          }}
          transition={{
            duration: item.duration,
            delay: item.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {item.variant === 'star' ? (
            <span
              className="block h-full w-full"
              style={{
                backgroundColor: item.tone,
                clipPath:
                  'polygon(50% 0%, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0% 50%, 40% 40%)',
                filter: 'drop-shadow(0 0 4px rgba(200, 169, 110, 0.55))',
              }}
            />
          ) : (
            <span
              className="block h-full w-full rounded-full"
              style={{
                backgroundColor: item.tone,
                boxShadow: '0 0 6px 1px rgba(200, 169, 110, 0.5)',
              }}
            />
          )}
        </motion.span>
      ))}
    </div>
  )
}
