/**
 * Authentication Manager
 * Handles JWT token lifecycle, refresh, and OAuth2 flow
 */

import axios from 'axios';
import type { AuthConfig, AmilonClientConfig } from '../types/config';
import { AuthenticationError, ConfigurationError } from '../utils/errors';

interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  scope?: string;
}

export class AuthManager {
  private token: string | null = null;
  private tokenExpiry: Date | null = null;
  private refreshPromise: Promise<string> | null = null;

  constructor(
    private readonly ssoURL: string,
    private readonly authConfig: AuthConfig,
    private readonly config: AmilonClientConfig
  ) {
    this.validateConfig();
  }

  /**
   * Validate authentication configuration
   */
  private validateConfig(): void {
    if (!this.authConfig.clientId) {
      throw new ConfigurationError('clientId is required');
    }

    if (!this.authConfig.clientSecret) {
      throw new ConfigurationError('clientSecret is required');
    }

    if (!this.authConfig.username) {
      throw new ConfigurationError('username is required');
    }

    if (!this.authConfig.password) {
      throw new ConfigurationError('password is required');
    }
  }

  /**
   * Get valid token (from cache or refresh)
   */
  async getToken(): Promise<string> {
    // Return cached token if valid
    if (this.token && this.isTokenValid()) {
      this.debug('Using cached token');
      return this.token;
    }

    // If refresh is already in progress, wait for it
    if (this.refreshPromise) {
      this.debug('Waiting for ongoing token refresh');
      return this.refreshPromise;
    }

    // Otherwise, refresh token
    return this.performRefresh();
  }

  /**
   * Refresh authentication token
   */
  async performRefresh(): Promise<string> {
    this.debug('Refreshing token...');

    // Prevent concurrent refreshes
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = this.performTokenRefresh();

    try {
      const token = await this.refreshPromise;
      return token;
    } finally {
      this.refreshPromise = null;
    }
  }

  /**
   * Perform actual token refresh
   */
  private async performTokenRefresh(): Promise<string> {
    const tokenEndpoint = this.authConfig.tokenEndpoint || '/connect/token';
    const url = `${this.ssoURL}${tokenEndpoint}`;

    // Always use password grant
    const body = new URLSearchParams({
      grant_type: 'password',
      client_id: this.authConfig.clientId,
      client_secret: this.authConfig.clientSecret,
      username: this.authConfig.username,
      password: this.authConfig.password,
    });

    try {
      this.debug(`POST ${url} (grant_type: password)`);

      const response = await axios.post<TokenResponse>(url, body.toString(), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        timeout: this.config.timeout || 30000,
      });

      const { access_token, expires_in } = response.data;

      if (!access_token) {
        throw new AuthenticationError('No access_token in response');
      }

      // Store token and expiry
      this.token = access_token;

      // Token expires in 5 minutes (300s) - buffer of 1 minute
      const expiryBuffer = 60 * 1000; // 1 minute buffer
      this.tokenExpiry = new Date(Date.now() + (expires_in * 1000) - expiryBuffer);

      this.debug(`Token refreshed successfully (expires in ${expires_in}s)`);

      // Invoke callback if provided
      this.config.onTokenRefresh?.(this.token);

      return this.token;
    } catch (error: any) {
      this.debug('Token refresh failed:', error.message);

      // Clear cached token on error
      this.token = null;
      this.tokenExpiry = null;

      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.error_description ||
                       error.response?.data?.error ||
                       error.message ||
                       'Authentication failed';

        throw new AuthenticationError(message, {
          status: error.response?.status,
          data: error.response?.data,
        });
      }

      throw new AuthenticationError('Token refresh failed', { originalError: error });
    }
  }

  /**
   * Check if current token is still valid
   */
  private isTokenValid(): boolean {
    if (!this.token || !this.tokenExpiry) {
      return false;
    }

    // Check if token has expired
    return this.tokenExpiry.getTime() > Date.now();
  }

  /**
   * Invalidate current token (force refresh on next request)
   */
  invalidateToken(): void {
    this.debug('Token invalidated');
    this.token = null;
    this.tokenExpiry = null;
  }

  /**
   * Get token expiry date
   */
  getTokenExpiry(): Date | null {
    return this.tokenExpiry;
  }

  /**
   * Debug logging
   */
  private debug(...args: any[]): void {
    if (this.config.debug) {
      console.log('[AuthManager]', ...args);
    }
  }
}
