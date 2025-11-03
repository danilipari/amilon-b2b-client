/**
 * Orders API
 * Endpoints for managing orders
 */

import type { HttpClient } from '../utils/http';
import type { AmilonClientConfig, RequestOptions } from '../types/config';
import { ValidationError } from '../utils/errors';

/**
 * Order information response
 * TODO: Replace with generated types from api-types.ts after type generation
 */
export interface OrderInfoApiResponse {
  externalOrderId: string;
  contractId: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  totalAmount?: number;
  currency?: string;
  [key: string]: any;
}

/**
 * Order row (product in order)
 */
export interface OrderRow {
  productId: string;
  quantity: number;
}

/**
 * Create order request payload
 * TODO: Replace with generated types from api-types.ts after type generation
 */
export interface CreateOrderRequest {
  /**
   * Optional: External order ID (auto-generated if not provided)
   */
  externalOrderId?: string;

  /**
   * Products to order
   */
  orderRows: OrderRow[];

  /**
   * Optional: Additional order data
   */
  [key: string]: any;
}

export class OrdersApi {
  constructor(
    private readonly http: HttpClient,
    private readonly config: AmilonClientConfig
  ) {}

  /**
   * Create a new immediate order
   * @param contractId Contract identifier
   * @param order Order data
   * @param options Request options
   * @returns Created order details
   */
  async create(
    contractId: string,
    order: CreateOrderRequest,
    options?: RequestOptions
  ): Promise<OrderInfoApiResponse> {
    if (!contractId || typeof contractId !== 'string') {
      throw new ValidationError('contractId must be a non-empty string');
    }

    this.validateCreateOrderRequest(order);

    const version = this.config.version || '1';

    this.debug('Creating new order', { contractId });

    return this.http.post<OrderInfoApiResponse>(
      `/b2bwebapi/${version}/orders/create/${contractId}`,
      order,
      {
        params: options?.params,
        headers: options?.headers,
      }
    );
  }

  /**
   * Get order by external order ID
   * @param externalOrderId External order identifier
   * @param options Request options
   * @returns Order details
   */
  async getById(externalOrderId: string, options?: RequestOptions): Promise<OrderInfoApiResponse> {
    if (!externalOrderId || typeof externalOrderId !== 'string') {
      throw new ValidationError('externalOrderId must be a non-empty string');
    }

    const version = this.config.version || '1';

    this.debug(`Fetching order ${externalOrderId}`);

    return this.http.get<OrderInfoApiResponse>(
      `/b2bwebapi/${version}/orders/${externalOrderId}`,
      {
        params: options?.params,
        headers: options?.headers,
      }
    );
  }

  /**
   * Get order with complete details by external order ID
   * @param externalOrderId External order identifier
   * @param options Request options
   * @returns Complete order details
   */
  async getByIdComplete(externalOrderId: string, options?: RequestOptions): Promise<OrderInfoApiResponse> {
    if (!externalOrderId || typeof externalOrderId !== 'string') {
      throw new ValidationError('externalOrderId must be a non-empty string');
    }

    const version = this.config.version || '1';

    this.debug(`Fetching complete order ${externalOrderId}`);

    return this.http.get<OrderInfoApiResponse>(
      `/b2bwebapi/${version}/orders/${externalOrderId}/complete`,
      {
        params: options?.params,
        headers: options?.headers,
      }
    );
  }

  /**
   * Validate create order request
   */
  private validateCreateOrderRequest(order: CreateOrderRequest): void {
    if (!order) {
      throw new ValidationError('Order data is required');
    }

    if (!Array.isArray(order.orderRows) || order.orderRows.length === 0) {
      throw new ValidationError('orderRows must be a non-empty array');
    }

    for (const row of order.orderRows) {
      if (!row.productId || typeof row.productId !== 'string') {
        throw new ValidationError('Each orderRow must have a non-empty productId');
      }

      if (typeof row.quantity !== 'number' || row.quantity <= 0) {
        throw new ValidationError('Each orderRow must have a quantity greater than 0');
      }
    }
  }

  /**
   * Debug logging
   */
  private debug(...args: any[]): void {
    if (this.config.debug) {
      console.log('[OrdersApi]', ...args);
    }
  }
}
