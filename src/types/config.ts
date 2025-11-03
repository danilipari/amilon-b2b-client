/**
 * Configuration types for Amilon B2B Client
 */

/**
 * Authentication configuration
 */
export interface AuthConfig {
  /**
   * OAuth2 Client ID
   */
  clientId: string;

  /**
   * OAuth2 Client Secret
   */
  clientSecret: string;

  /**
   * Username for password grant (REQUIRED)
   */
  username: string;

  /**
   * Password for password grant (REQUIRED)
   */
  password: string;

  /**
   * Optional: Custom token endpoint path
   * @default '/connect/token'
   */
  tokenEndpoint?: string;
}

/**
 * Main client configuration
 */
export interface AmilonClientConfig {
  /**
   * SSO URL for authentication (separate from API)
   * @example 'https://b2bstg-sso.amilon.eu'
   */
  ssoURL: string;

  /**
   * Base URL for Amilon B2B API
   * @example 'https://b2bstg-webapi.amilon.eu'
   */
  baseURL: string;

  /**
   * API version
   * @default '1'
   */
  version?: string;

  /**
   * Authentication configuration
   */
  auth: AuthConfig;

  /**
   * Default culture/locale for API requests
   * @default 'it-IT'
   */
  culture?: string;

  /**
   * Request timeout in milliseconds
   * @default 30000
   */
  timeout?: number;

  /**
   * Number of retries on failure
   * @default 3
   */
  retries?: number;

  /**
   * Retryable HTTP status codes
   * @default [429, 500, 502, 503, 504]
   */
  retryableStatuses?: number[];

  /**
   * Enable debug logging
   * @default false
   */
  debug?: boolean;

  /**
   * Callback invoked when token is refreshed
   */
  onTokenRefresh?: (token: string) => void;

  /**
   * Callback invoked on errors
   */
  onError?: (error: Error) => void;

  /**
   * Custom headers to include in all requests
   */
  headers?: Record<string, string>;
}

/**
 * Options for API requests
 */
export interface RequestOptions {
  /**
   * Override default culture for this request
   */
  culture?: string;

  /**
   * Additional query parameters
   */
  params?: Record<string, any>;

  /**
   * Additional headers for this request
   */
  headers?: Record<string, string>;
}
