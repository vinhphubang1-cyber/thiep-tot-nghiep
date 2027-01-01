import type { CSSProperties } from 'react'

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

interface FoilSpec {
  id: string
  left: string
  width: number
  height: number
  sway: number
  drift: number
  duration: number
  delay: number
  opacity: number
  rotate: number
  tone: 'champagne' | 'pearl' | 'wine'
  shape: 'petal' | 'flake'
}

// Balanced sunlit bokeh & 4-point light glints along outer margins
const ATMOSPHERE_MOTES: MoteSpec[] = [
  { id: 1, kind: 'orb', top: '12%', left: '5%', size: 22, driftX: 16, driftY: -36, duration: 11.5, delay: 0, maxOpacity: 0.44 },
  { id: 2, kind: 'glint', top: '18%', left: '90%', size: 12, driftX: -12, driftY: -24, duration: 7.8, delay: 0.8, maxOpacity: 0.68 },
  { id: 3, kind: 'orb', top: '44%', left: '91%', size: 18, driftX: -16, driftY: -32, duration: 13.5, delay: 1.6, maxOpacity: 0.4 },
  { id: 4, kind: 'glint', top: '54%', left: '4%', size: 11, driftX: 14, driftY: -22, duration: 8.6, delay: 2.3, maxOpacity: 0.62 },
  { id: 5, kind: 'orb', top: '76%', left: '6%', size: 20, driftX: 14, driftY: -30, duration: 12.2, delay: 1.1, maxOpacity: 0.42 },
  { id: 6, kind: 'glint', top: '82%', left: '89%', size: 13, driftX: -10, driftY: -26, duration: 7.4, delay: 3.0, maxOpacity: 0.64 },
]

// Sparse slow-tumbling metallic Champagne & HUB Wine foil petals (pure CSS GPU, unobstructed center)
const DRIFTING_FOILS: FoilSpec[] = [
  { id: 'f1', left: '9%', width: 6, height: 14, sway: 22, drift: 12, duration: 14.5, delay: -2.2, opacity: 0.72, rotate: 18, tone: 'champagne', shape: 'petal' },
  { id: 'f2', left: '88%', width: 6, height: 13, sway: -24, drift: -10, duration: 16.2, delay: -7.6, opacity: 0.68, rotate: -26, tone: 'wine', shape: 'petal' },
  { id: 'f3', left: '21%', width: 5, height: 10, sway: 18, drift: 8, duration: 13.4, delay: -10.8, opacity: 0.64, rotate: 32, tone: 'pearl', shape: 'flake' },
  { id: 'f4', left: '78%', width: 7, height: 15, sway: -20, drift: -14, duration: 17.5, delay: -4.4, opacity: 0.74, rotate: -14, tone: 'champagne', shape: 'petal' },
  { id: 'f5', left: '14%', width: 5, height: 12, sway: 20, drift: 14, duration: 15.6, delay: -13.1, opacity: 0.62, rotate: -34, tone: 'wine', shape: 'flake' },
  { id: 'f6', left: '83%', width: 5.5, height: 11, sway: -18, drift: -8, duration: 14.0, delay: -0.9, opacity: 0.66, rotate: 24, tone: 'pearl', shape: 'petal' },
  { id: 'f7', left: '62%', width: 5.5, height: 12, sway: -16, drift: 10, duration: 16.8, delay: -9.5, opacity: 0.56, rotate: 12, tone: 'champagne', shape: 'flake' },
]

const FOIL_GRADIENTS: Record<FoilSpec['tone'], string> = {
  champagne:
    'linear-gradient(135deg, #F6E9CE 0%, #C5A372 52%, #8F6F42 100%)',
  pearl:
    'linear-gradient(135deg, #FFFFFF 0%, #EADBC2 55%, #C4A77D 100%)',
  wine:
    'linear-gradient(135deg, #BA5A59 0%, #8C3B3A 58%, #632423 100%)',
}

export function AmbientBokeh() {
  return (
    <div
      aria-hidden="true"
      style={{ contain: 'strict' }}
      className="pointer-events-none fixed top-4 bottom-4 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 overflow-hidden"
    >
      {ATMOSPHERE_MOTES.map((mote) => {
        const animVars = {
          top: mote.top,
          left: mote.left,
          width: mote.size,
          height: mote.size,
          '--mote-dx': `${mote.driftX}px`,
          '--mote-dy': `${mote.driftY}px`,
          '--mote-dur': `${mote.duration}s`,
          '--mote-delay': `${mote.delay}s`,
          '--mote-opacity': String(mote.maxOpacity),
        } as CSSProperties

        return mote.kind === 'orb' ? (
          <span
            key={mote.id}
            className="animate-bokeh-orb absolute rounded-full opacity-0"
            style={{
              ...animVars,
              background:
                'radial-gradient(circle, rgba(232,217,191,0.92) 0%, rgba(184,151,104,0.48) 45%, rgba(184,151,104,0) 75%)',
            }}
          />
        ) : (
          <svg
            key={mote.id}
            viewBox="0 0 24 24"
            fill="none"
            className="animate-bokeh-glint absolute opacity-0"
            style={animVars}
          >
            <path
              d="M12 2L13.7 10.3L22 12L13.7 13.7L12 22L10.3 13.7L2 12L10.3 10.3L12 2Z"
              fill="#B89768"
            />
          </svg>
        )
      })}

      {DRIFTING_FOILS.map((foil) => {
        const foilStyle = {
          top: '-22px',
          left: foil.left,
          width: `${foil.width}px`,
          height: `${foil.height}px`,
          background: FOIL_GRADIENTS[foil.tone],
          borderRadius:
            foil.shape === 'petal' ? '999px 2px 999px 2px' : '2px',
          boxShadow: 'inset 0 0 0 0.5px rgba(255,255,255,0.42)',
          '--foil-sway': `${foil.sway}px`,
          '--foil-drift': `${foil.drift}px`,
          '--foil-dur': `${foil.duration}s`,
          '--foil-delay': `${foil.delay}s`,
          '--foil-opacity': String(foil.opacity),
          '--foil-rot': `${foil.rotate}deg`,
        } as CSSProperties

        return (
          <span
            key={foil.id}
            className="animate-foil-petal absolute opacity-0"
            style={foilStyle}
          />
        )
      })}
    </div>
  )
}
