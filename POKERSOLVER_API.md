# PokerSolverEngine API Reference

## Quick Start

```javascript
const PokerSolverEngine = require('./src/game/PokerSolverEngine');
```

## Static Methods

### evaluate(cards)
Evaluates a 7-card hand and returns the best 5-card combination.

**Parameters:**
- `cards` (Array): Array of 7 card objects `{rank, suit}`

**Returns:**
```javascript
{
  rank: number,           // Numeric rank (0, 100, 150, 200, 300, 400, 500, 600, 700, 800)
  name: string,           // Hand type ("Pair", "Two Pair", "Straight", etc)
  descr: string,          // Human readable description ("Pair, Kings", "Straight, A High")
  cards: Array,           // Best 5 cards in the hand
  pokerSolverHand: Object // Original pokersolver Hand object
}
```

**Example:**
```javascript
const hand = PokerSolverEngine.evaluate([
  {rank: 14, suit: 0}, {rank: 14, suit: 1}, {rank: 12, suit: 0},
  {rank: 11, suit: 2}, {rank: 10, suit: 3}, {rank: 9, suit: 1},
  {rank: 8, suit: 0}
]);
// { rank: 100, name: 'Pair', descr: 'Pair, Aces', ... }
```

### compare(cards1, cards2)
Compares two 7-card hands and determines the winner.

**Parameters:**
- `cards1` (Array): First 7-card hand
- `cards2` (Array): Second 7-card hand

**Returns:**
- `1`: cards1 wins
- `-1`: cards2 wins
- `0`: Tie

**Example:**
```javascript
const winner = PokerSolverEngine.compare(hand1Cards, hand2Cards);
if (winner === 1) {
  console.log('Hand 1 wins');
} else if (winner === -1) {
  console.log('Hand 2 wins');
} else {
  console.log('Split pot');
}
```

### evaluateHandStrength(holeCards, communityCards, numOpponents = 1)
Evaluates hand strength for decision making (used by AI).

**Parameters:**
- `holeCards` (Array): 2 hole cards
- `communityCards` (Array): 0-5 community cards
- `numOpponents` (Number, optional): Number of opponents

**Returns:**
- Number from 0 to 1 representing hand strength

**Example:**
```javascript
const strength = PokerSolverEngine.evaluateHandStrength(
  [{rank: 14, suit: 0}, {rank: 13, suit: 1}],  // AK
  [{rank: 12, suit: 0}, {rank: 11, suit: 2}]   // Q J flop
);
// Returns strength value for decision making
```

### getBestHand(cards)
Extracts the best 5-card hand from 7 cards.

**Parameters:**
- `cards` (Array): Array of 7 card objects

**Returns:**
- Array of 5 best cards

### getHandRank(handName)
Converts hand name to numeric rank.

**Parameters:**
- `handName` (String): Hand name like "Straight", "Pair", etc.

**Returns:**
- Numeric rank (0-800)

### getHandStrengthScore(handType)
Converts hand type to strength score (0-1).

**Parameters:**
- `handType` (String): Hand type name

**Returns:**
- Score from 0 to 1

## Card Format

Internal card representation used throughout the game:
```javascript
{
  rank: number,  // 2-14 (2=2, 3=3, ..., 11=J, 12=Q, 13=K, 14=A)
  suit: number   // 0-3 (0=hearts, 1=diamonds, 2=clubs, 3=spades)
}
```

## Hand Rankings (numeric)

| Rank | Hand Type | Score |
|------|-----------|-------|
| 800  | Royal Flush (Special case of Straight Flush, Ace high) | 1.0 |
| 700  | Straight Flush | 0.95 |
| 600  | Four of a Kind | 0.9 |
| 500  | Full House | 0.8 |
| 400  | Flush | 0.6 |
| 300  | Straight | 0.5 |
| 200  | Three of a Kind | 0.4 |
| 150  | Two Pair | 0.3 |
| 100  | Pair | 0.15 |
| 0    | High Card | 0.05 |

## Integration Points

### In PokerGame.js
```javascript
const PokerSolverEngine = require('./PokerSolverEngine');

// In determineWinner():
const hands = activePlayers.map(p => ({
  player: p,
  cards: [...p.cards, ...this.communityCards],
  hand: PokerSolverEngine.evaluate([...p.cards, ...this.communityCards])
}));

hands.sort((a, b) => PokerSolverEngine.compare(a.cards, b.cards) * -1);
```

### In Bot AI
```javascript
const strength = PokerSolverEngine.evaluateHandStrength(
  holeCards,
  communityCards
);
```

## Error Handling

All methods throw errors if invalid input is provided:
- `evaluate()` requires exactly 7 cards
- `compare()` requires exactly 7 cards for each hand
- `evaluateHandStrength()` requires exactly 2 hole cards

Handle errors gracefully:
```javascript
try {
  const result = PokerSolverEngine.evaluate(cards);
} catch (error) {
  console.error('Hand evaluation failed:', error);
  // Use fallback strategy
}
```

## Performance Notes

- Pokersolver uses optimized C++ backend
- Hand evaluation is very fast (< 1ms)
- Safe to call repeatedly during game play
- No async/await needed - fully synchronous

## See Also

- [pokersolver npm package](https://www.npmjs.com/package/pokersolver)
- Main file: `src/game/PokerSolverEngine.js`
