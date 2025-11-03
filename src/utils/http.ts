/**
 * HTTP Client
 * Wrapper around axios with authentication, retries, and error handling
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import type { AmilonClientConfig } from '../types/config';
import type { AuthManager } from '../auth/AuthManager';
import { convertAxiosError } from './errors';

export class HttpClient {
  private readonly axios: AxiosInstance;
  private requestCount = 0;

  constructor(
    private readonly config: AmilonClientConfig,
    private readonly authManager: AuthManager
  ) {
    this.axios = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout || 30000,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    });

    this.setupInterceptors();
  }

  /**
   * Setup axios interceptors for auth and error handling
   */
  private setupInterceptors(): void {
    // Request interceptor: Add Bearer token
    this.axios.interceptors.request.use(
      async (config) => {
        this.requestCount++;
        const requestId = this.requestCount;

        this.debug(`[${requestId}] ${config.method?.toUpperCase()} ${config.url}`);

        try {
          const token = await this.authManager.getToken();
          config.headers.Authorization = `Bearer ${token}`;
        } catch (error) {
          this.debug(`[${requestId}] Auth failed:`, error);
          throw error;
        }

        return config;
      },
      (error) => {
        this.debug('Request interceptor error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor: Handle errors and 401 refresh
    this.axios.interceptors.response.use(
      (response) => {
        this.debug(`[${response.config.url}] Success:`, response.status);
        return response;
      },
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

        // Handle 401: Token expired, refresh and retry
        if (error.response?.status === 401 && !originalRequest._retry) {
          this.debug('401 Unauthorized - attempting token refresh');
          originalRequest._retry = true;

          try {
            // Invalidate current token and refresh
            this.authManager.invalidateToken();
            const newToken = await this.authManager.getToken();

            // Retry original request with new token
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }

            this.debug('Retrying request with new token');
            return this.axios.request(originalRequest);
          } catch (refreshError) {
            this.debug('Token refresh failed:', refreshError);
            throw convertAxiosError(refreshError);
          }
        }

        // Convert to custom error
        const customError = convertAxiosError(error);
        this.debug('Request failed:', customError.message);

        // Invoke error callback if provided
        this.config.onError?.(customError);

        throw customError;
      }
    );
  }

  /**
   * Perform GET request
   */
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.requestWithRetry<T>(() =>
      this.axios.get<T>(url, config)
    );
    return response.data;
  }

  /**
   * Perform POST request
   */
  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.requestWithRetry<T>(() =>
      this.axios.post<T>(url, data, config)
    );
    return response.data;
  }

  /**
   * Perform PUT request
   */
  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.requestWithRetry<T>(() =>
      this.axios.put<T>(url, data, config)
    );
    return response.data;
  }

  /**
   * Perform DELETE request
   */
  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.requestWithRetry<T>(() =>
      this.axios.delete<T>(url, config)
    );
    return response.data;
  }

  /**
   * Perform PATCH request
   */
  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.requestWithRetry<T>(() =>
      this.axios.patch<T>(url, data, config)
    );
    return response.data;
  }

  /**
   * Perform request with retry logic
   */
  private async requestWithRetry<T>(
    requestFn: () => Promise<AxiosResponse<T>>
  ): Promise<AxiosResponse<T>> {
    const maxRetries = this.config.retries ?? 3;
    const retryableStatuses = this.config.retryableStatuses ?? [429, 500, 502, 503, 504];

    let lastError: any;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await requestFn();
      } catch (error: any) {
        lastError = error;

        // Don't retry on non-retryable errors
        if (!this.isRetryable(error, retryableStatuses)) {
          throw error;
        }

        // Don't retry on last attempt
        if (attempt === maxRetries) {
          this.debug(`Max retries (${maxRetries}) reached`);
          throw error;
        }

        // Calculate delay with exponential backoff
        const delay = this.calculateRetryDelay(attempt, error);
        this.debug(`Retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms`);

        await this.sleep(delay);
      }
    }

    throw lastError;
  }

  /**
   * Check if error is retryable
   */
  private isRetryable(error: any, retryableStatuses: number[]): boolean {
    // Network errors are retryable
    if (!error.response) {
      return true;
    }

    // Check if status code is retryable
    const status = error.response.status;
    return retryableStatuses.includes(status);
  }

  /**
   * Calculate retry delay with exponential backoff
   */
  private calculateRetryDelay(attempt: number, error: any): number {
    // If server provides Retry-After header, use it
    const retryAfter = error.response?.headers['retry-after'];
    if (retryAfter) {
      const delay = parseInt(retryAfter, 10);
      if (!isNaN(delay)) {
        return delay * 1000; // Convert to milliseconds
      }
    }

    // Exponential backoff: 1s, 2s, 4s, 8s, ...
    const baseDelay = 1000;
    const maxDelay = 30000; // 30 seconds max
    const delay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);

    // Add jitter to avoid thundering herd
    const jitter = Math.random() * 1000;
    return delay + jitter;
  }

  /**
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Debug logging
   */
  private debug(...args: any[]): void {
    if (this.config.debug) {
      console.log('[HttpClient]', ...args);
    }
  }
}
