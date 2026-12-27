type EventProps = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: {
      track: (eventName: string, data?: EventProps) => void;
    };
    plausible?: (eventName: string, options?: { props?: EventProps }) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(name: string, props?: EventProps): void {
  if (typeof window === 'undefined') return;
  try {
    if (typeof window.umami?.track === 'function') {
      window.umami.track(name, props);
    }
    if (typeof window.plausible === 'function') {
      window.plausible(name, props ? { props } : undefined);
    }
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, props ?? {});
    }
  } catch {
    // Never break UI interactions if an analytics blocker is active
  }
}
