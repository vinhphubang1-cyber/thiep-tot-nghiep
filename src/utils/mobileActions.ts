import type { InvitationConfig } from '../lib/invitationConfig'
import { detectBrowserEnv } from './inAppBrowser'

export interface ImageSaveRequest {
  dataUrl: string
  filename: string
  title: string
  subtitle?: string
}

export type MobileActionState =
  | { kind: 'idle' }
  | { kind: 'image'; payload: ImageSaveRequest }
  | { kind: 'calendar'; config: InvitationConfig }

type MobileActionListener = (state: MobileActionState) => void

let currentState: MobileActionState = { kind: 'idle' }
const listeners = new Set<MobileActionListener>()

function emitState(next: MobileActionState): void {
  currentState = next
  listeners.forEach((listener) => listener(currentState))
}

export function subscribeMobileAction(
  listener: MobileActionListener,
): () => void {
  listeners.add(listener)
  listener(currentState)
  return () => {
    listeners.delete(listener)
  }
}

export function closeMobileActionOverlay(): void {
  emitState({ kind: 'idle' })
}

export function openCalendarActionSheet(config: InvitationConfig): void {
  emitState({ kind: 'calendar', config })
}

/**
 * Converts a data:image/... URL to a File object for Web Share API (native iOS/Android Save to Photos).
 */
export function dataUrlToImageFile(
  dataUrl: string,
  filename: string,
): File | null {
  try {
    const parts = dataUrl.split(',')
    if (parts.length < 2) return null
    const mimeMatch = parts[0].match(/data:([^;]+);base64/)
    const mime = mimeMatch ? mimeMatch[1] : 'image/png'
    const binary = atob(parts[1])
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i)
    }
    return new File([bytes], filename, { type: mime })
  } catch {
    return null
  }
}

/**
 * Saves an exported canvas/QR PNG cleanly across Desktop, Android Chrome, iOS Safari,
 * and mobile in-app browsers (Zalo, Messenger, Instagram, TikTok).
 *
 * Crucial: Never fires `<a href="blob:..." download>` or `<a href="data:..." download>`
 * inside Zalo/Messenger/iOS WKWebView — which causes Zalo's
 * "Bạn sẽ thoát Zalo và mở một ứng dụng khác" -> "Không tìm thấy ứng dụng" failure.
 */
export function saveImageForDevice(request: ImageSaveRequest): void {
  const env = detectBrowserEnv()

  // In-app browsers (Zalo/Messenger/etc.) and iOS devices open our crisp full-res save modal:
  // long-pressing <img> saves straight to Photos on iOS/Zalo/Android, plus optional 1-tap Share Sheet!
  if (env.isInAppBrowser || env.isIOS) {
    emitState({ kind: 'image', payload: request })
    return
  }

  // Desktop & standard Android browsers (Chrome/Samsung/Edge): instant native file download
  const file = dataUrlToImageFile(request.dataUrl, request.filename)
  if (file) {
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = request.filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.setTimeout(() => {
      URL.revokeObjectURL(url)
    }, 1500)
    return
  }

  const fallbackLink = document.createElement('a')
  fallbackLink.href = request.dataUrl
  fallbackLink.download = request.filename
  document.body.appendChild(fallbackLink)
  fallbackLink.click()
  document.body.removeChild(fallbackLink)
}
