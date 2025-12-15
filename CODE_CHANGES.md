# UI Redesign - Code Changes Reference

## File: index.html

### Game Screen Restructure

**Key Changes:**
1. Replaced `.table-section` with `.table-wrapper` and `.poker-table`
2. Added `.community-cards-area` for centered board
3. Restructured `.action-bar` with new `.bet-input-section`
4. Organized layout with clear semantic sections

**New HTML Structure:**
```html
<div id="game-screen" class="screen">
  <div class="game-container">
    
    <!-- Info Bar (top) -->
    <div class="info-bar">
      <div class="info-item">
        <span class="label">Pot:</span>
        <span class="value" id="potAmount">0</span>
      </div>
      ...
    </div>

    <!-- Main Poker Table -->
    <div class="table-wrapper">
      <div class="poker-table">
        <!-- Community cards in center -->
        <div class="community-cards-area">
          <div class="community-label">Board</div>
          <div id="communityCards" class="cards"></div>
        </div>
        
        <!-- Players positioned around table -->
        <div id="playersContainer" class="players-container"></div>
      </div>
    </div>

    <!-- Action Controls -->
    <div class="action-bar">
      <div class="player-action-info">
        <div class="current-player-section">
          <span id="currentPlayerName">Waiting...</span>
          <span id="currentPlayerStack">Stack: 0</span>
        </div>
        
        <div class="action-controls" id="actionPanel">
          <div class="action-buttons" id="actionButtons"></div>
          
          <!-- NEW: Bet Input Box -->
          <div class="bet-input-section" id="betInputSection">
            <label for="betInputAmount">Raise Amount:</label>
            <input type="number" id="betInputAmount" min="0" placeholder="Enter amount">
            <button class="button button-action" id="confirmBetBtn">Confirm</button>
            <button class="button button-danger" id="cancelBetBtn">Cancel</button>
          </div>
        </div>
      </div>
      
      <div class="hand-history" id="handHistory">
        <h3>Hand History</h3>
      </div>
    </div>
  </div>
</div>
```

---

## File: styles.css

### New CSS Classes & Styles

**Main Container Styles:**
```css
.game-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  gap: 12px;
}

.info-bar {
  flex-shrink: 0;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 12px 20px;
  border-radius: 5px;
  border: 1px solid var(--border-color);
  display: flex;
  gap: 40px;
  flex-wrap: wrap;
}
```

**Poker Table Styles:**
```css
.table-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.poker-table {
  position: relative;
  width: 90%;
  height: 100%;
  max-width: 1200px;
  max-height: 600px;
  background: radial-gradient(ellipse at center, #0f3b1f 0%, #051a0e 100%);
  border: 3px solid var(--primary-color);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 0 30px rgba(0, 0, 0, 0.8), 
              0 0 40px rgba(46, 204, 113, 0.2);
}
```

**Community Cards Center:**
```css
.community-cards-area {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  z-index: 10;
}

.community-label {
  color: var(--primary-color);
  font-size: 0.85em;
  font-weight: bold;
  margin-bottom: 8px;
  letter-spacing: 1px;
}
```

**Player Seat Positioning:**
```css
.players-container {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
}

.player-seat {
  position: absolute;
  width: 150px;
  background-color: rgba(0, 0, 0, 0.4);
  border: 2px solid var(--border-color);
  border-radius: 8px;
  padding: 10px;
  text-align: center;
  transition: all 0.3s ease;
  transform: translate(-50%, -50%);
  z-index: 5;
}

.player-seat:hover {
  box-shadow: 0 0 10px rgba(46, 204, 113, 0.3);
  border-color: var(--primary-color);
}
```

**Current Player Highlight:**
```css
.player-seat.current-to-act {
  border-color: var(--primary-color);
  background-color: rgba(46, 204, 113, 0.15);
  box-shadow: 0 0 20px rgba(46, 204, 113, 0.6);
  border-width: 3px;
}
```

**Status Indicators:**
```css
.player-seat.folded {
  opacity: 0.4;
  background-color: rgba(231, 76, 60, 0.1);
  border-color: var(--danger-color);
}

.player-seat.allin {
  background-color: rgba(243, 156, 18, 0.15);
  border-color: var(--warning-color);
  border-width: 3px;
  box-shadow: 0 0 15px rgba(243, 156, 18, 0.4);
}

.player-seat.dealer-button::before {
  content: "D";
  position: absolute;
  top: -5px;
  right: -5px;
  width: 20px;
  height: 20px;
  background-color: var(--warning-color);
  color: #000;
  border-radius: 50%;
  font-size: 0.8em;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}
```

**Bet Input Section (NEW):**
```css
.bet-input-section {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 10px;
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 5px;
  border: 1px solid var(--border-color);
}

.bet-input-section label {
  font-size: 0.9em;
  font-weight: bold;
  color: #bdc3c7;
  min-width: 100px;
}

.bet-input-section input[type="number"] {
  flex: 1;
  padding: 8px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background-color: #0a1f0f;
  color: var(--text-color);
  font-weight: bold;
  font-size: 0.95em;
}

.bet-input-section input[type="number"]:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 5px rgba(46, 204, 113, 0.5);
}

.bet-input-section .button {
  padding: 8px 16px;
  font-size: 0.8em;
  min-width: 90px;
}
```

**Action Bar & Hand History:**
```css
.action-bar {
  flex-shrink: 0;
  display: flex;
  gap: 15px;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 15px;
  border-radius: 5px;
  border: 1px solid var(--border-color);
  min-height: 160px;
}

.player-action-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.hand-history {
  flex: 0 0 280px;
  overflow-y: auto;
  padding: 12px;
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 5px;
  border: 1px solid var(--border-color);
  font-size: 0.85em;
}
```

---

## File: gameController.js

### renderPlayers() - Complete Rewrite

**Old Approach:** Linear circle math with fixed calculations
**New Approach:** Elliptical positioning with responsive sizing

```javascript
renderPlayers(players) {
  const container = document.getElementById('playersContainer');
  const pokerTable = container.parentElement;
  
  if (!container) return;

  container.innerHTML = '';

  // Get table dimensions
  const rect = pokerTable.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;
  const centerX = width / 2;
  const centerY = height / 2;

  // Ellipse radii for player positioning
  const radiusX = (width / 2) * 0.75;  // 75% of table width
  const radiusY = (height / 2) * 0.70; // 70% of table height

  const n = players.length;

  players.forEach((player, i) => {
    const playerEl = document.createElement('div');
    playerEl.className = 'player-seat';
    
    // Add status classes
    if (player.folded) playerEl.classList.add('folded');
    if (player.allIn) playerEl.classList.add('allin');
    if (this.gameState.currentToAct === i) playerEl.classList.add('current-to-act');
    if (i === this.gameState.dealerButton) playerEl.classList.add('dealer-button');

    // Show cards only for local player or on showdown
    const showdown = this.gameState.currentStreet === 'showdown';
    const isLocal = (this.localPlayerIndex === i);

    const cardStr = (player.cards || []).map(c => {
      const toNotation = (card) => {
        if (!card) return '?';
        if (typeof card.toString === 'function') return card.toString();
        const rankMap = { 2: '2', 3: '3', ..., 14: 'A' };
        const suitMap = { 0: '♥', 1: '♦', 2: '♣', 3: '♠' };
        const rank = rankMap[card.rank] || card.rank;
        const suit = suitMap[card.suit] || '';
        return `${rank}${suit}`;
      };

      if (showdown || isLocal) {
        return toNotation(c);
      }
      return '🂠';
    }).join(' ');

    // Position indicator
    let positionLabel = '';
    if (i === this.gameState.dealerButton) positionLabel = ' (D)';
    else if (i === (this.gameState.dealerButton + 1) % n) positionLabel = ' (SB)';
    else if (i === (this.gameState.dealerButton + 2) % n) positionLabel = ' (BB)';

    const positionLabelHtml = positionLabel ? `<div class="player-position-label">${positionLabel}</div>` : '';

    playerEl.innerHTML = `
      <div class="player-name">${player.name}</div>
      <div class="player-stack">$${player.stack}</div>
      <div class="player-bet">Bet: $${player.bet}</div>
      <div class="player-cards">${cardStr}</div>
      <div class="player-type">${this.formatPlayerType(player.playerType)}</div>
      ${positionLabelHtml}
    `;

    // Position around ellipse
    const angle = (i / n) * 2 * Math.PI;
    const x = centerX + radiusX * Math.cos(angle);
    const y = centerY + radiusY * Math.sin(angle);

    playerEl.style.left = x + 'px';
    playerEl.style.top = y + 'px';

    container.appendChild(playerEl);
  });
}
```

### updateActionPanel() - Complete Rewrite

**New Features:**
- Separate Check/Bet buttons
- Conditional button display based on game state
- Integrated bet input box
- Clear max amount display

```javascript
updateActionPanel(gameState) {
  const currentPlayer = gameState.players[gameState.currentToAct];
  
  if (currentPlayer.playerType !== 'human') {
    document.getElementById('actionPanel').style.display = 'none';
    return;
  }

  document.getElementById('actionPanel').style.display = 'block';
  document.getElementById('currentPlayerName').textContent = currentPlayer.name;
  document.getElementById('currentPlayerStack').textContent = `Stack: $${currentPlayer.stack}`;

  const maxBet = Math.max(...gameState.players.map(p => p.bet));
  const toCall = maxBet - currentPlayer.bet;
  const maxRaise = currentPlayer.stack + currentPlayer.bet;

  const actionButtons = document.getElementById('actionButtons');
  actionButtons.innerHTML = '';

  // Check/Fold buttons
  if (toCall === 0) {
    // Can check or bet
    const checkBtn = document.createElement('button');
    checkBtn.textContent = 'Check';
    checkBtn.className = 'button button-action button-success';
    checkBtn.onclick = () => this.playerCheck(gameState.currentToAct);
    actionButtons.appendChild(checkBtn);

    const betBtn = document.createElement('button');
    betBtn.textContent = 'Bet';
    betBtn.className = 'button button-action button-primary';
    betBtn.onclick = () => this.showBetInput('Bet', maxRaise);
    actionButtons.appendChild(betBtn);
  } else {
    // Can fold or call
    const foldBtn = document.createElement('button');
    foldBtn.textContent = 'Fold';
    foldBtn.className = 'button button-action button-danger';
    foldBtn.onclick = () => this.playerFold(gameState.currentToAct);
    actionButtons.appendChild(foldBtn);

    const callBtn = document.createElement('button');
    callBtn.textContent = `Call $${toCall}`;
    callBtn.className = 'button button-action button-success';
    callBtn.onclick = () => this.playerCall(gameState.currentToAct);
    actionButtons.appendChild(callBtn);
  }

  // Raise button
  const raiseBtn = document.createElement('button');
  raiseBtn.textContent = 'Raise';
  raiseBtn.className = 'button button-action button-warning';
  raiseBtn.onclick = () => this.showBetInput('Raise', maxRaise, toCall);
  actionButtons.appendChild(raiseBtn);

  // All In button
  const allInBtn = document.createElement('button');
  allInBtn.textContent = 'All In';
  allInBtn.className = 'button button-action';
  allInBtn.onclick = () => this.playerAllIn(gameState.currentToAct);
  actionButtons.appendChild(allInBtn);
}
```

### showBetInput() - NEW METHOD

```javascript
showBetInput(actionType, maxAmount, minAmount = 0) {
  const section = document.getElementById('betInputSection');
  const label = section?.querySelector('label');
  const input = document.getElementById('betInputAmount');
  const confirmBtn = document.getElementById('confirmBetBtn');
  const cancelBtn = document.getElementById('cancelBetBtn');

  if (section && label && input && confirmBtn && cancelBtn) {
    label.textContent = `${actionType} Amount (max $${maxAmount}):`;
    input.max = maxAmount;
    input.min = Math.max(1, minAmount);
    input.value = Math.max(1, minAmount);
    section.style.display = 'flex';
    input.focus();
    input.select();

    confirmBtn.onclick = () => {
      const amount = parseInt(input.value) || 0;
      if (amount >= minAmount && amount <= maxAmount) {
        if (actionType === 'Bet' || actionType === 'Raise') {
          this.playerRaise(this.gameState.currentToAct, amount);
        }
        section.style.display = 'none';
      } else {
        alert(`Please enter an amount between $${minAmount} and $${maxAmount}`);
      }
    };

    cancelBtn.onclick = () => {
      section.style.display = 'none';
    };

    // Allow Enter key to confirm
    input.onkeypress = (e) => {
      if (e.key === 'Enter') confirmBtn.click();
    };
  }
}
```

### formatPlayerType() - NEW HELPER

```javascript
formatPlayerType(type) {
  const typeMap = {
    'human': 'Human',
    'basic_bot': 'Basic Bot',
    'ml_bot': 'ML Bot'
  };
  return typeMap[type] || type;
}
```

---

## File: uiRenderer.js

### updatePlayerPositions() - Updated

```javascript
updatePlayerPositions(players, currentToAct, dealerButton) {
  const container = document.getElementById('playersContainer');
  if (!container) return;

  container.innerHTML = '';
  const numPlayers = players.length;
  const containerRect = container.parentElement.getBoundingClientRect();
  const centerX = containerRect.width / 2;
  const centerY = containerRect.height / 2;
  
  // Calculate radius based on table size
  const radiusX = (containerRect.width / 2) * 0.75;
  const radiusY = (containerRect.height / 2) * 0.70;

  players.forEach((player, index) => {
    const playerEl = document.createElement('div');
    playerEl.className = 'player-seat';
    
    // Add status classes
    if (player.folded) playerEl.classList.add('folded');
    if (player.allIn) playerEl.classList.add('allin');
    if (currentToAct === index) playerEl.classList.add('current-to-act');
    if (index === dealerButton) playerEl.classList.add('dealer-button');

    // Calculate position around ellipse
    const angle = (index / numPlayers) * 2 * Math.PI;
    const x = centerX + radiusX * Math.cos(angle);
    const y = centerY + radiusY * Math.sin(angle);

    playerEl.style.left = x + 'px';
    playerEl.style.top = y + 'px';

    // ... rest of HTML generation ...
  });
}
```

---

## Summary of Changes

| Aspect | Before | After |
|--------|--------|-------|
| **Layout** | Linear/Rectangular | Circular/Elliptical |
| **Players** | Vertical list | Around table perimeter |
| **Board** | Small side area | Center focus |
| **Action** | Prompt dialog | Input box |
| **Current Player** | Border highlight | Glowing border |
| **Responsive** | Basic | Full responsive |
| **Cards** | All visible | Smart masking |
| **Status** | Minimal | Full indicators |

---

All changes maintain backward compatibility with existing game logic and IPC communication!
