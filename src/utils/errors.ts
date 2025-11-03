/**
 * Custom error classes for Amilon B2B Client
 */

/**
 * Base error class for all Amilon client errors
 */
export class AmilonClientError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode?: number,
    public readonly context?: any
  ) {
    super(message);
    this.name = 'AmilonClientError';
    Object.setPrototypeOf(this, AmilonClientError.prototype);
  }
}

/**
 * Authentication/Authorization errors (401, 403)
 */
export class AuthenticationError extends AmilonClientError {
  constructor(message: string, context?: any) {
    super(message, 'AUTHENTICATION_ERROR', 401, context);
    this.name = 'AuthenticationError';
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}

/**
 * Validation errors (400)
 */
export class ValidationError extends AmilonClientError {
  constructor(message: string, context?: any) {
    super(message, 'VALIDATION_ERROR', 400, context);
    this.name = 'ValidationError';
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/**
 * Not found errors (404)
 */
export class NotFoundError extends AmilonClientError {
  constructor(message: string, context?: any) {
    super(message, 'NOT_FOUND_ERROR', 404, context);
    this.name = 'NotFoundError';
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

/**
 * Rate limit errors (429)
 */
export class RateLimitError extends AmilonClientError {
  constructor(message: string, public readonly retryAfter?: number) {
    super(message, 'RATE_LIMIT_ERROR', 429, { retryAfter });
    this.name = 'RateLimitError';
    Object.setPrototypeOf(this, RateLimitError.prototype);
  }
}

/**
 * Server errors (5xx)
 */
export class ServerError extends AmilonClientError {
  constructor(message: string, statusCode: number, context?: any) {
    super(message, 'SERVER_ERROR', statusCode, context);
    this.name = 'ServerError';
    Object.setPrototypeOf(this, ServerError.prototype);
  }
}

/**
 * Network/Connection errors
 */
export class NetworkError extends AmilonClientError {
  constructor(message: string, context?: any) {
    super(message, 'NETWORK_ERROR', undefined, context);
    this.name = 'NetworkError';
    Object.setPrototypeOf(this, NetworkError.prototype);
  }
}

/**
 * Configuration errors
 */
export class ConfigurationError extends AmilonClientError {
  constructor(message: string, context?: any) {
    super(message, 'CONFIGURATION_ERROR', undefined, context);
    this.name = 'ConfigurationError';
    Object.setPrototypeOf(this, ConfigurationError.prototype);
  }
}

/**
 * Convert axios error to custom error type
 */
export function convertAxiosError(error: any): AmilonClientError {
  // Network errors (no response)
  if (!error.response) {
    return new NetworkError(
      error.message || 'Network error occurred',
      { originalError: error }
    );
  }

  const { status, data } = error.response;
  const message = data?.message || data?.error || error.message || 'Request failed';

  // Map status codes to error types
  switch (status) {
    case 400:
      return new ValidationError(message, data);
    case 401:
    case 403:
      return new AuthenticationError(message, data);
    case 404:
      return new NotFoundError(message, data);
    case 429:
      const retryAfter = parseInt(error.response.headers['retry-after']) || undefined;
      return new RateLimitError(message, retryAfter);
    case 500:
    case 502:
    case 503:
    case 504:
      return new ServerError(message, status, data);
    default:
      return new AmilonClientError(message, 'UNKNOWN_ERROR', status, data);
  }
}
