export interface BrowserEnvironment {
  isIOS: boolean
  isAndroid: boolean
  isMobile: boolean
  isInAppBrowser: boolean
  inAppLabel: string | null
  /** True for iOS in-app browsers (e.g. Messenger) where `x-safari-https://` can launch Safari cleanly without Zalo's error popup */
  supportsSafariScheme: boolean
}

/**
 * Detects whether the invitation is running inside a mobile in-app webview
 * (Zalo, Messenger, Facebook, Instagram, TikTok, LINE, Threads) where
 * blob:/data: <a download> triggers "Bạn sẽ thoát Zalo..." -> "Không tìm thấy ứng dụng".
 */
export function detectBrowserEnv(): BrowserEnvironment {
  if (typeof navigator === 'undefined') {
    return {
      isIOS: false,
      isAndroid: false,
      isMobile: false,
      isInAppBrowser: false,
      inAppLabel: null,
      supportsSafariScheme: false,
    }
  }

  const ua = navigator.userAgent || ''
  const isIOS =
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const isAndroid = /Android/i.test(ua)
  const isMobile = isIOS || isAndroid || /Mobile/i.test(ua)

  let inAppLabel: string | null = null
  if (/Zalo/i.test(ua)) {
    inAppLabel = 'Zalo'
  } else if (/FBAN|FBAV|FB_IAB|Messenger|Orca|LightSpeed/i.test(ua)) {
    inAppLabel = 'Messenger'
  } else if (/Instagram/i.test(ua)) {
    inAppLabel = 'Instagram'
  } else if (/BytedanceWebview|musical_ly|TikTok/i.test(ua)) {
    inAppLabel = 'TikTok'
  } else if (/Line\//i.test(ua)) {
    inAppLabel = 'LINE'
  } else if (/Threads/i.test(ua)) {
    inAppLabel = 'Threads'
  } else if (
    isIOS &&
    /AppleWebKit/i.test(ua) &&
    !/Safari/i.test(ua) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua)
  ) {
    inAppLabel = 'ứng dụng'
  }

  const supportsSafariScheme = isIOS && inAppLabel === 'Messenger'

  return {
    isIOS,
    isAndroid,
    isMobile,
    isInAppBrowser: inAppLabel !== null,
    inAppLabel,
    supportsSafariScheme,
  }
}

/**
 * Builds an iOS `x-safari-https://` handoff URL so Messenger iOS can jump straight
 * into Mobile Safari (e.g. to open `/api/calendar` and pop up Apple Calendar natively).
 * Never used on Zalo iOS, where custom URL schemes show an error alert.
 */
export function buildIosSafariExternalUrl(targetUrl: string): string {
  try {
    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://thiep-tot-nghiep-orpin.vercel.app'
    const absolute = new URL(targetUrl, origin).toString()
    if (absolute.startsWith('https://')) {
      return `x-safari-https://${absolute.slice('https://'.length)}`
    }
    if (absolute.startsWith('http://')) {
      return `x-safari-http://${absolute.slice('http://'.length)}`
    }
    return absolute
  } catch {
    return targetUrl
  }
}

/**
 * Builds an Android Intent URL that breaks out of Zalo/Messenger WebView
 * into the phone's default external browser while preserving query params.
 */
export function buildAndroidExternalBrowserUrl(targetUrl?: string): string {
  const raw =
    targetUrl || (typeof window !== 'undefined' ? window.location.href : '')
  try {
    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://thiep-tot-nghiep-orpin.vercel.app'
    const parsed = new URL(raw, origin)
    const scheme = parsed.protocol.replace(':', '') || 'https'
    const hostAndPath = `${parsed.host}${parsed.pathname}${parsed.search}${parsed.hash}`
    return `intent://${hostAndPath}#Intent;scheme=${scheme};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=${encodeURIComponent(parsed.toString())};end`
  } catch {
    return raw
  }
}
