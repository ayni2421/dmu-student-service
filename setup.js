#!/usr/bin/env node

/**
 * DMU Service Hub Setup Script
 * This script helps set up the development environment
 */

import { execSync } from 'child_process';
import { existsSync, copyFileSync } from 'fs';
import { join } from 'path';

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function runCommand(command, cwd = process.cwd()) {
  try {
    execSync(command, { cwd, stdio: 'inherit' });
    return true;
  } catch (error) {
    log(`Error running command: ${command}`, 'red');
    return false;
  }
}

function setupEnvironmentFiles() {
  log('\n📝 Setting up environment files...', 'blue');
  
  // Backend .env
  const backendEnvPath = join(process.cwd(), 'backend', '.env');
  const backendEnvExamplePath = join(process.cwd(), 'backend', '.env.example');
  
  if (!existsSync(backendEnvPath) && existsSync(backendEnvExamplePath)) {
    copyFileSync(backendEnvExamplePath, backendEnvPath);
    log('✅ Created backend/.env from template', 'green');
    log('⚠️  Please edit backend/.env with your database credentials', 'yellow');
  }
  
  // Frontend .env
  const frontendEnvPath = join(process.cwd(), 'frontend', '.env');
  const frontendEnvExamplePath = join(process.cwd(), 'frontend', '.env.example');
  
  if (!existsSync(frontendEnvPath) && existsSync(frontendEnvExamplePath)) {
    copyFileSync(frontendEnvExamplePath, frontendEnvPath);
    log('✅ Created frontend/.env from template', 'green');
  }
}

function installDependencies() {
  log('\n📦 Installing dependencies...', 'blue');
  
  // Backend dependencies
  log('Installing backend dependencies...', 'yellow');
  if (!runCommand('npm install', join(process.cwd(), 'backend'))) {
    log('❌ Failed to install backend dependencies', 'red');
    return false;
  }
  
  // Frontend dependencies
  log('Installing frontend dependencies...', 'yellow');
  if (!runCommand('npm install', join(process.cwd(), 'frontend'))) {
    log('❌ Failed to install frontend dependencies', 'red');
    return false;
  }
  
  log('✅ All dependencies installed successfully', 'green');
  return true;
}

function displayInstructions() {
  log('\n🎉 Setup completed successfully!', 'green');
  log('\n📋 Next steps:', 'blue');
  log('1. Set up your PostgreSQL database:', 'yellow');
  log('   - Create a database named "dmu_portal"');
  log('   - Update backend/.env with your database credentials');
  log('');
  log('2. Configure email settings in backend/.env:', 'yellow');
  log('   - Add your email provider settings');
  log('   - Get app password for Gmail if using Gmail');
  log('');
  log('3. Start the development servers:', 'yellow');
  log('   Backend:  cd backend && npm run dev');
  log('   Frontend: cd frontend && npm run dev');
  log('');
  log('4. Access the application:', 'yellow');
  log('   Frontend: http://localhost:5175');
  log('   Backend:  http://localhost:5003');
  log('');
  log('📚 For more information, check README.md', 'blue');
}

async function main() {
  log('🚀 DMU Service Hub Setup', 'blue');
  log('========================', 'blue');
  
  // Check if we're in the right directory
  if (!existsSync('backend') || !existsSync('frontend')) {
    log('❌ Please run this script from the project root directory', 'red');
    process.exit(1);
  }
  
  // Setup environment files
  setupEnvironmentFiles();
  
  // Install dependencies
  if (!installDependencies()) {
    log('❌ Setup failed during dependency installation', 'red');
    process.exit(1);
  }
  
  // Display final instructions
  displayInstructions();
}

main().catch(error => {
  log(`❌ Setup failed: ${error.message}`, 'red');
  process.exit(1);
});