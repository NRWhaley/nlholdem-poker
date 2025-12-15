// Test script for poker game logic
const Card = require('./src/game/Card');
const Deck = require('./src/game/Deck');
const HandEvaluator = require('./src/game/HandEvaluator');
const PokerGame = require('./src/game/PokerGame');
const Player = require('./src/game/Player');
const BasicBot = require('./src/ai/BasicBot');

console.log('=== Starting Poker Game Logic Tests ===\n');

// Test 1: Card creation
console.log('Test 1: Card Creation');
const aceHearts = Card.create('Ah');
const kingHearts = Card.create('Kh');
console.log(`Created cards: ${aceHearts.toString()} and ${kingHearts.toString()}`);
console.assert(aceHearts.rank === 14 && aceHearts.suit === 0, 'Card creation failed');
console.log('✓ Card creation test passed\n');

// Test 2: Deck functionality
console.log('Test 2: Deck Functionality');
const deck = new Deck();
const cardsDrawn = deck.drawCards(5);
console.log(`Drew ${cardsDrawn.length} cards from deck`);
console.assert(cardsDrawn.length === 5, 'Deck draw failed');
console.assert(deck.cards.length === 47, 'Deck count wrong');
console.log('✓ Deck test passed\n');

// Test 3: Hand evaluation - High card
console.log('Test 3: Hand Evaluation - High Card');
const hand1 = [
  Card.create('As'),
  Card.create('Kd'),
  Card.create('Qc'),
  Card.create('Jh'),
  Card.create('9s'),
  Card.create('8d'),
  Card.create('7c')
];
const eval1 = HandEvaluator.evaluate(hand1);
console.log(`High card evaluation: ${eval1.name}`);
console.assert(eval1.name === 'High Card', 'High card evaluation failed');
console.log('✓ High card test passed\n');

// Test 4: Hand evaluation - Pair
console.log('Test 4: Hand Evaluation - Pair');
const hand2 = [
  Card.create('As'),
  Card.create('Ad'),
  Card.create('Kc'),
  Card.create('Qh'),
  Card.create('Js'),
  Card.create('9d'),
  Card.create('8c')
];
const eval2 = HandEvaluator.evaluate(hand2);
console.log(`Pair evaluation: ${eval2.name}`);
console.assert(eval2.name === 'Pair', 'Pair evaluation failed');
console.log('✓ Pair test passed\n');

// Test 5: Hand evaluation - Straight
console.log('Test 5: Hand Evaluation - Straight');
const hand3 = [
  Card.create('As'),
  Card.create('Kd'),
  Card.create('Qc'),
  Card.create('Jh'),
  Card.create('Ts'),
  Card.create('9d'),
  Card.create('8c')
];
const eval3 = HandEvaluator.evaluate(hand3);
console.log(`Straight evaluation: ${eval3.name}`);
console.assert(eval3.name === 'Straight', 'Straight evaluation failed');
console.log('✓ Straight test passed\n');

// Test 6: Hand evaluation - Flush
console.log('Test 6: Hand Evaluation - Flush');
const hand4 = [
  Card.create('As'),
  Card.create('Ks'),
  Card.create('Qs'),
  Card.create('Js'),
  Card.create('9s'),
  Card.create('8d'),
  Card.create('7c')
];
const eval4 = HandEvaluator.evaluate(hand4);
console.log(`Flush evaluation: ${eval4.name}`);
console.assert(eval4.name === 'Flush', 'Flush evaluation failed');
console.log('✓ Flush test passed\n');

// Test 7: Hand comparison
console.log('Test 7: Hand Comparison');
const result = HandEvaluator.compare(eval2, eval3); // Pair vs Straight
console.log(`Pair vs Straight comparison: ${result === -1 ? 'Straight wins' : 'Pair wins'}`);
console.assert(result === -1, 'Hand comparison failed');
console.log('✓ Hand comparison test passed\n');

// Test 8: Player creation and betting
console.log('Test 8: Player Creation and Betting');
const player = new Player(0, 'Test Player', 1000);
player.placeBet(50);
console.log(`Player stack after 50 chip bet: ${player.stack}`);
console.assert(player.stack === 950, 'Player betting failed');
console.assert(player.bet === 50, 'Player bet tracking failed');
console.log('✓ Player test passed\n');

// Test 9: Basic Bot AI
console.log('Test 9: Basic Bot AI');
const botPlayer = new Player(1, 'Bot', 1000, 'basic_bot');
botPlayer.cards = [Card.create('As'), Card.create('Ks')];
const bot = new BasicBot(botPlayer);
const handStrength = bot.evaluateHandStrength(botPlayer.cards, []);
console.log(`Bot hand strength for AK: ${(handStrength * 100).toFixed(0)}%`);
console.assert(handStrength > 0.7, 'Bot hand evaluation failed');
console.log('✓ Basic Bot test passed\n');

// Test 10: Game initialization
console.log('Test 10: Game Initialization');
const gameConfig = {
  gameMode: 'cash',
  startingStack: 1000,
  numPlayers: 6,
  levelUpInterval: 20,
  players: [
    { name: 'Player 1', playerType: 'human' },
    { name: 'Bot 1', playerType: 'basic_bot' },
    { name: 'Bot 2', playerType: 'ml_bot' },
    { name: 'Bot 3', playerType: 'basic_bot' },
    { name: 'Bot 4', playerType: 'basic_bot' },
    { name: 'Bot 5', playerType: 'basic_bot' }
  ]
};

const game = new PokerGame(gameConfig);
game.startNewHand();
console.log(`Game created with ${game.players.length} players`);
console.log(`Hand number: ${game.handNumber}`);
console.log(`Current street: ${game.currentStreet}`);
console.log(`Pot: ${game.pot}`);
console.assert(game.players.length === 6, 'Game initialization failed');
console.assert(game.currentStreet === 'preflop', 'Game street tracking failed');
console.log('✓ Game initialization test passed\n');

// Test 11: Game state
console.log('Test 11: Game State');
const gameState = game.getGameState();
console.log(`Game state players: ${gameState.players.length}`);
console.log(`Active player index: ${gameState.currentToAct}`);
console.log(`Dealer button: ${gameState.dealerButton}`);
console.assert(gameState.players.length === 6, 'Game state failed');
console.log('✓ Game state test passed\n');

// Test 12: Player action simulation
console.log('Test 12: Player Action Simulation');
const initialPot = game.pot;
game.playerAction(gameState.currentToAct, 'call');
console.log(`Pot after call: ${game.pot} (was ${initialPot})`);
console.assert(game.pot >= initialPot, 'Player action failed');
console.log('✓ Player action test passed\n');

console.log('=== All Tests Passed! ===');
