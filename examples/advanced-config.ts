/**
 * Advanced Configuration Example
 * Shows advanced configuration options and features
 */

import { AmilonClient } from '../src';

// Advanced configuration with all options
const client = new AmilonClient({
  baseURL: 'https://b2bstg-webapi.amilon.eu/B2BWebApi',

  // Authentication
  auth: {
    clientId: process.env.AMILON_CLIENT_ID || 'your-client-id',
    clientSecret: process.env.AMILON_CLIENT_SECRET || 'your-client-secret',
    grantType: 'client_credentials', // or 'password'
    tokenEndpoint: '/token', // Custom token endpoint
  },

  // Default locale
  culture: 'it-IT',

  // Request timeout (30 seconds)
  timeout: 30000,

  // Retry configuration
  retries: 3,
  retryableStatuses: [429, 500, 502, 503, 504],

  // Debug mode
  debug: true,

  // Custom headers
  headers: {
    'X-Custom-Header': 'custom-value',
  },

  // Callbacks
  onTokenRefresh: (token) => {
    console.log('🔄 Token refreshed:', token.substring(0, 20) + '...');
    // You can save the token to storage here
  },

  onError: (error) => {
    console.error('❌ Error occurred:', error.message);
    // You can log to external service here
  },
});

async function demonstrateAdvancedFeatures() {
  try {
    console.log('🎯 Advanced Configuration Demo\n');

    // 1. Manual token refresh
    console.log('🔑 Manually refreshing token...');
    await client.refreshToken();
    console.log('Token expiry:', client.getTokenExpiry());

    // 2. Request with custom culture
    console.log('\n🌍 Fetching contracts in English...');
    const contractsEN = await client.contracts.getAll({ culture: 'en-US' });
    console.log(`Found ${contractsEN.length} contracts (en-US)`);

    console.log('\n🌍 Fetching contracts in Italian...');
    const contractsIT = await client.contracts.getAll({ culture: 'it-IT' });
    console.log(`Found ${contractsIT.length} contracts (it-IT)`);

    // 3. Request with custom parameters
    console.log('\n⚙️ Request with custom parameters...');
    const retailer = await client.retailers.getInfo({
      params: {
        includeDetails: true,
      },
    });
    console.log('Retailer info:', retailer);

    // 4. Check configuration
    console.log('\n📋 Current configuration:');
    const config = client.getConfig();
    console.log('Base URL:', config.baseURL);
    console.log('Culture:', config.culture);
    console.log('Timeout:', config.timeout);
    console.log('Retries:', config.retries);
    console.log('Debug:', client.isDebugEnabled());

    // 5. Invalidate token (force refresh on next request)
    console.log('\n🚫 Invalidating token...');
    client.invalidateToken();
    console.log('Token expiry after invalidation:', client.getTokenExpiry());

    // 6. Next request will fetch a new token
    console.log('\n🔄 Making request (will auto-refresh token)...');
    const contracts = await client.contracts.getAll();
    console.log(`Found ${contracts.length} contracts`);
    console.log('New token expiry:', client.getTokenExpiry());

    console.log('\n✅ Advanced demo completed!');
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

// Run demo
demonstrateAdvancedFeatures();
