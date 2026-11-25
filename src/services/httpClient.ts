export interface IHttpClient {
  requestJson<T>(path: string, init?: RequestInit): Promise<T | null>;
}

/**
 * Single Responsibility Principle (SRP):
 * Handles JSON HTTP communication and verifies JSON Content-Type so static SPA
 * rewrites (e.g. Vercel returning index.html) never cause JSON parse errors.
 */
export class FetchJsonHttpClient implements IHttpClient {
  private readonly baseUrl: string;

  constructor(baseUrl = '') {
    this.baseUrl = baseUrl;
  }

  async requestJson<T>(path: string, init?: RequestInit): Promise<T | null> {
    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...(init?.headers || {}),
        },
      });
      const contentType = response.headers.get('content-type') || '';
      if (response.ok && contentType.includes('application/json')) {
        return (await response.json()) as T;
      }
    } catch {
      // Network error or offline backend; caller handles fallback
    }
    return null;
  }
}
