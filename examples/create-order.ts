import { AmilonClient, ValidationError } from '../src';

const client = new AmilonClient({
  ssoURL: 'https://b2bstg-sso.amilon.eu',
  baseURL: 'https://b2bstg-webapi.amilon.eu',
  auth: {
    clientId: process.env.AMILON_CLIENT_ID || 'your-client-id',
    clientSecret: process.env.AMILON_CLIENT_SECRET || 'your-client-secret',
    username: process.env.AMILON_USERNAME || 'your-username',
    password: process.env.AMILON_PASSWORD || 'your-password',
  },
  version: '1',
  culture: 'it-IT',
  debug: true,
});

async function createOrderExample() {
  try {
    console.log('🛒 Create Order Example\n');

    const contractId = 'your-contract-id';

    console.log('📦 Step 1: Fetching products...');
    const products = await client.contracts.getProducts(contractId);

    if (products.length === 0) {
      console.log('❌ No products found in contract');
      return;
    }

    console.log(`✅ Found ${products.length} products`);
    products.slice(0, 3).forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.name} (${product.id}) - ${product.price} ${product.currency}`);
    });

    console.log('\n🛍️  Step 2: Creating order...');

    const order = await client.orders.create(contractId, {
      externalOrderId: 'MY-ORDER-123',
      orderRows: [
        { productId: products[0].id, quantity: 2 },
        ...(products.length > 1 ? [{ productId: products[1].id, quantity: 1 }] : []),
      ],
    });

    console.log('\n✅ Order created successfully!');
    console.log('Order:', order);

    console.log('\n📋 Step 3: Fetching created order...');
    const fetchedOrder = await client.orders.getById(order.externalOrderId);
    console.log('✅ Order details:', fetchedOrder);

    console.log('\n🎉 Order flow completed!');
  } catch (error) {
    if (error instanceof ValidationError) {
      console.error('❌ Validation error:', error.message);
    } else {
      console.error('❌ Error creating order:', error);
    }
  }
}

async function createOrderWithValidation() {
  try {
    console.log('\n🔍 Create Order with Validation\n');

    const contractId = 'CONTRACT-123';
    const orderData = {
      externalOrderId: 'MY-ORDER-456',
      orderRows: [
        { productId: 'PROD-1', quantity: 2 },
        { productId: 'PROD-2', quantity: 1 },
      ],
    };

    if (!orderData.orderRows || orderData.orderRows.length === 0) {
      throw new ValidationError('At least one product is required');
    }

    for (const row of orderData.orderRows) {
      if (!row.productId) {
        throw new ValidationError('Product ID is required');
      }
      if (row.quantity <= 0) {
        throw new ValidationError('Quantity must be greater than 0');
      }
    }

    console.log('✅ Validation passed');
    console.log('📤 Creating order...');

    const order = await client.orders.create(contractId, orderData);
    console.log('✅ Order created:', order.externalOrderId);
  } catch (error) {
    if (error instanceof ValidationError) {
      console.error('❌ Validation failed:', error.message);
    } else {
      console.error('❌ Error:', error);
    }
  }
}

async function main() {
  await createOrderExample();
  console.log('\n' + '='.repeat(60) + '\n');
  await createOrderWithValidation();
}

main();
