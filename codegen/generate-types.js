#!/usr/bin/env node

/**
 * Type Generation Script for Amilon B2B API
 *
 * This script fetches the OpenAPI specification from the Amilon B2B API
 * and generates TypeScript types for all models and endpoints.
 *
 * Usage:
 *   npm run types:generate
 *
 * Configuration:
 *   - SWAGGER_URL: The URL to fetch the OpenAPI spec from
 *   - OUTPUT_FILE: Where to write the generated types
 */

import openapiTS from 'openapi-typescript';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const SWAGGER_URL = 'https://b2bstg-webapi.amilon.eu/B2BWebApi/swagger/v1/swagger.json';
const OUTPUT_FILE = path.join(__dirname, '../src/generated/api-types.ts');

async function generateTypes() {
  console.log('🔄 Fetching OpenAPI specification...');
  console.log(`   Source: ${SWAGGER_URL}`);

  try {
    // Generate TypeScript types from OpenAPI spec
    const output = await openapiTS(SWAGGER_URL, {
      exportType: true,
      pathParamsAsTypes: false,
    });

    // Ensure output directory exists
    const outputDir = path.dirname(OUTPUT_FILE);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Write generated types to file
    fs.writeFileSync(OUTPUT_FILE, output);

    console.log('✅ Types generated successfully!');
    console.log(`   Output: ${OUTPUT_FILE}`);
    console.log('');
    console.log('💡 Tip: These types are auto-generated. Do not edit manually.');
    console.log('   Run "npm run types:generate" to regenerate when API changes.');
  } catch (error) {
    console.error('❌ Error generating types:', error.message);
    process.exit(1);
  }
}

generateTypes();
