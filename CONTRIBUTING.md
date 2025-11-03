# Contributing to Amilon B2B Client

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Getting Started

1. **Fork the repository**
   ```bash
   gh repo fork yourusername/amilon-b2b-client
   ```

2. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/amilon-b2b-client.git
   cd amilon-b2b-client
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development Workflow

### Building

```bash
# Build once
npm run build

# Watch mode (auto-rebuild on changes)
npm run dev
```

### Type Generation

Regenerate TypeScript types from OpenAPI spec:

```bash
npm run types:generate
```

### Testing

```bash
# Run tests
npm test

# Watch mode
npm run test:watch

# Type checking
npm run typecheck
```

### Code Style

- Follow existing code style
- Use TypeScript strict mode
- Write clear, descriptive variable names
- Add JSDoc comments for public APIs
- Keep functions small and focused

### Commit Messages

Follow conventional commits format:

```
type(scope): subject

body (optional)

footer (optional)
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `refactor`: Code refactoring
- `test`: Test additions/changes
- `chore`: Build process or tooling changes

Examples:
```
feat(orders): add support for order cancellation
fix(auth): handle token refresh race condition
docs(readme): update installation instructions
```

## Pull Request Process

1. **Update documentation** if needed
2. **Add tests** for new features
3. **Ensure all tests pass**
   ```bash
   npm test
   npm run typecheck
   npm run build
   ```
4. **Update CHANGELOG.md** with your changes
5. **Submit pull request** with clear description

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How has this been tested?

## Checklist
- [ ] Code follows project style
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] CHANGELOG.md updated
- [ ] All tests pass
```

## Project Structure

```
src/
├── auth/          # Authentication logic
├── client/        # API endpoint implementations
├── types/         # TypeScript type definitions
├── utils/         # Utility functions
└── index.ts       # Public exports

codegen/           # Code generation scripts
examples/          # Usage examples
docs/              # Documentation
```

## Adding New Features

### Adding a New API Endpoint

1. **Update API class** (e.g., `src/client/OrdersApi.ts`):
   ```typescript
   async newMethod(params: ParamsType): Promise<ResponseType> {
     return this.http.get('/endpoint', { params });
   }
   ```

2. **Add types** (will be auto-generated from OpenAPI):
   ```typescript
   export interface NewResponseType {
     // ...
   }
   ```

3. **Export from index.ts**:
   ```typescript
   export type { NewResponseType } from './client/OrdersApi';
   ```

4. **Add tests**:
   ```typescript
   describe('OrdersApi.newMethod', () => {
     it('should fetch data correctly', async () => {
       // test implementation
     });
   });
   ```

5. **Update documentation** in README.md

### Adding New Error Type

1. **Define error class** in `src/utils/errors.ts`:
   ```typescript
   export class NewErrorType extends AmilonClientError {
     constructor(message: string, context?: any) {
       super(message, 'NEW_ERROR_CODE', 400, context);
       this.name = 'NewErrorType';
     }
   }
   ```

2. **Export from index.ts**:
   ```typescript
   export { NewErrorType } from './utils/errors';
   ```

3. **Update error handling** in HttpClient if needed

4. **Add example** in `examples/error-handling.ts`

## Questions?

- Open an issue for bugs or feature requests
- Reach out via email: dani.lipari@example.com
- Check existing issues and pull requests first

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on the code, not the person
- Help others learn and grow

Thank you for contributing! 🎉
