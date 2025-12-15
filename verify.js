#!/usr/bin/env node

/**
 * NL Hold'em Poker Game - Installation Verification Script
 * 
 * This script verifies that all project files are in place and dependencies are installed
 */

const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
let allGood = true;

console.log('\n╔════════════════════════════════════════════════════════════╗');
console.log('║  NL Hold\'em Poker Game - Installation Verification      ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

// Check Node.js version
const nodeVersion = process.version;
console.log(`✓ Node.js version: ${nodeVersion}`);

// Check npm
try {
  const { execSync } = require('child_process');
  const npmVersion = execSync('npm --version').toString().trim();
  console.log(`✓ npm version: ${npmVersion}\n`);
} catch (e) {
  console.log('✗ npm not found\n');
  allGood = false;
}

// Project structure verification
const requiredDirs = [
  'src/main',
  'src/renderer',
  'src/game',
  'src/ai',
  '.github'
];

const requiredFiles = {
  // Root files
  'package.json': 'Project configuration',
  'test.js': 'Test suite',
  'README.md': 'Documentation',
  'QUICKSTART.md': 'Quick start guide',
  'DEV_REFERENCE.md': 'Developer reference',
  'PROJECT_SUMMARY.md': 'Project summary',
  
  // Main process
  'src/main/main.js': 'Electron main process',
  'src/main/preload.js': 'IPC preload script',
  
  // Game engine
  'src/game/Card.js': 'Card class',
  'src/game/Deck.js': 'Deck management',
  'src/game/Player.js': 'Player state',
  'src/game/HandEvaluator.js': 'Hand ranking engine',
  'src/game/BlindSchedule.js': 'Blind levels',
  'src/game/PokerGame.js': 'Main game engine',
  
  // AI
  'src/ai/BasicBot.js': 'Basic bot AI',
  'src/ai/MLBot.js': 'ML-based bot',
  
  // Renderer/UI
  'src/renderer/index.html': 'Game UI',
  'src/renderer/gameController.js': 'Game controller logic',
  'src/renderer/uiRenderer.js': 'UI renderer',
  'src/renderer/styles.css': 'Styling',
  
  // GitHub
  '.github/copilot-instructions.md': 'Development guidelines'
};

// Verify directories
console.log('Checking directories:');
requiredDirs.forEach(dir => {
  const fullPath = path.join(projectRoot, dir);
  if (fs.existsSync(fullPath)) {
    console.log(`  ✓ ${dir}`);
  } else {
    console.log(`  ✗ ${dir} - MISSING`);
    allGood = false;
  }
});

console.log('\nChecking files:');
const fileStatus = {};
Object.entries(requiredFiles).forEach(([file, description]) => {
  const fullPath = path.join(projectRoot, file);
  if (fs.existsSync(fullPath)) {
    const stats = fs.statSync(fullPath);
    const sizeKb = (stats.size / 1024).toFixed(1);
    console.log(`  ✓ ${file} (${sizeKb}KB) - ${description}`);
    fileStatus[file] = 'OK';
  } else {
    console.log(`  ✗ ${file} - MISSING - ${description}`);
    fileStatus[file] = 'MISSING';
    allGood = false;
  }
});

// Check dependencies
console.log('\nChecking dependencies:');
const packageJsonPath = path.join(projectRoot, 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
const requiredDeps = ['electron'];
const optionalDeps = ['@tensorflow/tfjs'];

requiredDeps.forEach(dep => {
  if (packageJson.devDependencies && packageJson.devDependencies[dep]) {
    console.log(`  ✓ ${dep}: ${packageJson.devDependencies[dep]}`);
  } else {
    console.log(`  ✗ ${dep} - NOT IN DEPENDENCIES`);
    allGood = false;
  }
});

optionalDeps.forEach(dep => {
  if (packageJson.dependencies && packageJson.dependencies[dep]) {
    console.log(`  ✓ ${dep} (optional): ${packageJson.dependencies[dep]}`);
  } else {
    console.log(`  ◆ ${dep} (optional) - not installed`);
  }
});

// Check node_modules
console.log('\nChecking node_modules:');
const nodeModulesPath = path.join(projectRoot, 'node_modules');
if (fs.existsSync(nodeModulesPath)) {
  const modules = fs.readdirSync(nodeModulesPath).filter(f => !f.startsWith('.')).length;
  console.log(`  ✓ node_modules exists with ${modules} packages installed`);
} else {
  console.log(`  ✗ node_modules not found - Run 'npm install'`);
  allGood = false;
}

// Summary
console.log('\n╔════════════════════════════════════════════════════════════╗');
if (allGood) {
  console.log('║         ✓ All checks passed! Ready to play!               ║');
  console.log('╠════════════════════════════════════════════════════════════╣');
  console.log('║  Next steps:                                              ║');
  console.log('║  1. Run: npm start                                        ║');
  console.log('║  2. Configure your game (players, stakes, mode)           ║');
  console.log('║  3. Start playing!                                        ║');
  console.log('║                                                            ║');
  console.log('║  For more info, see README.md or QUICKSTART.md            ║');
} else {
  console.log('║         ✗ Some checks failed                              ║');
  console.log('╠════════════════════════════════════════════════════════════╣');
  console.log('║  Run the following to fix:                                ║');
  console.log('║  npm install                                              ║');
  console.log('║                                                            ║');
  console.log('║  Then run verify script again:                            ║');
  console.log('║  node verify.js                                           ║');
}
console.log('╚════════════════════════════════════════════════════════════╝\n');

process.exit(allGood ? 0 : 1);
