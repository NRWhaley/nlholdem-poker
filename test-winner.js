// Test winner determination logic
const Card = require('./src/game/Card');
const PokerGame = require('./src/game/PokerGame');

console.log('=== Testing Winner Determination ===\n');

// Create a game with 3 players
const playerConfigs = [
  { name: 'Player 1', playerType: 'human' },
  { name: 'Player 2', playerType: 'human' },
  { name: 'Player 3', playerType: 'human' }
];

const config = {
  gameMode: 'cash',
  startingStack: 1000,
  numPlayers: 3,
  players: playerConfigs,
  levelUpInterval: 20,
  startingLevel: 0
};

const game = new PokerGame(config);

console.log('Test 1: Three players with different hand strengths');
console.log('Setting up specific hands...\n');

// Set specific cards for testing
// Player 1: Pair of Aces (strong)
game.players[0].cards = [Card.create('As'), Card.create('Ah')];
// Player 2: Pair of Kings (medium)
game.players[1].cards = [Card.create('Ks'), Card.create('Kh')];
// Player 3: Pair of Queens (weak)
game.players[2].cards = [Card.create('Qs'), Card.create('Qh')];

// Community cards: 2, 3, 4, 5, 7 (no help to anyone)
game.communityCards = [
  Card.create('2d'),
  Card.create('3c'),
  Card.create('4d'),
  Card.create('5c'),
  Card.create('7s')
];

// All players stay in (no folds)
game.players.forEach(p => p.folded = false);

// Set pot
game.pot = 300;

// Record initial stacks
const initialStacks = game.players.map(p => ({ name: p.name, stack: p.stack }));
console.log('Initial stacks:');
initialStacks.forEach(s => console.log(`  ${s.name}: $${s.stack}`));

console.log('\nPlayer hands:');
console.log(`  Player 1: ${game.players[0].cards.map(c => c.toString()).join(' ')} (Pair of Aces)`);
console.log(`  Player 2: ${game.players[1].cards.map(c => c.toString()).join(' ')} (Pair of Kings)`);
console.log(`  Player 3: ${game.players[2].cards.map(c => c.toString()).join(' ')} (Pair of Queens)`);
console.log(`\nCommunity: ${game.communityCards.map(c => c.toString()).join(' ')}`);

// Determine winner
game.determineWinner();

console.log('\n--- Results ---');
console.log(`Winning hand type: ${game.winningHandName}`);
console.log(`Number of winners: ${game.winners.length}`);
console.log(`Winner(s): ${game.winners.map(w => w.name).join(', ')}`);

console.log('\nFinal stacks:');
game.players.forEach(p => {
  const initial = initialStacks.find(s => s.name === p.name).stack;
  const gained = p.stack - initial;
  console.log(`  ${p.name}: $${p.stack} (${gained >= 0 ? '+' : ''}${gained})`);
});

// Verify
console.assert(game.winners.length === 1, 'Should have exactly 1 winner');
console.assert(game.winners[0].name === 'Player 1', 'Player 1 should win with Aces');
console.assert(game.winners[0].stack === 1300, 'Winner should have gained $300');
console.log('\n✓ Test passed: Highest hand wins\n');

// Test 2: Tie scenario
console.log('Test 2: Two players with identical hands (tie)');

const config2 = {
  gameMode: 'cash',
  startingStack: 1000,
  numPlayers: 3,
  players: playerConfigs,
  levelUpInterval: 20,
  startingLevel: 0
};

const game2 = new PokerGame(config2);

// Player 1 and 2: Both have Ace-King
game2.players[0].cards = [Card.create('As'), Card.create('Ks')];
game2.players[1].cards = [Card.create('Ah'), Card.create('Kh')];
// Player 3: Lower cards
game2.players[2].cards = [Card.create('2s'), Card.create('3h')];

// Community cards make a straight for players with A-K
game2.communityCards = [
  Card.create('Qd'),
  Card.create('Jc'),
  Card.create('Td'),
  Card.create('9c'),
  Card.create('8s')
];

game2.players.forEach(p => p.folded = false);
game2.pot = 600;

const initialStacks2 = game2.players.map(p => ({ name: p.name, stack: p.stack }));

console.log('Initial stacks:');
initialStacks2.forEach(s => console.log(`  ${s.name}: $${s.stack}`));

console.log('\nPlayer hands:');
console.log(`  Player 1: ${game2.players[0].cards.map(c => c.toString()).join(' ')}`);
console.log(`  Player 2: ${game2.players[1].cards.map(c => c.toString()).join(' ')}`);
console.log(`  Player 3: ${game2.players[2].cards.map(c => c.toString()).join(' ')}`);
console.log(`\nCommunity: ${game2.communityCards.map(c => c.toString()).join(' ')}`);

game2.determineWinner();

console.log('\n--- Results ---');
console.log(`Winning hand type: ${game2.winningHandName}`);
console.log(`Number of winners: ${game2.winners.length}`);
console.log(`Winner(s): ${game2.winners.map(w => w.name).join(', ')}`);

console.log('\nFinal stacks:');
game2.players.forEach(p => {
  const initial = initialStacks2.find(s => s.name === p.name).stack;
  const gained = p.stack - initial;
  console.log(`  ${p.name}: $${p.stack} (${gained >= 0 ? '+' : ''}${gained})`);
});

console.assert(game2.winners.length === 2, 'Should have 2 winners in a tie');
console.assert(game2.winners[0].stack === 1300, 'Each winner should get $300 (half pot)');
console.assert(game2.winners[1].stack === 1300, 'Each winner should get $300 (half pot)');
console.log('\n✓ Test passed: Pot splits on tie\n');

console.log('=== All Winner Determination Tests Passed! ===');
