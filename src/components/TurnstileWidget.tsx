"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

interface TurnstileApi {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      callback: (token: string) => void;
      "error-callback": () => void;
      "expired-callback": () => void;
    }
  ) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

type Props = {
  action: string;
  onToken: (token: string) => void;
  resetKey: number;
};

export default function TurnstileWidget({ action, onToken, resetKey }: Props) {
  const elementRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [scriptFailed, setScriptFailed] = useState(false);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !scriptReady || !elementRef.current || !window.turnstile) return;

    const widgetId = window.turnstile.render(elementRef.current, {
      sitekey: TURNSTILE_SITE_KEY,
      action,
      callback: onToken,
      "error-callback": () => onToken(""),
      "expired-callback": () => onToken(""),
    });
    widgetIdRef.current = widgetId;

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [action, onToken, scriptReady]);

  useEffect(() => {
    if (resetKey === 0) return;
    onToken("");
    if (widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
    }
  }, [onToken, resetKey]);

  if (!TURNSTILE_SITE_KEY) return null;

  return (
    <div className="flex flex-col items-center gap-2" aria-live="polite">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
        onError={() => setScriptFailed(true)}
      />
      <div ref={elementRef} className="flex min-h-[65px] justify-center" />
      {scriptFailed && (
        <p role="alert" className="text-center text-xs text-crimson">
          The security check could not load. Check your connection and try again.
        </p>
      )}
    </div>
  );
}
