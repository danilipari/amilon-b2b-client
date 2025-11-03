# Architettura Amilon B2B Client

Questo documento descrive l'architettura del SDK TypeScript per le API Amilon B2B, spiegando le scelte progettuali, il funzionamento interno e le best practices implementate.

## 📑 Indice

- [Panoramica](#panoramica)
- [Struttura del Progetto](#struttura-del-progetto)
- [Layer Architetturali](#layer-architetturali)
- [Flusso di Autenticazione](#flusso-di-autenticazione)
- [Gestione Errori](#gestione-errori)
- [Type Generation](#type-generation)
- [Build System](#build-system)
- [Design Patterns](#design-patterns)

## Panoramica

L'SDK è progettato seguendo principi di:

- **Type Safety**: TypeScript strict mode + types generati da OpenAPI
- **Separation of Concerns**: Ogni layer ha responsabilità specifiche
- **Dependency Injection**: Configurazione flessibile e testabile
- **Error Handling**: Gestione robusta degli errori con retry logic
- **Developer Experience**: API ergonomica e intuitiva

### Stack Tecnologico

```
┌─────────────────────────────────────┐
│         User Application            │
└─────────────────┬───────────────────┘
                  │
┌─────────────────▼───────────────────┐
│      AmilonClient (Facade)          │
│  ┌──────────┬──────────┬──────────┐ │
│  │Contracts │ Orders   │Retailers │ │
│  │   API    │   API    │   API    │ │
│  └────┬─────┴────┬─────┴────┬─────┘ │
└───────┼──────────┼──────────┼───────┘
        │          │          │
┌───────▼──────────▼──────────▼───────┐
│      HTTP Client Layer               │
│  (axios + interceptors + retry)      │
└───────┬──────────────────────────────┘
        │
┌───────▼──────────────────────────────┐
│    Authentication Manager             │
│   (JWT Token + Auto Refresh)          │
└───────┬──────────────────────────────┘
        │
┌───────▼──────────────────────────────┐
│      Amilon B2B REST API             │
│   (https://b2bstg-webapi.amilon.eu)  │
└──────────────────────────────────────┘
```

## Struttura del Progetto

```
amilon-b2b-client/
│
├── src/
│   ├── generated/              # Types auto-generati (NON MODIFICARE)
│   │   └── api-types.ts        # Types da OpenAPI spec
│   │
│   ├── client/                 # API Endpoint Implementations
│   │   ├── ContractsApi.ts     # Gestione contratti
│   │   ├── OrdersApi.ts        # Gestione ordini
│   │   └── RetailersApi.ts     # Gestione retailer
│   │
│   ├── auth/                   # Authentication Layer
│   │   └── AuthManager.ts      # JWT token management
│   │
│   ├── types/                  # Custom Types
│   │   ├── config.ts           # Configuration interfaces
│   │   └── errors.ts           # Error types
│   │
│   ├── utils/                  # Utilities
│   │   ├── http.ts             # HTTP client wrapper
│   │   ├── errors.ts           # Error handling utilities
│   │   └── retry.ts            # Retry logic
│   │
│   └── index.ts                # Public API exports
│
├── codegen/                    # Code Generation
│   └── generate-types.js       # Swagger → TypeScript types
│
├── examples/                   # Usage Examples
│   ├── basic-usage.ts
│   ├── advanced-config.ts
│   └── error-handling.ts
│
├── docs/                       # Documentation
│   └── ARCHITECTURE.md         # This file
│
├── tests/                      # Test Suite
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── package.json
├── tsconfig.json               # TypeScript configuration
├── tsup.config.ts              # Build configuration
└── README.md
```

## Layer Architetturali

### 1. Public API Layer (index.ts)

**Responsabilità:**
- Esporre la public API del package
- Esportare solo le interfacce pubbliche
- Nascondere implementazioni interne

```typescript
// src/index.ts
export { AmilonClient } from './client/AmilonClient';
export type { AmilonClientConfig } from './types/config';
export type { ContractInfoApiResponse, OrderInfoApiResponse } from './generated/api-types';
// ... altri exports pubblici
```

### 2. Client Layer (client/)

**Responsabilità:**
- Implementare gli endpoint API
- Fornire API ergonomica e type-safe
- Validare parametri
- Trasformare richieste/risposte

**Pattern:** Facade Pattern + Dependency Injection

```typescript
// src/client/ContractsApi.ts
export class ContractsApi {
  constructor(
    private http: HttpClient,
    private config: AmilonClientConfig
  ) {}

  async getAll(options?: { culture?: string }): Promise<ContractInfoApiResponse[]> {
    const culture = options?.culture || this.config.culture || 'it-IT';

    return this.http.get('/contracts', {
      params: { culture }
    });
  }

  async getById(contractId: string): Promise<ContractInfoApiResponse> {
    if (!contractId) {
      throw new ValidationError('contractId is required');
    }

    return this.http.get(`/contracts/${contractId}`);
  }
}
```

### 3. HTTP Layer (utils/http.ts)

**Responsabilità:**
- Wrappare axios con configurazione custom
- Aggiungere interceptors per auth
- Implementare retry logic
- Gestire timeout e errori di rete

```typescript
// src/utils/http.ts
export class HttpClient {
  private axios: AxiosInstance;

  constructor(
    private config: AmilonClientConfig,
    private authManager: AuthManager
  ) {
    this.axios = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout || 30000,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor: aggiungi token JWT
    this.axios.interceptors.request.use(
      async (config) => {
        const token = await this.authManager.getToken();
        config.headers.Authorization = `Bearer ${token}`;
        return config;
      }
    );

    // Response interceptor: gestisci 401 (refresh token)
    this.axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await this.authManager.refreshToken();
          return this.axios.request(error.config);
        }
        throw this.handleError(error);
      }
    );
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axios.get<T>(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axios.post<T>(url, data, config);
    return response.data;
  }
}
```

### 4. Authentication Layer (auth/AuthManager.ts)

**Responsabilità:**
- Gestire JWT token lifecycle
- Implementare token refresh automatico
- Cachare token validi
- Gestire OAuth2 flow

```typescript
// src/auth/AuthManager.ts
export class AuthManager {
  private token: string | null = null;
  private tokenExpiry: Date | null = null;

  constructor(private config: AuthConfig) {}

  async getToken(): Promise<string> {
    // Se token esiste ed è valido, ritornalo
    if (this.token && this.isTokenValid()) {
      return this.token;
    }

    // Altrimenti richiedi nuovo token
    return this.refreshToken();
  }

  async refreshToken(): Promise<string> {
    const response = await axios.post(`${this.config.baseURL}/token`, {
      grant_type: 'client_credentials',
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
    });

    this.token = response.data.access_token;
    this.tokenExpiry = new Date(Date.now() + response.data.expires_in * 1000);

    // Callback opzionale
    this.config.onTokenRefresh?.(this.token);

    return this.token;
  }

  private isTokenValid(): boolean {
    if (!this.tokenExpiry) return false;
    // Considera token scaduto 5 minuti prima della scadenza effettiva
    return this.tokenExpiry.getTime() > Date.now() + 5 * 60 * 1000;
  }
}
```

## Flusso di Autenticazione

### Sequenza di una chiamata API

```
User Code
    │
    ├─▶ client.contracts.getAll()
    │       │
    │       ├─▶ ContractsApi.getAll()
    │       │       │
    │       │       ├─▶ HttpClient.get('/contracts')
    │       │       │       │
    │       │       │       ├─▶ Request Interceptor
    │       │       │       │       │
    │       │       │       │       ├─▶ AuthManager.getToken()
    │       │       │       │       │       │
    │       │       │       │       │       ├─▶ Token valido? → Ritorna token
    │       │       │       │       │       │
    │       │       │       │       │       └─▶ Token scaduto? → refreshToken()
    │       │       │       │       │
    │       │       │       │       └─▶ Aggiungi: Authorization: Bearer {token}
    │       │       │       │
    │       │       │       ├─▶ Axios Request → Amilon API
    │       │       │       │
    │       │       │       ├─▶ Response (200 OK)
    │       │       │       │
    │       │       │       └─▶ Response Interceptor
    │       │       │               │
    │       │       │               ├─▶ Status 401? → refreshToken() + retry
    │       │       │               │
    │       │       │               └─▶ Return data
    │       │       │
    │       │       └─▶ Return typed response
    │       │
    │       └─▶ Return ContractInfoApiResponse[]
    │
    └─▶ User riceve dati type-safe
```

### OAuth2 Flow

```
┌─────────┐                 ┌──────────────┐                ┌──────────┐
│  Client │                 │ AuthManager  │                │ Amilon   │
│   SDK   │                 │              │                │   API    │
└────┬────┘                 └──────┬───────┘                └────┬─────┘
     │                             │                             │
     │ 1. client.contracts.getAll()│                             │
     ├────────────────────────────▶│                             │
     │                             │                             │
     │                          2. getToken()                    │
     │                             │                             │
     │                          3. Token in cache?               │
     │                             ├─ YES ─▶ Return cached       │
     │                             │                             │
     │                             ├─ NO ──▶ 4. POST /token      │
     │                             ├───────────────────────────▶ │
     │                             │                             │
     │                             │   5. {access_token, ...}    │
     │                             │ ◀───────────────────────────┤
     │                             │                             │
     │                          6. Cache token + expiry          │
     │                             │                             │
     │    7. Return token          │                             │
     │ ◀───────────────────────────┤                             │
     │                             │                             │
     │ 8. GET /contracts + Bearer token                          │
     ├─────────────────────────────────────────────────────────▶ │
     │                             │                             │
     │                             │      9. Response data       │
     │ ◀─────────────────────────────────────────────────────────┤
     │                             │                             │
```

## Gestione Errori

### Gerarchia Errori Custom

```typescript
// src/utils/errors.ts

export class AmilonClientError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public context?: any
  ) {
    super(message);
    this.name = 'AmilonClientError';
  }
}

export class AuthenticationError extends AmilonClientError {
  constructor(message: string, context?: any) {
    super(message, 'AUTHENTICATION_ERROR', 401, context);
    this.name = 'AuthenticationError';
  }
}

export class ValidationError extends AmilonClientError {
  constructor(message: string, context?: any) {
    super(message, 'VALIDATION_ERROR', 400, context);
    this.name = 'ValidationError';
  }
}

export class NetworkError extends AmilonClientError {
  constructor(message: string, context?: any) {
    super(message, 'NETWORK_ERROR', undefined, context);
    this.name = 'NetworkError';
  }
}

export class RateLimitError extends AmilonClientError {
  constructor(message: string, retryAfter?: number) {
    super(message, 'RATE_LIMIT_ERROR', 429, { retryAfter });
    this.name = 'RateLimitError';
  }
}
```

### Retry Logic

```typescript
// src/utils/retry.ts

export interface RetryConfig {
  maxRetries: number;
  retryDelay: number; // ms
  retryableStatuses: number[]; // [429, 500, 502, 503, 504]
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  config: RetryConfig
): Promise<T> {
  let lastError: Error;

  for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // Se non è retryable, fallisce subito
      if (!isRetryable(error, config.retryableStatuses)) {
        throw error;
      }

      // Se è l'ultimo tentativo, fallisce
      if (attempt === config.maxRetries) {
        throw error;
      }

      // Exponential backoff
      const delay = config.retryDelay * Math.pow(2, attempt);
      await sleep(delay);
    }
  }

  throw lastError!;
}
```

## Type Generation

### Processo di Generazione

1. **Fetch Swagger Spec**
   ```bash
   npm run types:generate
   ```

2. **openapi-typescript** converte JSON → TS types
   ```
   swagger.json → api-types.ts
   ```

3. **Types generati** sono pronti per l'uso
   ```typescript
   import type { ContractInfoApiResponse } from './generated/api-types';
   ```

### Vantaggi

- ✅ **Sincronizzazione automatica** con API spec
- ✅ **Type safety al 100%** su request/response
- ✅ **Autocomplete** nell'IDE
- ✅ **Refactoring sicuro**
- ✅ **Documentazione inline** (JSDoc da OpenAPI descriptions)

### Workflow

```
API Changes
    │
    ├─▶ Swagger spec aggiornato
    │
    ├─▶ npm run types:generate
    │
    ├─▶ api-types.ts rigenerato
    │
    ├─▶ TypeScript rileva breaking changes
    │
    └─▶ Fix codice + test
```

## Build System

### tsup Configuration

```typescript
// tsup.config.ts
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],      // CommonJS + ESM
  dts: true,                    // Genera .d.ts files
  splitting: false,             // No code splitting
  sourcemap: true,              // Source maps
  clean: true,                  // Pulisci dist/
  minify: false,                // No minification (per debugging)
  treeshake: true,              // Tree-shaking
});
```

### Output

```
dist/
├── index.js         # CommonJS (require)
├── index.mjs        # ESM (import)
├── index.d.ts       # TypeScript types
├── index.js.map     # Source map CJS
└── index.mjs.map    # Source map ESM
```

### Package.json Exports

```json
{
  "main": "./dist/index.js",
  "module": "./dist/index.mjs",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "require": "./dist/index.js",
      "import": "./dist/index.mjs",
      "types": "./dist/index.d.ts"
    }
  }
}
```

Supporta:
- ✅ CommonJS (Node.js legacy)
- ✅ ESM (Node.js modern + bundlers)
- ✅ TypeScript (types)
- ✅ Tree-shaking (solo con ESM)

## Design Patterns

### 1. Facade Pattern

```typescript
// AmilonClient espone API semplificata
class AmilonClient {
  contracts: ContractsApi;
  orders: OrdersApi;
  retailers: RetailersApi;
}
```

### 2. Dependency Injection

```typescript
// Configurazione iniettata nei componenti
constructor(
  private http: HttpClient,
  private config: AmilonClientConfig
) {}
```

### 3. Singleton (Token Cache)

```typescript
// AuthManager mantiene stato del token
private token: string | null = null;
```

### 4. Interceptor Pattern

```typescript
// axios interceptors per cross-cutting concerns
axios.interceptors.request.use(addAuthHeader);
axios.interceptors.response.use(handleErrors);
```

### 5. Strategy Pattern

```typescript
// Diverse strategie di retry
interface RetryStrategy {
  shouldRetry(error: Error, attempt: number): boolean;
  getDelay(attempt: number): number;
}
```

## Testing Strategy

### Unit Tests

```typescript
// tests/unit/ContractsApi.test.ts
describe('ContractsApi', () => {
  it('should fetch all contracts', async () => {
    const mockHttp = createMockHttpClient();
    const api = new ContractsApi(mockHttp, config);

    await api.getAll();

    expect(mockHttp.get).toHaveBeenCalledWith('/contracts', {
      params: { culture: 'it-IT' }
    });
  });
});
```

### Integration Tests

```typescript
// tests/integration/client.test.ts
describe('AmilonClient Integration', () => {
  it('should authenticate and fetch contracts', async () => {
    const client = new AmilonClient(testConfig);
    const contracts = await client.contracts.getAll();

    expect(contracts).toBeInstanceOf(Array);
  });
});
```

### E2E Tests

```typescript
// tests/e2e/full-flow.test.ts
describe('Full User Flow', () => {
  it('should create order from contract', async () => {
    const client = new AmilonClient(realConfig);

    const contracts = await client.contracts.getAll();
    const products = await client.contracts.getProducts(contracts[0].id);
    const order = await client.orders.create({
      contractId: contracts[0].id,
      products: [{ productId: products[0].id, quantity: 1 }]
    });

    expect(order.id).toBeDefined();
  });
});
```

## Best Practices

### 1. Type Safety

```typescript
// ✅ GOOD: Usa types generati
import type { ContractInfoApiResponse } from './generated/api-types';

async getById(id: string): Promise<ContractInfoApiResponse> {
  return this.http.get(`/contracts/${id}`);
}

// ❌ BAD: any types
async getById(id: string): Promise<any> {
  return this.http.get(`/contracts/${id}`);
}
```

### 2. Error Handling

```typescript
// ✅ GOOD: Specific error types
try {
  await client.contracts.getById(id);
} catch (error) {
  if (error instanceof ValidationError) {
    console.error('Invalid ID:', error.message);
  } else if (error instanceof AuthenticationError) {
    console.error('Auth failed:', error.message);
  }
}

// ❌ BAD: Generic catch
try {
  await client.contracts.getById(id);
} catch (error) {
  console.error('Something failed');
}
```

### 3. Configuration

```typescript
// ✅ GOOD: Validated config
const config = validateConfig({
  baseURL: process.env.AMILON_BASE_URL,
  auth: { ... }
});

// ❌ BAD: Unvalidated config
const config = {
  baseURL: process.env.AMILON_BASE_URL, // potrebbe essere undefined!
};
```

### 4. Async/Await

```typescript
// ✅ GOOD: async/await
async function example() {
  const contracts = await client.contracts.getAll();
  return contracts;
}

// ❌ BAD: Promises non gestite
function example() {
  return client.contracts.getAll(); // senza await
}
```

## Future Enhancements

- 🔄 **Caching Layer**: Cache LRU per risposte API
- 📊 **Metrics**: Telemetria e monitoring
- 🔌 **Plugins**: Sistema di plugin estensibile
- 🌐 **Offline Support**: Queue per richieste offline
- 🔐 **Advanced Auth**: Supporto per altri grant types OAuth2
- 📦 **Bundle Optimization**: Dynamic imports per lazy loading

---

**Versione:** 1.0.0
**Ultimo aggiornamento:** 2025-10-10
**Autore:** Dani Lipari
