import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import satori, { type Font } from 'satori'
import type { PublicInvitationMeta } from './guestLookup.js'

export interface RenderOgCoverOptions {
  guestName: string
  sessionTimeDisplay: string
  meta: PublicInvitationMeta
}

interface LoadedAssets {
  fonts: Font[]
  portraitDataUri: string
}

let cachedAssets: LoadedAssets | null = null

function resolveAssetsDir(): string {
  const currentDir = path.dirname(fileURLToPath(import.meta.url))
  const candidates = [
    path.resolve(currentDir, '../_assets'),
    path.resolve(process.cwd(), 'api/_assets'),
  ]
  for (const dir of candidates) {
    try {
      readFileSync(path.join(dir, 'og-portrait.jpg'))
      return dir
    } catch {
      // Try next candidate
    }
  }
  return candidates[0]
}

function loadAssetsOnce(): LoadedAssets {
  if (cachedAssets) return cachedAssets

  const assetsDir = resolveAssetsDir()
  const fontsDir = path.join(assetsDir, 'fonts')

  const greatVibes = readFileSync(path.join(fontsDir, 'GreatVibes-Regular.ttf'))
  const newsreaderItalic = readFileSync(
    path.join(fontsDir, 'Newsreader-Italic.ttf'),
  )
  const newsreaderRegular = readFileSync(
    path.join(fontsDir, 'Newsreader-Regular.ttf'),
  )
  const manropeLight = readFileSync(path.join(fontsDir, 'Manrope-Light.ttf'))
  const manropeMedium = readFileSync(path.join(fontsDir, 'Manrope-Medium.ttf'))
  const manropeSemiBold = readFileSync(
    path.join(fontsDir, 'Manrope-SemiBold.ttf'),
  )
  const portraitBuffer = readFileSync(path.join(assetsDir, 'og-portrait.jpg'))

  cachedAssets = {
    fonts: [
      {
        name: 'Great Vibes',
        data: greatVibes,
        weight: 400,
        style: 'normal',
      },
      {
        name: 'Newsreader',
        data: newsreaderItalic,
        weight: 400,
        style: 'italic',
      },
      {
        name: 'Newsreader',
        data: newsreaderRegular,
        weight: 400,
        style: 'normal',
      },
      {
        name: 'Manrope',
        data: manropeLight,
        weight: 300,
        style: 'normal',
      },
      {
        name: 'Manrope',
        data: manropeMedium,
        weight: 500,
        style: 'normal',
      },
      {
        name: 'Manrope',
        data: manropeSemiBold,
        weight: 600,
        style: 'normal',
      },
    ],
    portraitDataUri: `data:image/jpeg;base64,${portraitBuffer.toString('base64')}`,
  }

  return cachedAssets
}

function getGuestNameFontSize(name: string): number {
  const len = name.trim().length
  if (len <= 16) return 48
  if (len <= 22) return 42
  if (len <= 28) return 35
  return 30
}

export async function renderOgCoverPng(
  options: RenderOgCoverOptions,
): Promise<Uint8Array> {
  const { fonts, portraitDataUri } = loadAssetsOnce()
  const guestName = options.guestName.trim() || 'Bạn thân mến'
  const guestFontSize = getGuestNameFontSize(guestName)
  const { meta, sessionTimeDisplay } = options

  const vdom = {
    type: 'div',
    props: {
      style: {
        width: '1200px',
        height: '630px',
        display: 'flex',
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        fontFamily: 'Manrope',
        position: 'relative',
      },
      children: [
        // LEFT COLUMN: Sunlit Graduation Gown Portrait beside HUB Campus Pillar (496 x 630)
        {
          type: 'div',
          props: {
            style: {
              width: '496px',
              height: '630px',
              display: 'flex',
              position: 'relative',
              overflow: 'hidden',
              backgroundColor: '#F8F6F3',
            },
            children: [
              {
                type: 'img',
                props: {
                  src: portraitDataUri,
                  width: 496,
                  height: 630,
                  style: {
                    width: '496px',
                    height: '630px',
                    objectFit: 'cover',
                  },
                },
              },
              // Whisper-soft bottom gradient strictly for corner editorial tag
              {
                type: 'div',
                props: {
                  style: {
                    position: 'absolute',
                    left: '0px',
                    right: '0px',
                    bottom: '0px',
                    height: '116px',
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'flex-end',
                    padding: '0 26px 22px 26px',
                    backgroundImage:
                      'linear-gradient(to top, rgba(20, 21, 24, 0.72), rgba(20, 21, 24, 0))',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          fontSize: '12.5px',
                          fontWeight: 500,
                          letterSpacing: '2.8px',
                          color: '#F3E7D2',
                          textTransform: 'uppercase',
                        },
                        children: 'CLASS OF 2026  ·  HUB THỦ ĐỨC',
                      },
                    },
                  ],
                },
              },
            ],
          },
        },

        // CRISP CHAMPAGNE VERTICAL HAIRLINE SEPARATOR
        {
          type: 'div',
          props: {
            style: {
              width: '2px',
              height: '630px',
              backgroundColor: '#E8D9BF',
            },
          },
        },

        // RIGHT EDITORIAL PANEL: Modern CineLove Magazine Layout (702 x 630)
        {
          type: 'div',
          props: {
            style: {
              width: '702px',
              height: '630px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '48px 54px 48px 54px',
              backgroundImage:
                'linear-gradient(155deg, #FFFFFF 0%, #FFFFFF 64%, #F8F6F3 100%)',
              position: 'relative',
            },
            children: [
              // TOP HEADER LOCKUP: Eyebrow + Calligraphy Script + Geometric Title
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          fontSize: '12.5px',
                          fontWeight: 500,
                          letterSpacing: '4px',
                          color: '#B89768',
                          textTransform: 'uppercase',
                        },
                        children: 'YOU ARE INVITED',
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          marginTop: '16px',
                          fontFamily: 'Great Vibes',
                          fontSize: '74px',
                          lineHeight: 1.04,
                          color: '#B89768',
                        },
                        children: meta.scriptTitle,
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          marginTop: '6px',
                          fontSize: '23px',
                          fontWeight: 300,
                          letterSpacing: '6.5px',
                          color: '#1E1F23',
                          textTransform: 'uppercase',
                        },
                        children: meta.vietnameseTitle.toUpperCase(),
                      },
                    },
                  ],
                },
              },

              // MIDDLE PERSONALIZED GUEST INVITATION BAND
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    boxSizing: 'border-box',
                    paddingTop: '26px',
                    paddingBottom: '28px',
                    borderTop: '1px solid #EBE3D5',
                    borderBottom: '1px solid #EBE3D5',
                    width: '100%',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                        },
                        children: [
                          {
                            type: 'div',
                            props: {
                              style: {
                                width: '24px',
                                height: '1.5px',
                                backgroundColor: '#8C3B3A',
                              },
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: {
                                fontSize: '12.5px',
                                fontWeight: 600,
                                letterSpacing: '3.6px',
                                color: '#8C3B3A',
                                textTransform: 'uppercase',
                              },
                              children: 'TRÂN TRỌNG KÍNH MỜI',
                            },
                          },
                        ],
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          marginTop: '14px',
                          fontFamily: 'Newsreader',
                          fontStyle: 'italic',
                          fontWeight: 400,
                          fontSize: `${guestFontSize}px`,
                          lineHeight: 1.18,
                          color: '#1E1F23',
                          maxWidth: '594px',
                        },
                        children: guestName,
                      },
                    },
                  ],
                },
              },

              // BOTTOM CEREMONY DETAILS & OBSIDIAN DATE/TIME PILL
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'flex-end',
                    justifyContent: 'space-between',
                    width: '100%',
                    gap: '20px',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '5px',
                          flex: 1,
                          minWidth: 0,
                        },
                        children: [
                          {
                            type: 'div',
                            props: {
                              style: {
                                fontSize: '11px',
                                fontWeight: 500,
                                letterSpacing: '2.6px',
                                color: '#B89768',
                                textTransform: 'uppercase',
                              },
                              children: 'TÂN CỬ NHÂN',
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: {
                                fontFamily: 'Newsreader',
                                fontWeight: 400,
                                fontSize: '27px',
                                lineHeight: 1.15,
                                color: '#1E1F23',
                              },
                              children: meta.graduateName,
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: {
                                fontSize: '13.5px',
                                fontWeight: 300,
                                color: '#6E7076',
                              },
                              children: meta.venueName,
                            },
                          },
                        ],
                      },
                    },

                    // Matte-Obsidian Date & Session Time Badge
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxSizing: 'border-box',
                          flexShrink: 0,
                          backgroundColor: '#1A1B1E',
                          borderRadius: '14px',
                          padding: '15px 24px',
                          border: '1px solid #B89768',
                          minWidth: '188px',
                        },
                        children: [
                          {
                            type: 'div',
                            props: {
                              style: {
                                fontSize: '16px',
                                fontWeight: 600,
                                letterSpacing: '2.4px',
                                color: '#FFFFFF',
                              },
                              children: meta.dateDots,
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: {
                                marginTop: '6px',
                                fontSize: '13px',
                                fontWeight: 500,
                                letterSpacing: '1.2px',
                                color: '#E8D9BF',
                              },
                              children: sessionTimeDisplay,
                            },
                          },
                        ],
                      },
                    },
                  ],
                },
              },
            ],
          },
        },

        // Subtle Decorative Editorial Corner Hairline (outside right panel flex flow)
        {
          type: 'div',
          props: {
            style: {
              position: 'absolute',
              top: '24px',
              right: '24px',
              width: '34px',
              height: '34px',
              borderTop: '1.5px solid #E8D9BF',
              borderRight: '1.5px solid #E8D9BF',
            },
          },
        },
      ],
    },
  }

  const svg = await satori(vdom as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts,
  })

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
  })
  return resvg.render().asPng()
}
