// UI Renderer for poker game
class UIRenderer {
  constructor() {
    this.setupEventListeners();
  }

  setupEventListeners() {
    // Event listeners will be set up by gameController
  }

  renderGameTable(gameState) {
    this.updatePotDisplay(gameState.pot);
    this.updateBlindsDisplay(gameState.blinds);
    this.updateStreetDisplay(gameState.currentStreet);
    this.updateCommunityCards(gameState.communityCards);
    this.updatePlayerPositions(gameState.players, gameState.currentToAct, gameState.dealerButton);
  }

  updatePotDisplay(pot) {
    const potEl = document.getElementById('potAmount');
    if (potEl) {
      potEl.textContent = pot;
    }
  }

  updateBlindsDisplay(blinds) {
    const blindsEl = document.getElementById('blindsAmount');
    if (blindsEl) {
      blindsEl.textContent = `${blinds.small}/${blinds.big}`;
    }
  }

  updateStreetDisplay(street) {
    const streetEl = document.getElementById('currentStreet');
    if (streetEl) {
      const streetMap = {
        'preflop': 'Preflop',
        'flop': 'Flop',
        'turn': 'Turn',
        'river': 'River',
        'showdown': 'Showdown'
      };
      streetEl.textContent = streetMap[street] || street;
    }
  }

  updateCommunityCards(cards) {
    const container = document.getElementById('communityCards');
    if (container) {
      container.innerHTML = '';
      cards.forEach(card => {
        const cardEl = document.createElement('div');
        cardEl.className = 'card';
        // Card may be a plain object from IPC; render safely
        if (card && typeof card.toString === 'function') {
          cardEl.textContent = card.toString();
        } else if (card && (card.rank || card.suit || card.rank === 0)) {
          const rankMap = { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: 'T', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
          const suitMap = { 0: '♥', 1: '♦', 2: '♣', 3: '♠' };
          const r = rankMap[card.rank] || card.rank;
          const s = suitMap[card.suit] || '';
          cardEl.textContent = `${r}${s}`;
        } else {
          cardEl.textContent = '??';
        }
        container.appendChild(cardEl);
      });
    }
  }

  updatePlayerPositions(players, currentToAct, dealerButton) {
    const container = document.getElementById('playersContainer');
    if (!container) return;

    container.innerHTML = '';
    const numPlayers = players.length;
    const containerRect = container.parentElement.getBoundingClientRect();
    const centerX = containerRect.width / 2;
    const centerY = containerRect.height / 2;
    
    // Calculate radius based on table size - slightly smaller to keep within ellipse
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

      // Position label
      let position = '';
      if (index === dealerButton) position = ' (D)';
      else if (index === (dealerButton + 1) % numPlayers) position = ' (SB)';
      else if (index === (dealerButton + 2) % numPlayers) position = ' (BB)';

      // Format cards
      const cardStr = (player.cards || []).map(card => {
        if (!card) return '?';
        if (typeof card.toString === 'function') return card.toString();
        const rankMap = { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: 'T', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
        const suitMap = { 0: '♥', 1: '♦', 2: '♣', 3: '♠' };
        const r = rankMap[card.rank] || card.rank;
        const s = suitMap[card.suit] || '';
        return `${r}${s}`;
      }).join(' ');

      const positionLabel = position ? `<div class="player-position-label">${position}</div>` : '';

      playerEl.innerHTML = `
        <div class="player-name">${player.name}</div>
        <div class="player-stack">$${player.stack}</div>
        <div class="player-bet">Bet: $${player.bet}</div>
        <div class="player-cards">${cardStr || '-'}</div>
        <div class="player-type">${this.formatPlayerType(player.playerType)}</div>
        ${positionLabel}
      `;

      container.appendChild(playerEl);
    });
  }

  formatPlayerType(type) {
    const typeMap = {
      'human': 'Human',
      'basic_bot': 'Basic Bot',
      'ml_bot': 'ML Bot'
    };
    return typeMap[type] || type;
  }

  showActionButtons(canCheck, canBet, canRaise, canAllIn, maxAmount = 0) {
    const container = document.getElementById('actionButtons');
    if (!container) return;

    container.innerHTML = '';
    
    if (canCheck) {
      const btn = document.createElement('button');
      btn.textContent = 'Check';
      btn.className = 'button button-action button-success';
      btn.onclick = () => window.electronAPI?.playerAction?.('check');
      container.appendChild(btn);
    }
    
    if (canBet) {
      const btn = document.createElement('button');
      btn.textContent = 'Bet';
      btn.className = 'button button-action button-primary';
      btn.onclick = () => this.showBetInput('Bet', maxAmount);
      container.appendChild(btn);
    }
    
    if (canRaise) {
      const btn = document.createElement('button');
      btn.textContent = 'Raise';
      btn.className = 'button button-action button-warning';
      btn.onclick = () => this.showBetInput('Raise', maxAmount);
      container.appendChild(btn);
    }

    if (canAllIn) {
      const btn = document.createElement('button');
      btn.textContent = 'All In';
      btn.className = 'button button-action';
      btn.onclick = () => window.electronAPI?.playerAction?.('allin');
      container.appendChild(btn);
    }

    // Add fold button
    const foldBtn = document.createElement('button');
    foldBtn.textContent = 'Fold';
    foldBtn.className = 'button button-action button-danger';
    foldBtn.onclick = () => window.electronAPI?.playerAction?.('fold');
    container.appendChild(foldBtn);
  }

  showBetInput(actionType, maxAmount) {
    const section = document.getElementById('betInputSection');
    const label = section?.querySelector('label');
    const input = document.getElementById('betInputAmount');
    const confirmBtn = document.getElementById('confirmBetBtn');
    const cancelBtn = document.getElementById('cancelBetBtn');

    if (section && label && input && confirmBtn && cancelBtn) {
      label.textContent = `${actionType} Amount:`;
      input.max = maxAmount;
      input.value = '0';
      section.style.display = 'flex';
      input.focus();

      confirmBtn.onclick = () => {
        const amount = parseInt(input.value) || 0;
        if (amount > 0 && amount <= maxAmount) {
          window.electronAPI?.playerAction?.(actionType.toLowerCase(), amount);
          section.style.display = 'none';
        } else {
          alert(`Please enter an amount between 0 and ${maxAmount}`);
        }
      };

      cancelBtn.onclick = () => {
        section.style.display = 'none';
      };
    }
  }

  showMessage(message, type = 'info') {
    const messageEl = document.createElement('div');
    messageEl.className = `message message-${type}`;
    messageEl.textContent = message;
    messageEl.style.position = 'fixed';
    messageEl.style.top = '20px';
    messageEl.style.right = '20px';
    messageEl.style.padding = '15px 20px';
    messageEl.style.borderRadius = '5px';
    messageEl.style.zIndex = '1000';
    
    if (type === 'error') {
      messageEl.style.backgroundColor = '#e74c3c';
    } else if (type === 'success') {
      messageEl.style.backgroundColor = '#2ecc71';
    } else {
      messageEl.style.backgroundColor = '#3498db';
    }
    
    messageEl.style.color = 'white';
    document.body.appendChild(messageEl);
    
    setTimeout(() => messageEl.remove(), 3000);
  }
}

const uiRenderer = new UIRenderer();
