# Poker Table UI Redesign

## Overview
The NL Hold'em poker game has been completely redesigned with a professional poker table layout. Players are now positioned around an elliptical poker table with community cards in the center, just like a real poker game.

## New Features

### 1. **Elliptical Poker Table Layout**
- Players are positioned around a circular/elliptical table
- Community cards displayed in the center
- Clean, intuitive layout similar to professional poker tables
- Dynamic positioning based on number of players

### 2. **Player Positioning**
- Players are arranged in a circular pattern around the table
- Each player shows:
  - Name
  - Stack size ($)
  - Current bet amount ($)
  - Hole cards (only visible to that player until showdown)
  - Player type (Human/Basic Bot/ML Bot)
  - Position indicator (D=Dealer, SB=Small Blind, BB=Big Blind)

### 3. **Current Player Highlight**
- The player whose turn it is has:
  - Bright green border
  - Special visual glow effect
  - Slightly larger border thickness
  - Stands out clearly from other players

### 4. **Player Status Indicators**
- **Folded players**: 40% opacity, red border
- **All-in players**: Orange glow effect, thicker border
- **Dealer button**: Small "D" indicator in top-right corner

### 5. **Improved Action Panel**
- Player name and stack displayed clearly
- Check/Call/Bet/Raise/All-in buttons
- **NEW: Bet/Raise Input Box**
  - Clean input field for specifying amount
  - Shows maximum allowed amount
  - Confirm and Cancel buttons
  - Supports keyboard entry (Enter to confirm)
  - Clear validation with error messages

### 6. **Hand History Panel**
- Game actions displayed in right sidebar
- Shows hand results and winner information
- "Next Hand" button for starting new rounds
- Tournament end notifications

### 7. **Info Bar**
- Top section displays:
  - Current pot amount
  - Blind levels
  - Hand number
  - Current street (Preflop/Flop/Turn/River/Showdown)

## Layout Structure

```
┌─────────────────────────────────────────────────────────────┐
│  Pot: 1000  | Blinds: 25/50 | Hand #: 5 | Street: Flop   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│            ┌─────────────────────────────────┐             │
│          ┌─┤  [Player 1]  [Player 2]  [P3]  ├─┐           │
│        ┌─┘ │ [Board Cards in Center]         │ └─┐        │
│      ┌─┘   │  [P6]        [P4]  [P5]        │   └─┐      │
│     │      └─────────────────────────────────┘      │     │
│     │                                                 │     │
│     │      Player 1: You (Human)                      │     │
│     │      Stack: $1000                               │     │
│     │      ─────────────────────                      │     │
│     │      [Check] [Bet] [Raise] [All In] [Fold]     │     │
│     │      ─────────────────────────────────────      │     │
│     │      Raise Amount:  [________] [Confirm][×]    │     │
│     │                                                 │     │
│     │                   │ Hand History │              │     │
│     │                   ├─────────────┤              │     │
│     │                   │ Action 1    │              │     │
│     │                   │ Action 2    │              │     │
│     │                   │ Action 3    │              │     │
│     └─────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

## Component Details

### Player Seat
Each player is displayed as a card showing:
```
┌─────────────────┐
│  Player Name (D)│  ← Name + Position
│  $1,234 Stack   │  ← Current Stack
│  Bet: $50       │  ← Current Bet
│  A♠ K♥         │  ← Hole Cards (masked until showdown)
│  Basic Bot      │  ← Player Type
└─────────────────┘
```

### Bet Input Box
When user clicks "Bet" or "Raise":
```
┌──────────────────────────────────┐
│ Raise Amount (max $500):        │
│ ┌──────────────────┐            │
│ │ 250              │            │
│ └──────────────────┘            │
│ [Confirm] [Cancel]              │
└──────────────────────────────────┘
```

### Card Display
- **Hole Cards**: Only visible to the owning player (shows symbols like 🂠 for opponents)
- **Community Cards**: Visible to all players in center
- **Card Format**: Rank + Suit (e.g., "A♠", "K♥", "2♣")

## Responsive Design

The UI adapts to different screen sizes:
- **Large screens (1400px+)**: Full table with large cards and seats
- **Medium screens (1100px - 1400px)**: Slightly reduced player seat sizes
- **Small screens (< 1100px)**: Compact layout, action panel stacks vertically

## Interaction Flow

### Player Actions
1. Player's turn arrives
2. Current player section highlights with bright green
3. Action buttons appear based on game state:
   - If no bet active: Check / Bet / Raise / All In / Fold
   - If facing bet: Fold / Call / Raise / All In

### Bet/Raise Input
1. User clicks "Bet" or "Raise"
2. Input box appears below action buttons
3. User enters amount (validates against max)
4. Click "Confirm" or press Enter to submit
5. Input box hides, action processes

### Card Visibility
- **Pre-Showdown**: Players only see their own cards
- **Showdown**: All remaining players' cards revealed
- **Hand History**: Shows game actions and results

## Styling Features

### Color Scheme
- **Table**: Dark green gradient (realistic felt)
- **Current Player**: Bright green glow
- **Folded**: Red tint (40% opacity)
- **All-in**: Orange glow
- **Cards**: White with black borders
- **Text**: Light gray on dark background

### Visual Effects
- Smooth transitions on state changes
- Hover effects on player seats
- Box shadows for depth
- Gradient backgrounds for visual polish

## CSS Classes

Key CSS classes for customization:
- `.poker-table` - Main table container
- `.player-seat` - Individual player seat
- `.player-seat.current-to-act` - Highlighted current player
- `.player-seat.folded` - Folded player styling
- `.player-seat.allin` - All-in player styling
- `.bet-input-section` - Bet/Raise input area
- `.community-cards-area` - Center board cards
- `.action-bar` - Bottom action controls

## Files Modified

1. **index.html** - Complete restructure of game screen layout
2. **styles.css** - New circular table layout and styling
3. **gameController.js** - Updated player rendering and action handling
4. **uiRenderer.js** - Enhanced UI methods for new layout

## Future Enhancements

- Animation when cards are dealt
- Smooth player transitions
- Sound effects for actions
- Chip animations for bets
- Player statistics display
- Hand strength indicators
- Board texture analysis display
