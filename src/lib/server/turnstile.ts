export interface TurnstileResult {
  success?: boolean;
  action?: string;
  hostname?: string;
  'error-codes'?: string[];
}

export const TURNSTILE_ACTION = 'enquiry';

export function configuredTurnstileHostnames(): Set<string> {
  return new Set(
    String(process.env.TURNSTILE_HOSTNAMES || '')
      .split(',')
      .map((hostname) => hostname.trim().toLowerCase())
      .filter(Boolean)
  );
}

export async function verifyTurnstile(
  response: string,
  remoteip: string,
  expectedHostnames: Set<string>
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret || !response || response.length > 2048 || expectedHostnames.size === 0) return false;

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret,
        response,
        ...(remoteip && remoteip !== 'unknown' ? { remoteip } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
      cache: 'no-store',
    });
    if (!res.ok) return false;

    const result = (await res.json()) as TurnstileResult;
    const hostname = typeof result.hostname === 'string' ? result.hostname.toLowerCase() : '';
    return result.success === true && result.action === TURNSTILE_ACTION && expectedHostnames.has(hostname);
  } catch {
    return false;
  }
}
