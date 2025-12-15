# Developer Quick Reference

## Core Classes & Key Methods

### Game Engine (`src/game/PokerGame.js`)
```javascript
new PokerGame(config)
game.startNewHand()           // Start a new hand
game.playerAction(id, action, amount)  // Process player action
game.getGameState()           // Get current game state
```

### Hand Evaluation (`src/game/HandEvaluator.js`)
```javascript
HandEvaluator.evaluate(sevenCards)  // Returns hand info
HandEvaluator.compare(hand1, hand2) // Returns -1, 0, or 1
```

### Player (`src/game/Player.js`)
```javascript
new Player(id, name, stack, type)
player.placeBet(amount)
player.fold()
player.canAct()
```

### Bot AI

**Basic Bot** (`src/ai/BasicBot.js`)
```javascript
new BasicBot(player)
bot.getAction(gameState)      // Returns {action, amount}
bot.evaluateHandStrength(cards, community)
```

**ML Bot** (`src/ai/MLBot.js`)
```javascript
new MLBot(player)
bot.getAction(gameState)      // Async, returns decision
bot.extractFeatures(gameState) // Feature vector for ML
```

---

## Game State Object

```javascript
{
  handNumber: 1,
  currentStreet: 'preflop|flop|turn|river|showdown',
  pot: 100,
  communityCards: [Card, Card, ...],
  players: [
    {
      id: 0,
      name: 'Player Name',
      stack: 950,
      bet: 50,
      totalBet: 50,
      folded: false,
      allIn: false,
      cards: [Card, Card],
      playerType: 'human|basic_bot|ml_bot'
    },
    ...
  ],
  currentToAct: 0,
  dealerButton: 1,
  blinds: {level, small, big, ante},
  gameMode: 'cash|tournament',
  gameOver: false,
  winners: [0] // player IDs
}
```

---

## IPC API (Main → Renderer)

From main process:
```javascript
// In src/main/main.js
ipcMain.handle('action-name', async (event, ...args) => {
  // Process action
  return result;
});
```

From renderer process:
```javascript
// In src/renderer/gameController.js
const result = await window.electronAPI.actionName(args);
```

---

## Player Action Flow

```
Human Player:
1. Sees action buttons
2. Clicks action (fold, call, raise, all-in)
3. Sends IPC message to main
4. Main process updates game state
5. Processes bot actions in sequence
6. Returns updated game state to UI
7. UI updates display

Bot Player:
1. Game calls bot.getAction()
2. Bot evaluates game state
3. Bot returns action decision
4. Main process updates game state
5. Next player's turn
```

---

## Hand Rankings (Highest to Lowest)

```
1. Royal Flush (A-K-Q-J-T, same suit)
2. Straight Flush (5 consecutive cards, same suit)
3. Four of a Kind (AAAA + kicker)
4. Full House (AAA + KK)
5. Flush (5 cards same suit)
6. Straight (5 consecutive cards)
7. Three of a Kind (AAA + 2 kickers)
8. Two Pair (AA + KK + kicker)
9. Pair (AA + 3 kickers)
10. High Card (No combination)
```

---

## Card Notation

```
Rank:  2-9, T(10), J, Q, K, A
Suit:  h(hearts), d(diamonds), c(clubs), s(spades)

Examples:
- Card.create('As')  // Ace of spades
- Card.create('Kh')  // King of hearts
- Card.create('2d')  // 2 of diamonds
```

---

## Common Modifications

### Change Blind Progression
Edit `src/game/BlindSchedule.js`:
```javascript
this.levels = [
  { level: 1, small: 1, big: 2, ante: 0 },
  { level: 2, small: 2, big: 4, ante: 0 },
  // ... modify levels array
];
```

### Change Bot Thinking Time
Edit `src/main/main.js`:
```javascript
// Change 500 to desired milliseconds
await new Promise(resolve => setTimeout(resolve, 500));
```

### Modify AI Strategy
Edit `src/ai/BasicBot.js` or `src/ai/MLBot.js`:
- Override `getAction()` method
- Modify hand strength evaluation
- Adjust decision thresholds

### Add New Player Type
1. Create new class in `src/ai/`
2. Implement `getAction(gameState)` method
3. Register in `src/main/main.js` in `startGame` handler
4. Add to UI player type dropdown

---

## Debugging

### Enable DevTools
```bash
npm run dev
```

### Console Logging
```javascript
// In game files
console.log('Debug:', variable);
console.error('Error:', error);
```

### Inspect Game State
```javascript
// In gameController.js
console.log(gameState);
```

### Test Specific Logic
```bash
# Run tests
node test.js

# Run specific test by modifying test.js
```

---

## Performance Tips

1. **Avoid re-rendering all players**: Only update changed players
2. **Cache hand evaluations**: Store results for unchanged hands
3. **Batch bot actions**: Process multiple bot actions before UI update
4. **Lazy load big numbers**: Use truncation for large chip stacks

---

## Common Issues & Solutions

**Issue**: Bots act too slowly
- Solution: Reduce timeout in main.js from 500ms

**Issue**: Game won't start
- Solution: Check config object structure matches PokerGame expectations

**Issue**: Cards not rendering
- Solution: Verify Card.toString() is called correctly

**Issue**: Hand evaluation wrong
- Solution: Check all 7 cards are passed to evaluator

---

## Code Style

- Use camelCase for variables and methods
- Use PascalCase for class names
- Use UPPER_CASE for constants
- Add comments for complex logic
- Keep functions focused and small

---

## Testing Additions

Add new tests to `test.js`:
```javascript
// Test template
console.log('Test N: Description');
// ... test logic
console.assert(condition, 'error message');
console.log('✓ Test passed\n');
```

---

## Useful Resources

- **Electron Docs**: https://www.electronjs.org/docs
- **Poker Hand Rankings**: Wikipedia - Poker hand
- **JavaScript async/await**: MDN Web Docs
- **Card Game Algorithms**: Game programming patterns

---

## Quick Commands

```bash
# Development
npm start              # Run game
npm run dev           # Run with DevTools
node test.js          # Run tests

# Building
npm run build         # Create installers
npm run pack          # Create unpacked version

# Package Management
npm install           # Install dependencies
npm update            # Update packages
npm audit             # Check security
```

---

## Git Workflow (if using version control)

```bash
git add .
git commit -m "Describe changes"
git push origin main
```

---

**Happy coding! 🎰**
