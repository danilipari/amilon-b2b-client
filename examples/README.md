# Examples

This directory contains usage examples for the Amilon B2B Client SDK.

## Running Examples

Before running examples, make sure you have:

1. Installed dependencies:
   ```bash
   npm install
   ```

2. Created a `.env` file with your credentials:
   ```bash
   cp .env.example .env
   # Edit .env with your credentials
   ```

3. Built the project:
   ```bash
   npm run build
   ```

## Available Examples

### 1. Basic Usage (`basic-usage.ts`)
Simple example showing basic SDK usage:
- Fetching contracts
- Getting contract details
- Fetching products
- Getting retailer info
- Listing orders

```bash
npx tsx examples/basic-usage.ts
```

### 2. Advanced Configuration (`advanced-config.ts`)
Demonstrates advanced configuration options:
- Custom configuration
- Manual token refresh
- Multi-language support
- Custom parameters
- Token invalidation

```bash
npx tsx examples/advanced-config.ts
```

### 3. Error Handling (`error-handling.ts`)
Shows proper error handling with custom error types:
- Configuration errors
- Validation errors
- Authentication errors
- Not found errors
- Rate limit errors
- Server errors
- Network errors

```bash
npx tsx examples/error-handling.ts
```

### 4. Create Order (`create-order.ts`)
Complete order creation flow:
- Fetch contracts
- Get products
- Create order
- Validate order data
- Fetch created order

```bash
npx tsx examples/create-order.ts
```

## Configuration

All examples can be configured using environment variables. See `.env.example` for available options:

- `AMILON_BASE_URL` - API base URL
- `AMILON_CLIENT_ID` - OAuth2 client ID
- `AMILON_CLIENT_SECRET` - OAuth2 client secret
- `AMILON_CULTURE` - Default culture (it-IT, en-US, etc.)
- `AMILON_DEBUG` - Enable debug logging

## Notes

- Examples use TypeScript with `tsx` for direct execution
- Make sure your credentials are valid before running examples
- Some examples may fail if your account doesn't have the required permissions
- Debug mode is enabled by default in examples to show request/response details
