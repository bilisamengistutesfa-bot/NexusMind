// API Client - Environment-aware HTTP client for backend integration
import { auth } from '../firebase';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  // Get fresh Firebase ID token
  private async getFreshToken(): Promise<string | null> {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) return null;
      
      // Force token refresh (gets a fresh token even if current one is valid)
      const idToken = await currentUser.getIdToken(true);
      localStorage.setItem('nexus_jwt_token', idToken);
      return idToken;
    } catch (error) {
      console.error('Failed to refresh Firebase token:', error);
      return null;
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    // Try to get a fresh token first
    const freshToken = await this.getFreshToken();
    const token = freshToken || localStorage.getItem('nexus_jwt_token') || localStorage.getItem('nexus_auth_token');

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errorText = await response.text();
        
        // If 401 Unauthorized, try refreshing token and retry once
        if (response.status === 401 && !freshToken) {
          console.log('Token expired, refreshing and retrying...');
          const retryToken = await this.getFreshToken();
          if (retryToken) {
            headers['Authorization'] = `Bearer ${retryToken}`;
            const retryResponse = await fetch(url, {
              ...options,
              headers,
            });
            if (retryResponse.ok) {
              const contentType = retryResponse.headers.get('content-type');
              if (contentType && contentType.includes('application/json')) {
                return await retryResponse.json();
              }
              return {} as T;
            }
          }
        }
        
        throw new Error(`API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }
      return {} as T;
    } catch (error) {
      console.error(`API request failed: ${url}`, error);
      throw error;
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);

// Health check to verify backend is available (cached briefly with short timeout so cold-starting backends never block UI)
let cachedHealth: { ok: boolean; checkedAt: number } | null = null;

export const checkBackendHealth = async (): Promise<boolean> => {
  const now = Date.now();
  if (cachedHealth && now - cachedHealth.checkedAt < 20000) {
    return cachedHealth.ok;
  }
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      signal: controller.signal
    });
    const ok = response.ok;
    cachedHealth = { ok, checkedAt: now };
    return ok;
  } catch {
    cachedHealth = { ok: false, checkedAt: now };
    return false;
  } finally {
    clearTimeout(timeoutId);
  }
};
