/**
 * Contracts API
 * Endpoints for managing contracts
 */

import type { HttpClient } from '../utils/http';
import type { AmilonClientConfig, RequestOptions } from '../types/config';
import { ValidationError } from '../utils/errors';

/**
 * Contract information response
 * TODO: Replace with generated types from api-types.ts after type generation
 */
export interface ContractInfoApiResponse {
  id: string;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  status: string;
  [key: string]: any;
}

/**
 * Product view model
 * TODO: Replace with generated types from api-types.ts after type generation
 */
export interface ProductViewModel {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  [key: string]: any;
}

/**
 * Product complete view model (with full details)
 * TODO: Replace with generated types from api-types.ts after type generation
 */
export interface ProductCompleteViewModel {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  images?: string[];
  specifications?: Record<string, any>;
  [key: string]: any;
}

/**
 * Retailer information
 * TODO: Replace with generated types from api-types.ts after type generation
 */
export interface RetailerInfo {
  id: string;
  name: string;
  logo?: string;
  [key: string]: any;
}

export class ContractsApi {
  constructor(
    private readonly http: HttpClient,
    private readonly config: AmilonClientConfig
  ) {}

  /**
   * Get contract by ID
   * @param contractId Contract identifier
   * @param options Request options
   * @returns Contract details
   */
  async getById(contractId: string, options?: RequestOptions): Promise<ContractInfoApiResponse> {
    if (!contractId || typeof contractId !== 'string') {
      throw new ValidationError('contractId must be a non-empty string');
    }

    const version = this.config.version || '1';

    this.debug(`Fetching contract ${contractId}`);

    return this.http.get<ContractInfoApiResponse>(
      `/b2bwebapi/${version}/contracts/${contractId}`,
      {
        params: options?.params,
        headers: options?.headers,
      }
    );
  }

  /**
   * Get retailers associated with a contract
   * @param contractId Contract identifier
   * @param options Request options
   * @returns List of retailers
   */
  async getRetailers(contractId: string, options?: RequestOptions): Promise<RetailerInfo[]> {
    if (!contractId || typeof contractId !== 'string') {
      throw new ValidationError('contractId must be a non-empty string');
    }

    const version = this.config.version || '1';
    const culture = options?.culture || this.config.culture || 'it-IT';

    this.debug(`Fetching retailers for contract ${contractId}`, { culture });

    return this.http.get<RetailerInfo[]>(
      `/b2bwebapi/${version}/contracts/${contractId}/${culture}/retailers`,
      {
        params: options?.params,
        headers: options?.headers,
      }
    );
  }

  /**
   * Get products for a contract
   * @param contractId Contract identifier
   * @param options Request options
   * @returns List of products
   */
  async getProducts(contractId: string, options?: RequestOptions): Promise<ProductViewModel[]> {
    if (!contractId || typeof contractId !== 'string') {
      throw new ValidationError('contractId must be a non-empty string');
    }

    const version = this.config.version || '1';
    const culture = options?.culture || this.config.culture || 'it-IT';

    this.debug(`Fetching products for contract ${contractId}`, { culture });

    return this.http.get<ProductViewModel[]>(
      `/b2bwebapi/${version}/contracts/${contractId}/${culture}/products`,
      {
        params: options?.params,
        headers: options?.headers,
      }
    );
  }

  /**
   * Get products with complete details for a contract
   * @param contractId Contract identifier
   * @param options Request options
   * @returns List of products with full details
   */
  async getProductsComplete(contractId: string, options?: RequestOptions): Promise<ProductCompleteViewModel[]> {
    if (!contractId || typeof contractId !== 'string') {
      throw new ValidationError('contractId must be a non-empty string');
    }

    const version = this.config.version || '1';
    const culture = options?.culture || this.config.culture || 'it-IT';

    this.debug(`Fetching complete products for contract ${contractId}`, { culture });

    return this.http.get<ProductCompleteViewModel[]>(
      `/b2bwebapi/${version}/contracts/${contractId}/${culture}/products/complete`,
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
      console.log('[ContractsApi]', ...args);
    }
  }
}
