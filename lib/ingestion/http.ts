const cache = new Map<string, { expiresAt: number; value: unknown }>();

function sanitizedUrl(value: string) {
  try {
    const url = new URL(value);
    for (const key of ["api_key", "key", "token", "access_token"]) {
      if (url.searchParams.has(key)) {
        url.searchParams.set(key, "[REDACTED]");
      }
    }
    return url.toString();
  } catch {
    return value.replace(/(api_key|key|token|access_token)=([^&\s]+)/gi, "$1=[REDACTED]");
  }
}

export async function fetchJsonWithRetry<T>(url: string, options?: { retries?: number; cacheMs?: number; timeoutMs?: number }) {
  return fetchWithRetry<T>(url, "json", options);
}

export async function fetchTextWithRetry(url: string, options?: { retries?: number; cacheMs?: number; timeoutMs?: number }) {
  return fetchWithRetry<string>(url, "text", options);
}

async function fetchWithRetry<T>(
  url: string,
  responseType: "json" | "text",
  options?: { retries?: number; cacheMs?: number; timeoutMs?: number }
) {
  const retries = options?.retries ?? 2;
  const cacheMs = options?.cacheMs ?? 10 * 60 * 1000;
  const timeoutMs = options?.timeoutMs ?? Number(process.env.INGESTION_HTTP_TIMEOUT_MS ?? 12000);
  const cacheKey = `${responseType}:${url}`;
  const cached = cache.get(cacheKey);

  if (cached && cached.expiresAt > Date.now()) {
    return cached.value as T;
  }

  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: responseType === "json" ? "application/json" : "text/html,application/xhtml+xml",
          "User-Agent": "AutonomousJobHunterAgent/1.0 (+https://localhost; structured public career ingestion)"
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} from ${sanitizedUrl(url)}`);
      }

      const value = (responseType === "json" ? await response.json() : await response.text()) as T;
      cache.set(cacheKey, { expiresAt: Date.now() + cacheMs, value });
      return value;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError;
}
