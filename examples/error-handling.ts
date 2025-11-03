/**
 * Error Handling Example
 * Demonstrates proper error handling with custom error types
 */

import {
  AmilonClient,
  AuthenticationError,
  ValidationError,
  NotFoundError,
  RateLimitError,
  ServerError,
  NetworkError,
  ConfigurationError,
} from '../src';

const client = new AmilonClient({
  baseURL: 'https://b2bstg-webapi.amilon.eu/B2BWebApi',
  auth: {
    clientId: 'your-client-id',
    clientSecret: 'your-client-secret',
  },
  debug: true,
});

async function demonstrateErrorHandling() {
  console.log('🎯 Error Handling Demo\n');

  // 1. Configuration error
  try {
    console.log('❌ Testing configuration error...');
    // @ts-expect-error - Intentional error for demo
    const badClient = new AmilonClient({
      baseURL: 'https://example.com',
      // Missing auth config
    });
  } catch (error) {
    if (error instanceof ConfigurationError) {
      console.log('✅ Caught ConfigurationError:', error.message);
    }
  }

  // 2. Validation error
  try {
    console.log('\n❌ Testing validation error...');
    // @ts-expect-error - Intentional error for demo
    await client.contracts.getById(''); // Empty ID
  } catch (error) {
    if (error instanceof ValidationError) {
      console.log('✅ Caught ValidationError:', error.message);
      console.log('   Error code:', error.code);
      console.log('   Status code:', error.statusCode);
    }
  }

  // 3. Not found error
  try {
    console.log('\n❌ Testing not found error...');
    await client.contracts.getById('NON_EXISTENT_ID');
  } catch (error) {
    if (error instanceof NotFoundError) {
      console.log('✅ Caught NotFoundError:', error.message);
      console.log('   Error code:', error.code);
      console.log('   Status code:', error.statusCode);
    }
  }

  // 4. Authentication error
  try {
    console.log('\n❌ Testing authentication error...');
    const badAuthClient = new AmilonClient({
      baseURL: 'https://b2bstg-webapi.amilon.eu/B2BWebApi',
      auth: {
        clientId: 'invalid-client-id',
        clientSecret: 'invalid-secret',
      },
    });
    await badAuthClient.contracts.getAll();
  } catch (error) {
    if (error instanceof AuthenticationError) {
      console.log('✅ Caught AuthenticationError:', error.message);
      console.log('   Error code:', error.code);
      console.log('   Status code:', error.statusCode);
    }
  }

  // 5. Rate limit error handling
  try {
    console.log('\n❌ Testing rate limit error...');
    // This would happen if you exceed API rate limits
    // await client.contracts.getAll();
    console.log('ℹ️  Rate limit errors include retryAfter property');
  } catch (error) {
    if (error instanceof RateLimitError) {
      console.log('✅ Caught RateLimitError:', error.message);
      console.log('   Retry after:', error.retryAfter, 'seconds');

      // Wait before retrying
      if (error.retryAfter) {
        console.log(`   Waiting ${error.retryAfter} seconds before retry...`);
        await new Promise(resolve => setTimeout(resolve, error.retryAfter! * 1000));
      }
    }
  }

  // 6. Comprehensive error handling
  console.log('\n📋 Comprehensive error handling example:');
  try {
    const contracts = await client.contracts.getAll();
    console.log(`✅ Success! Found ${contracts.length} contracts`);
  } catch (error) {
    // Handle specific error types
    if (error instanceof ValidationError) {
      console.error('Validation failed:', error.message);
      console.error('Please check your input parameters');
    } else if (error instanceof AuthenticationError) {
      console.error('Authentication failed:', error.message);
      console.error('Please check your credentials');
    } else if (error instanceof NotFoundError) {
      console.error('Resource not found:', error.message);
      console.error('The requested resource does not exist');
    } else if (error instanceof RateLimitError) {
      console.error('Rate limit exceeded:', error.message);
      console.error('Please wait before retrying');
      if (error.retryAfter) {
        console.error(`Retry after: ${error.retryAfter} seconds`);
      }
    } else if (error instanceof ServerError) {
      console.error('Server error:', error.message);
      console.error('The server encountered an error');
    } else if (error instanceof NetworkError) {
      console.error('Network error:', error.message);
      console.error('Please check your internet connection');
    } else {
      console.error('Unknown error:', error);
    }

    // Access error details
    if (error instanceof Error) {
      console.error('\nError details:');
      console.error('  Name:', error.name);
      console.error('  Message:', error.message);

      // @ts-ignore - Custom error properties
      if (error.code) console.error('  Code:', error.code);
      // @ts-ignore
      if (error.statusCode) console.error('  Status Code:', error.statusCode);
      // @ts-ignore
      if (error.context) console.error('  Context:', error.context);
    }
  }

  console.log('\n✅ Error handling demo completed!');
}

// Run demo
demonstrateErrorHandling();
