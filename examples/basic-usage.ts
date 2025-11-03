import { AmilonClient } from '../src';

const client = new AmilonClient({
  ssoURL: 'https://b2bstg-sso.amilon.eu',
  baseURL: 'https://b2bstg-webapi.amilon.eu',
  auth: {
    clientId: 'your-client-id',
    clientSecret: 'your-client-secret',
    username: 'your-username',
    password: 'your-password',
  },
  version: '1',
  culture: 'it-IT',
  debug: true,
});

async function main() {
  try {
    console.log('🚀 Starting Amilon B2B Client Example\n');

    const contractId = 'your-contract-id';

    console.log('📋 Fetching contract details...');
    const contract = await client.contracts.getById(contractId);
    console.log('Contract:', contract);

    console.log('\n📦 Fetching products...');
    const products = await client.contracts.getProducts(contractId);
    console.log(`Found ${products.length} products`);

    if (products.length > 0) {
      console.log('First product:', products[0]);
    }

    console.log('\n🏪 Fetching retailer categories...');
    const categories = await client.retailers.getCategories();
    console.log('Categories:', categories);

    console.log('\n✅ Example completed successfully!');
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

main();
