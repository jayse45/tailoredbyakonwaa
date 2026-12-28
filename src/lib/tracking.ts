export type MetaEventName =
  | 'PageView'
  | 'ViewContent'
  | 'AddToCart'
  | 'InitiateCheckout'
  | 'Lead';

const ATTRIBUTION_KEY = 'tba_utm_attribution_v1';

interface StoredAttribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  fbclid?: string;
}

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[];
      loaded?: boolean;
      version?: string;
      push?: (...args: unknown[]) => void;
    };
    _fbq?: unknown;
  }
}

function cleanPart(val: string | undefined): string {
  if (!val) return '';
  return val
    .trim()
    .replace(/[\r\n]+/g, ' ')
    .replace(/[^\w\-./ ]+/g, '')
    .slice(0, 48);
}

export function captureAttributionFromUrl(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const next: StoredAttribution = {};
    const keys: Array<keyof StoredAttribution> = [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_content',
      'fbclid'
    ];
    let found = false;
    for (const k of keys) {
      const v = params.get(k);
      if (v && v.trim()) {
        next[k] = cleanPart(v);
        found = true;
      }
    }
    if (found) {
      window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage errors in private browsing
  }
}

export function getAttributionTag(): string {
  if (typeof window === 'undefined') return '';
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_KEY);
    if (!raw) return '';
    const data = JSON.parse(raw) as StoredAttribution;
    const parts = [data.utm_source, data.utm_campaign, data.utm_content].filter(
      (p): p is string => Boolean(p && p.trim())
    );
    if (parts.length > 0) {
      return `[Ref: ${parts.join(' / ')}]`;
    }
    if (data.fbclid) {
      return '[Ref: meta-ad]';
    }
    if (data.utm_medium) {
      return `[Ref: ${data.utm_medium}]`;
    }
    return '';
  } catch {
    return '';
  }
}

export function trackMetaEvent(
  eventName: MetaEventName,
  params?: Record<string, unknown>
): void {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  try {
    if (params) {
      window.fbq('track', eventName, params);
    } else {
      window.fbq('track', eventName);
    }
  } catch {
    // Never let analytics errors interrupt user flows
  }
}
