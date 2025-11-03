/**
 * Amilon B2B API Client
 * TypeScript SDK for Amilon B2B API
 *
 * @packageDocumentation
 */

// Main client
export { AmilonClient } from './client/AmilonClient';

// API classes (for advanced usage)
export { ContractsApi } from './client/ContractsApi';
export { OrdersApi } from './client/OrdersApi';
export { RetailersApi } from './client/RetailersApi';

// Types
export type { AmilonClientConfig, AuthConfig, RequestOptions } from './types/config';

// Contracts API types
export type {
  ContractInfoApiResponse,
  ProductViewModel,
  ProductCompleteViewModel,
  RetailerInfo,
} from './client/ContractsApi';

// Orders API types
export type {
  OrderInfoApiResponse,
  OrderRow,
  CreateOrderRequest,
} from './client/OrdersApi';

// Retailers API types
export type {
  RetailerCategory,
} from './client/RetailersApi';

// Error classes
export {
  AmilonClientError,
  AuthenticationError,
  ValidationError,
  NotFoundError,
  RateLimitError,
  ServerError,
  NetworkError,
  ConfigurationError,
} from './utils/errors';

// Version
export const VERSION = '1.0.0';
