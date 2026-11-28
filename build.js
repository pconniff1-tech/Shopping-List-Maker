#!/usr/bin/env node

// Load environment variables from .env file
// dotenv is already loaded via -r dotenv/config in the npm script

const { execSync } = require('child_process');

console.log('Building and publishing release...');

try {
  // Run electron-builder with the GH_TOKEN from .env
  execSync('electron-builder --publish always', {
    stdio: 'inherit',
    env: process.env
  });
  console.log('\n✅ Build and publish completed successfully!');
} catch (error) {
  console.error('\n❌ Build failed:', error.message);
  process.exit(1);
}
