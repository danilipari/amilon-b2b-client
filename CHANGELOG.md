# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-10-10

### Added
- Initial release of Amilon B2B API Client
- TypeScript SDK with full type safety
- OAuth2 authentication with JWT Bearer tokens
- Automatic token refresh
- Retry logic with exponential backoff
- Comprehensive error handling with custom error types
- Support for Contracts API endpoints
- Support for Orders API endpoints
- Support for Retailers API endpoints
- Multi-language support via culture parameter
- Debug mode for development
- Complete documentation (README, ARCHITECTURE)
- Usage examples for common scenarios
- Dual build output (ESM + CommonJS)
- Browser and Node.js support

### Features
- **ContractsApi**: Get contracts, products, and product details
- **OrdersApi**: Create orders, fetch orders, get order details
- **RetailersApi**: Get retailer information
- **AuthManager**: Automatic JWT token lifecycle management
- **HttpClient**: Axios-based HTTP client with interceptors
- **Error Handling**: Custom error classes for different error types
- **Type Generation**: Auto-generate TypeScript types from OpenAPI spec

[1.0.0]: https://github.com/yourusername/amilon-b2b-client/releases/tag/v1.0.0
