import { motion } from 'framer-motion'
import {
  THANK_YOU_ASSETS,
  type WatercolorFlower,
} from '../data/thankYouFlowers'

const EASE_DISSOLVE = [0.22, 1, 0.36, 1] as const

interface BloomNode {
  id: string
  /** Horizontal center position in percentage (0–100) */
  xPct: number
  /** Vertical center position in percentage (0–100) */
  yPct: number
  /** Rendered diameter in px */
  size: number
  /** Natural resting angle in degrees */
  rotate: number
  /** Which of the guest's 4 chosen flowers (0..3) */
  flowerIdx: number
  /** Entrance stagger delay in seconds (radial from center outward) */
  inDelay: number
  /** Parting delay in seconds (center parts first, outer rim follows) */
  outDelay: number
  zIndex: number
}

interface LeafNode {
  id: string
  xPct: number
  yPct: number
  width: number
  rotate: number
  src: string
  inDelay: number
  outDelay: number
  zIndex: number
}

/**
 * 38 carefully balanced radial bloom positions covering 100% of a mobile 430px artboard
 * edge-to-edge without clustering identical flower types next to each other.
 */
const BLOOM_NODES: BloomNode[] = [
  // Wave 0 — Center Hero Core (pops straight out of the envelope)
  { id: 'b01', xPct: 50, yPct: 50, size: 152, rotate: -6, flowerIdx: 0, inDelay: 0.0, outDelay: 0.0, zIndex: 30 },
  { id: 'b02', xPct: 34, yPct: 45, size: 136, rotate: -18, flowerIdx: 1, inDelay: 0.05, outDelay: 0.02, zIndex: 28 },
  { id: 'b03', xPct: 66, yPct: 46, size: 138, rotate: 16, flowerIdx: 2, inDelay: 0.08, outDelay: 0.02, zIndex: 29 },
  { id: 'b04', xPct: 40, yPct: 59, size: 136, rotate: 12, flowerIdx: 3, inDelay: 0.11, outDelay: 0.03, zIndex: 27 },
  { id: 'b05', xPct: 62, yPct: 59, size: 134, rotate: -14, flowerIdx: 0, inDelay: 0.14, outDelay: 0.03, zIndex: 26 },
  { id: 'b06', xPct: 50, yPct: 37, size: 134, rotate: 8, flowerIdx: 3, inDelay: 0.16, outDelay: 0.04, zIndex: 25 },

  // Wave 1 — Inner Garden Ring
  { id: 'b07', xPct: 22, yPct: 52, size: 138, rotate: -22, flowerIdx: 2, inDelay: 0.19, outDelay: 0.07, zIndex: 22 },
  { id: 'b08', xPct: 78, yPct: 52, size: 140, rotate: 20, flowerIdx: 1, inDelay: 0.21, outDelay: 0.07, zIndex: 22 },
  { id: 'b09', xPct: 31, yPct: 33, size: 136, rotate: -10, flowerIdx: 0, inDelay: 0.23, outDelay: 0.08, zIndex: 21 },
  { id: 'b10', xPct: 69, yPct: 33, size: 138, rotate: 14, flowerIdx: 1, inDelay: 0.25, outDelay: 0.08, zIndex: 21 },
  { id: 'b11', xPct: 50, yPct: 68, size: 142, rotate: -8, flowerIdx: 2, inDelay: 0.27, outDelay: 0.08, zIndex: 23 },
  { id: 'b12', xPct: 26, yPct: 66, size: 136, rotate: 18, flowerIdx: 1, inDelay: 0.29, outDelay: 0.09, zIndex: 20 },
  { id: 'b13', xPct: 75, yPct: 66, size: 138, rotate: -16, flowerIdx: 3, inDelay: 0.31, outDelay: 0.09, zIndex: 20 },
  { id: 'b14', xPct: 50, yPct: 25, size: 138, rotate: -12, flowerIdx: 2, inDelay: 0.33, outDelay: 0.1, zIndex: 19 },
  { id: 'b15', xPct: 14, yPct: 40, size: 136, rotate: -26, flowerIdx: 3, inDelay: 0.35, outDelay: 0.11, zIndex: 18 },
  { id: 'b16', xPct: 86, yPct: 40, size: 136, rotate: 24, flowerIdx: 0, inDelay: 0.37, outDelay: 0.11, zIndex: 18 },

  // Wave 2 — Outer Lush Canopy
  { id: 'b17', xPct: 10, yPct: 58, size: 144, rotate: 14, flowerIdx: 0, inDelay: 0.39, outDelay: 0.14, zIndex: 16 },
  { id: 'b18', xPct: 90, yPct: 58, size: 144, rotate: -18, flowerIdx: 2, inDelay: 0.41, outDelay: 0.14, zIndex: 16 },
  { id: 'b19', xPct: 20, yPct: 23, size: 144, rotate: -14, flowerIdx: 1, inDelay: 0.43, outDelay: 0.15, zIndex: 15 },
  { id: 'b20', xPct: 80, yPct: 23, size: 144, rotate: 18, flowerIdx: 3, inDelay: 0.45, outDelay: 0.15, zIndex: 15 },
  { id: 'b21', xPct: 34, yPct: 76, size: 146, rotate: -10, flowerIdx: 0, inDelay: 0.47, outDelay: 0.16, zIndex: 17 },
  { id: 'b22', xPct: 67, yPct: 76, size: 146, rotate: 12, flowerIdx: 1, inDelay: 0.49, outDelay: 0.16, zIndex: 17 },
  { id: 'b23', xPct: 12, yPct: 74, size: 148, rotate: 20, flowerIdx: 3, inDelay: 0.51, outDelay: 0.17, zIndex: 14 },
  { id: 'b24', xPct: 88, yPct: 74, size: 148, rotate: -22, flowerIdx: 0, inDelay: 0.53, outDelay: 0.17, zIndex: 14 },
  { id: 'b25', xPct: 36, yPct: 16, size: 142, rotate: 10, flowerIdx: 3, inDelay: 0.55, outDelay: 0.18, zIndex: 14 },
  { id: 'b26', xPct: 65, yPct: 16, size: 142, rotate: -14, flowerIdx: 0, inDelay: 0.57, outDelay: 0.18, zIndex: 14 },
  { id: 'b27', xPct: 50, yPct: 84, size: 152, rotate: 6, flowerIdx: 3, inDelay: 0.58, outDelay: 0.19, zIndex: 15 },
  { id: 'b28', xPct: 50, yPct: 10, size: 148, rotate: -6, flowerIdx: 1, inDelay: 0.6, outDelay: 0.19, zIndex: 13 },

  // Wave 3 — Full-Bleed Top, Bottom & Corner Coverage
  { id: 'b29', xPct: 8, yPct: 24, size: 152, rotate: -24, flowerIdx: 2, inDelay: 0.61, outDelay: 0.21, zIndex: 12 },
  { id: 'b30', xPct: 92, yPct: 24, size: 152, rotate: 22, flowerIdx: 1, inDelay: 0.62, outDelay: 0.21, zIndex: 12 },
  { id: 'b31', xPct: 12, yPct: 8, size: 160, rotate: 14, flowerIdx: 0, inDelay: 0.64, outDelay: 0.23, zIndex: 11 },
  { id: 'b32', xPct: 88, yPct: 8, size: 160, rotate: -16, flowerIdx: 2, inDelay: 0.65, outDelay: 0.23, zIndex: 11 },
  { id: 'b33', xPct: 26, yPct: 90, size: 158, rotate: -12, flowerIdx: 1, inDelay: 0.67, outDelay: 0.24, zIndex: 12 },
  { id: 'b34', xPct: 74, yPct: 90, size: 158, rotate: 15, flowerIdx: 2, inDelay: 0.68, outDelay: 0.24, zIndex: 12 },
  { id: 'b35', xPct: 6, yPct: 92, size: 164, rotate: 20, flowerIdx: 2, inDelay: 0.7, outDelay: 0.25, zIndex: 11 },
  { id: 'b36', xPct: 94, yPct: 92, size: 164, rotate: -20, flowerIdx: 3, inDelay: 0.71, outDelay: 0.25, zIndex: 11 },
  { id: 'b37', xPct: 4, yPct: 48, size: 144, rotate: -15, flowerIdx: 1, inDelay: 0.52, outDelay: 0.18, zIndex: 13 },
  { id: 'b38', xPct: 96, yPct: 48, size: 144, rotate: 18, flowerIdx: 3, inDelay: 0.54, outDelay: 0.18, zIndex: 13 },
]

/** Tucked watercolor greenery sprigs weaving naturally behind and between the blossoms */
const LEAF_NODES: LeafNode[] = [
  { id: 'l01', xPct: 28, yPct: 40, width: 96, rotate: -34, src: THANK_YOU_ASSETS.leafEucalyptus, inDelay: 0.14, outDelay: 0.06, zIndex: 10 },
  { id: 'l02', xPct: 74, yPct: 38, width: 96, rotate: 38, src: THANK_YOU_ASSETS.leafOlive, inDelay: 0.18, outDelay: 0.06, zIndex: 10 },
  { id: 'l03', xPct: 24, yPct: 62, width: 102, rotate: -128, src: THANK_YOU_ASSETS.leafOlive, inDelay: 0.28, outDelay: 0.09, zIndex: 10 },
  { id: 'l04', xPct: 78, yPct: 64, width: 102, rotate: 132, src: THANK_YOU_ASSETS.leafEucalyptus, inDelay: 0.32, outDelay: 0.09, zIndex: 10 },
  { id: 'l05', xPct: 46, yPct: 20, width: 94, rotate: -16, src: THANK_YOU_ASSETS.leafEucalyptus, inDelay: 0.4, outDelay: 0.15, zIndex: 9 },
  { id: 'l06', xPct: 56, yPct: 80, width: 94, rotate: 166, src: THANK_YOU_ASSETS.leafOlive, inDelay: 0.46, outDelay: 0.16, zIndex: 9 },
  { id: 'l07', xPct: 14, yPct: 16, width: 104, rotate: -48, src: THANK_YOU_ASSETS.leafOlive, inDelay: 0.54, outDelay: 0.2, zIndex: 8 },
  { id: 'l08', xPct: 86, yPct: 16, width: 104, rotate: 48, src: THANK_YOU_ASSETS.leafEucalyptus, inDelay: 0.56, outDelay: 0.2, zIndex: 8 },
  { id: 'l09', xPct: 18, yPct: 86, width: 104, rotate: -145, src: THANK_YOU_ASSETS.leafEucalyptus, inDelay: 0.58, outDelay: 0.21, zIndex: 8 },
  { id: 'l10', xPct: 84, yPct: 86, width: 104, rotate: 145, src: THANK_YOU_ASSETS.leafOlive, inDelay: 0.6, outDelay: 0.21, zIndex: 8 },
]

interface FlowerBloomCurtainProps {
  flowers: WatercolorFlower[]
  phase: 'blooming' | 'parting'
}

/**
 * Full-screen watercolor flower-bloom transition curtain built exclusively from the guest's
 * chosen flowers. Blossoms radiate out from the envelope until carpeting the entire frame,
 * then drift outward and dissolve like morning mist to reveal the opened thank-you letter.
 */
export function FlowerBloomCurtain({
  flowers,
  phase,
}: FlowerBloomCurtainProps) {
  if (flowers.length === 0) return null
  const isParting = phase === 'parting'

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 z-50 overflow-hidden select-none ${
        isParting ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Soft Warm Watercolor Paper Wash Behind the Blooms so Stage Swap Never Shows Seams */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isParting ? 0 : 0.92 }}
        transition={{
          duration: isParting ? 0.68 : 0.58,
          delay: isParting ? 0.08 : 0.22,
          ease: EASE_DISSOLVE,
        }}
        className="absolute inset-0 bg-[#FAF8F4]"
      />

      {/* Watercolor Greenery Sprigs Weaving Through the Bloom */}
      {LEAF_NODES.map((leaf) => {
        const dx = (leaf.xPct - 50) / 50
        const dy = (leaf.yPct - 50) / 50
        return (
          <motion.img
            key={leaf.id}
            src={leaf.src}
            alt=""
            draggable={false}
            style={{
              left: `${leaf.xPct}%`,
              top: `${leaf.yPct}%`,
              width: leaf.width,
              marginLeft: -leaf.width / 2,
              marginTop: -Math.round(leaf.width * 0.95),
              zIndex: leaf.zIndex,
            }}
            initial={{
              x: 0,
              y: 0,
              scale: 0,
              opacity: 0,
              rotate: leaf.rotate - 16,
            }}
            animate={
              isParting
                ? {
                    x: Math.round(dx * 44),
                    y: Math.round(dy * 50),
                    scale: 1.14,
                    opacity: 0,
                    rotate: leaf.rotate + 10,
                  }
                : {
                    x: 0,
                    y: 0,
                    scale: 1,
                    opacity: 0.92,
                    rotate: leaf.rotate,
                  }
            }
            transition={
              isParting
                ? {
                    duration: 0.72,
                    delay: leaf.outDelay,
                    ease: EASE_DISSOLVE,
                  }
                : {
                    opacity: { duration: 0.28, delay: leaf.inDelay },
                    scale: {
                      type: 'spring',
                      stiffness: 195,
                      damping: 18,
                      delay: leaf.inDelay,
                    },
                    rotate: {
                      type: 'spring',
                      stiffness: 170,
                      damping: 18,
                      delay: leaf.inDelay,
                    },
                  }
            }
            className="absolute h-auto object-contain will-change-transform"
          />
        )
      })}

      {/* 38 Overlapping Watercolor Blossoms Radiating Out Exclusively from Guest's Chosen Flowers */}
      {BLOOM_NODES.map((node) => {
        const flower = flowers[node.flowerIdx % flowers.length]
        const dx = (node.xPct - 50) / 50
        const dy = (node.yPct - 50) / 50
        return (
          <motion.img
            key={node.id}
            src={flower.src}
            alt=""
            draggable={false}
            style={{
              left: `${node.xPct}%`,
              top: `${node.yPct}%`,
              width: node.size,
              height: node.size,
              marginLeft: -node.size / 2,
              marginTop: -node.size / 2,
              zIndex: node.zIndex,
            }}
            initial={{
              x: 0,
              y: 0,
              scale: 0,
              opacity: 0,
              rotate: node.rotate - 28,
            }}
            animate={
              isParting
                ? {
                    x: Math.round(dx * 54),
                    y: Math.round(dy * 60),
                    scale: 1.18,
                    opacity: 0,
                    rotate: node.rotate + (node.flowerIdx % 2 === 0 ? 14 : -14),
                  }
                : {
                    x: 0,
                    y: 0,
                    scale: 1,
                    opacity: 1,
                    rotate: node.rotate,
                  }
            }
            transition={
              isParting
                ? {
                    duration: 0.78,
                    delay: node.outDelay,
                    ease: EASE_DISSOLVE,
                  }
                : {
                    opacity: { duration: 0.22, delay: node.inDelay },
                    scale: {
                      type: 'spring',
                      stiffness: 220,
                      damping: 16,
                      delay: node.inDelay,
                    },
                    rotate: {
                      type: 'spring',
                      stiffness: 185,
                      damping: 17,
                      delay: node.inDelay,
                    },
                  }
            }
            className="absolute object-contain will-change-transform"
          />
        )
      })}
    </div>
  )
}
