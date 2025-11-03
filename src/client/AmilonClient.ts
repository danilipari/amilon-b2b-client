/**
 * Amilon B2B API Client
 * Main client class that provides access to all API endpoints
 */

import { AuthManager } from '../auth/AuthManager';
import { HttpClient } from '../utils/http';
import { ContractsApi } from './ContractsApi';
import { OrdersApi } from './OrdersApi';
import { RetailersApi } from './RetailersApi';
import type { AmilonClientConfig } from '../types/config';
import { ConfigurationError } from '../utils/errors';

export class AmilonClient {
  /**
   * Contracts API endpoints
   */
  public readonly contracts: ContractsApi;

  /**
   * Orders API endpoints
   */
  public readonly orders: OrdersApi;

  /**
   * Retailers API endpoints
   */
  public readonly retailers: RetailersApi;

  private readonly authManager: AuthManager;
  private readonly httpClient: HttpClient;
  private readonly config: AmilonClientConfig;

  /**
   * Create a new Amilon B2B API client
   * @param config Client configuration
   */
  constructor(config: AmilonClientConfig) {
    this.config = this.validateAndNormalizeConfig(config);

    // Initialize authentication manager (uses SSO URL)
    this.authManager = new AuthManager(
      this.config.ssoURL,
      this.config.auth,
      this.config
    );

    // Initialize HTTP client (uses API baseURL)
    this.httpClient = new HttpClient(this.config, this.authManager);

    // Initialize API endpoint handlers
    this.contracts = new ContractsApi(this.httpClient, this.config);
    this.orders = new OrdersApi(this.httpClient, this.config);
    this.retailers = new RetailersApi(this.httpClient, this.config);

    this.debug('Client initialized', {
      ssoURL: this.config.ssoURL,
      baseURL: this.config.baseURL,
      version: this.config.version,
      culture: this.config.culture,
      timeout: this.config.timeout,
      retries: this.config.retries,
    });
  }

  /**
   * Validate and normalize configuration
   */
  private validateAndNormalizeConfig(config: AmilonClientConfig): AmilonClientConfig {
    if (!config) {
      throw new ConfigurationError('Configuration is required');
    }

    if (!config.ssoURL) {
      throw new ConfigurationError('ssoURL is required');
    }

    if (!config.baseURL) {
      throw new ConfigurationError('baseURL is required');
    }

    if (!config.auth) {
      throw new ConfigurationError('auth configuration is required');
    }

    if (!config.auth.clientId) {
      throw new ConfigurationError('auth.clientId is required');
    }

    if (!config.auth.clientSecret) {
      throw new ConfigurationError('auth.clientSecret is required');
    }

    if (!config.auth.username) {
      throw new ConfigurationError('auth.username is required');
    }

    if (!config.auth.password) {
      throw new ConfigurationError('auth.password is required');
    }

    // Normalize URLs (remove trailing slash)
    const ssoURL = config.ssoURL.replace(/\/$/, '');
    const baseURL = config.baseURL.replace(/\/$/, '');

    // Set defaults
    return {
      ...config,
      ssoURL,
      baseURL,
      version: config.version || '1',
      culture: config.culture || 'it-IT',
      timeout: config.timeout || 30000,
      retries: config.retries ?? 3,
      retryableStatuses: config.retryableStatuses || [429, 500, 502, 503, 504],
      debug: config.debug || false,
    };
  }

  /**
   * Manually refresh authentication token
   * Useful if you want to pre-authenticate before making requests
   */
  async refreshToken(): Promise<void> {
    this.debug('Manually refreshing token');
    await this.authManager.performRefresh();
  }

  /**
   * Invalidate current authentication token
   * Forces a new token to be fetched on next request
   */
  invalidateToken(): void {
    this.debug('Invalidating token');
    this.authManager.invalidateToken();
  }

  /**
   * Get token expiry date
   * @returns Token expiry date or null if no token
   */
  getTokenExpiry(): Date | null {
    return this.authManager.getTokenExpiry();
  }

  /**
   * Check if client is configured for debug mode
   */
  isDebugEnabled(): boolean {
    return this.config.debug || false;
  }

  /**
   * Get current configuration (readonly)
   */
  getConfig(): Readonly<AmilonClientConfig> {
    return Object.freeze({ ...this.config });
  }

  /**
   * Debug logging
   */
  private debug(...args: any[]): void {
    if (this.config.debug) {
      console.log('[AmilonClient]', ...args);
    }
  }
}
