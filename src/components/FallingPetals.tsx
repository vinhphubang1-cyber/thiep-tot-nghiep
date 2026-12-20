import { motion } from 'framer-motion'

interface PetalSpec {
  id: number
  left: string
  width: number
  height: number
  delay: number
  duration: number
  sway: number
  rotateStart: number
  rotateEnd: number
  opacity: number
  gradient: string
  blur?: boolean
}

const PETALS: PetalSpec[] = [
  {
    id: 1,
    left: '10%',
    width: 13,
    height: 18,
    delay: 0,
    duration: 13.5,
    sway: 24,
    rotateStart: -20,
    rotateEnd: 160,
    opacity: 0.55,
    gradient: 'linear-gradient(145deg, #F6E0DE 0%, #EABCC0 100%)',
  },
  {
    id: 2,
    left: '26%',
    width: 10,
    height: 15,
    delay: 3.2,
    duration: 15.5,
    sway: -20,
    rotateStart: 15,
    rotateEnd: -145,
    opacity: 0.45,
    gradient: 'linear-gradient(145deg, #B5C4B0 0%, #8FA38B 100%)',
    blur: true,
  },
  {
    id: 3,
    left: '44%',
    width: 12,
    height: 16,
    delay: 6.4,
    duration: 14,
    sway: 28,
    rotateStart: -35,
    rotateEnd: 130,
    opacity: 0.5,
    gradient: 'linear-gradient(145deg, #F2D7D5 0%, #E7C2BE 100%)',
  },
  {
    id: 4,
    left: '64%',
    width: 14,
    height: 19,
    delay: 1.5,
    duration: 16.5,
    sway: -26,
    rotateStart: 10,
    rotateEnd: 195,
    opacity: 0.52,
    gradient: 'linear-gradient(145deg, #F7E4E1 0%, #EECECB 100%)',
  },
  {
    id: 5,
    left: '78%',
    width: 11,
    height: 16,
    delay: 4.8,
    duration: 13,
    sway: 18,
    rotateStart: -15,
    rotateEnd: -175,
    opacity: 0.42,
    gradient: 'linear-gradient(145deg, #ADC0A9 0%, #8FA38B 100%)',
  },
  {
    id: 6,
    left: '89%',
    width: 12,
    height: 16,
    delay: 8.2,
    duration: 15,
    sway: -22,
    rotateStart: 25,
    rotateEnd: 185,
    opacity: 0.48,
    gradient: 'linear-gradient(145deg, #F2D7D5 0%, #E9C1BE 100%)',
    blur: true,
  },
  {
    id: 7,
    left: '18%',
    width: 9,
    height: 13,
    delay: 9.6,
    duration: 12.5,
    sway: 20,
    rotateStart: 0,
    rotateEnd: 140,
    opacity: 0.38,
    gradient: 'linear-gradient(145deg, #F2D7D5 0%, #DFB5B2 100%)',
  },
  {
    id: 8,
    left: '54%',
    width: 10,
    height: 14,
    delay: 11.2,
    duration: 16,
    sway: -18,
    rotateStart: -30,
    rotateEnd: 150,
    opacity: 0.4,
    gradient: 'linear-gradient(145deg, #B8C7B4 0%, #8FA38B 100%)',
  },
  {
    id: 9,
    left: '35%',
    width: 13,
    height: 17,
    delay: 2.2,
    duration: 17.5,
    sway: 22,
    rotateStart: 40,
    rotateEnd: -135,
    opacity: 0.44,
    gradient: 'linear-gradient(145deg, #F8E8E6 0%, #F2D7D5 100%)',
    blur: true,
  },
  {
    id: 10,
    left: '72%',
    width: 9,
    height: 13,
    delay: 7.4,
    duration: 14.5,
    sway: -24,
    rotateStart: -10,
    rotateEnd: 170,
    opacity: 0.46,
    gradient: 'linear-gradient(145deg, #F2D7D5 0%, #E6BAB8 100%)',
  },
]

export function FallingPetals() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {PETALS.map((petal) => (
        <motion.span
          key={petal.id}
          className="absolute -top-8 block mix-blend-multiply"
          style={{
            left: petal.left,
            width: petal.width,
            height: petal.height,
            background: petal.gradient,
            borderRadius: '68% 32% 62% 38% / 58% 42% 58% 42%',
            filter: petal.blur ? 'blur(0.8px)' : undefined,
          }}
          initial={{
            y: -36,
            x: 0,
            opacity: 0,
            rotate: petal.rotateStart,
          }}
          animate={{
            y: ['-5%', '108vh'],
            x: [0, petal.sway, -petal.sway * 0.65, petal.sway * 0.5, 0],
            opacity: [0, petal.opacity, petal.opacity, petal.opacity * 0.7, 0],
            rotate: [petal.rotateStart, (petal.rotateStart + petal.rotateEnd) / 2, petal.rotateEnd],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'linear',
            x: {
              duration: petal.duration,
              delay: petal.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            },
          }}
        />
      ))}
    </div>
  )
}
