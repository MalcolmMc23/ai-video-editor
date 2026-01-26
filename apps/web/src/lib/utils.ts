export function cn(
  ...classes: Array<string | null | undefined | false>
): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Check if the current environment is localhost
 * Works for both client-side and server-side
 */
export function isLocalhost(): boolean {
  if (typeof window !== 'undefined') {
    // Client-side check
    const hostname = window.location.hostname;
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
  }
  // Server-side check - check environment variable or default to false
  return process.env.NODE_ENV === 'development' || process.env.VERCEL_ENV === undefined;
}
