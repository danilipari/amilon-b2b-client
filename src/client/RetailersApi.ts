/**
 * Retailers API
 * Endpoints for retailer information
 */

import type { HttpClient } from '../utils/http';
import type { AmilonClientConfig, RequestOptions } from '../types/config';

/**
 * Retailer category
 * TODO: Replace with generated types from api-types.ts after type generation
 */
export interface RetailerCategory {
  id: string;
  name: string;
  description?: string;
  [key: string]: any;
}

export class RetailersApi {
  constructor(
    private readonly http: HttpClient,
    private readonly config: AmilonClientConfig
  ) {}

  /**
   * Get retailer categories
   * @param options Request options
   * @returns List of retailer categories
   */
  async getCategories(options?: RequestOptions): Promise<RetailerCategory[]> {
    const version = this.config.version || '1';

    this.debug('Fetching retailer categories');

    return this.http.get<RetailerCategory[]>(
      `/b2bwebapi/${version}/retailers/categories`,
      {
        params: options?.params,
        headers: options?.headers,
      }
    );
  }

  /**
   * Debug logging
   */
  private debug(...args: any[]): void {
    if (this.config.debug) {
      console.log('[RetailersApi]', ...args);
    }
  }
}
