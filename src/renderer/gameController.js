class GameController {
  constructor() {
    this.gameState = null;
    this.currentPlayerIndex = -1;
    this.localPlayerIndex = null; // index of the local human player
    this.gameInProgress = false;
    this.handActions = []; // Track all actions in current hand
    this.gameStartTime = null; // Track when game started for tournament timer
    this.levelUpInterval = 0; // Minutes between blind increases
    this.timerInterval = null; // Timer for blind updates
    this.initialStack = 0; // Store initial stack amount for rebuy
    this.gameConfig = null; // Store game config for restoring
    this.playerName = this.loadPlayerName(); // Load saved player name
    this.setupUI();
    this.setupGameUI();
    this.attemptRestoreGame(); // Try to restore saved game on startup
  }
  
  loadPlayerName() {
    try {
      const savedName = localStorage.getItem('pokerPlayerName');
      return savedName || null;
    } catch (error) {
      console.error('Failed to load player name:', error);
      return null;
    }
  }
  
  savePlayerName(name) {
    try {
      localStorage.setItem('pokerPlayerName', name);
      this.playerName = name;
    } catch (error) {
      console.error('Failed to save player name:', error);
    }
  }


  setupUI() {
    const numPlayersSelect = document.getElementById('numPlayers');
    const startGameBtn = document.getElementById('startGameBtn');
    
    if (!numPlayersSelect || !startGameBtn) {
      console.error('Required UI elements not found!');
      return;
    }
    
    numPlayersSelect.addEventListener('change', (e) => {
      this.updatePlayerConfigs(parseInt(e.target.value));
    });

    startGameBtn.addEventListener('click', () => {
      this.startGame();
    });

    // Initialize with 6 players
    this.updatePlayerConfigs(6);

    // Subscribe to pushed game state updates from main process
    if (window.electronAPI && typeof window.electronAPI.onGameStateUpdated === 'function') {
      window.electronAPI.onGameStateUpdated((state) => {
        // update local gameState and UI
        this.gameState = state;
        // only update UI if we are on game screen
        if (this.gameInProgress) {
          this.updateGameUI();
          this.saveGameState(); // Save state whenever it updates
        }
      });
    }
    
    // Subscribe to bot actions for logging
    if (window.electronAPI && typeof window.electronAPI.onBotAction === 'function') {
      window.electronAPI.onBotAction((actionData) => {
        if (this.gameInProgress) {
          this.logAction(actionData.playerName, actionData.action, actionData.amount);
        }
      });
    }
  }
  
  saveGameState() {
    try {
      const saveData = {
        gameState: this.gameState,
        gameInProgress: this.gameInProgress,
        localPlayerIndex: this.localPlayerIndex,
        handActions: this.handActions,
        gameStartTime: this.gameStartTime,
        levelUpInterval: this.levelUpInterval,
        initialStack: this.initialStack,
        gameConfig: this.gameConfig
      };
      localStorage.setItem('pokerGameSave', JSON.stringify(saveData));
    } catch (error) {
      console.error('Failed to save game state:', error);
    }
  }
  
  async attemptRestoreGame() {
    try {
      const savedData = localStorage.getItem('pokerGameSave');
      if (!savedData) return;
      
      const saveData = JSON.parse(savedData);
      
      // Validate that the saved game has players
      if (!saveData.gameState || !saveData.gameState.players || saveData.gameState.players.length === 0) {
        console.warn('Saved game has no players, clearing save');
        localStorage.removeItem('pokerGameSave');
        return;
      }
      
      // Ask user if they want to resume
      if (confirm('A saved game was found. Do you want to resume?')) {
        // Restore game state via IPC
        const result = await window.electronAPI.restoreGame(saveData.gameState);
        
        if (result.success) {
          this.gameState = result.gameState;
          this.gameInProgress = saveData.gameInProgress;
          this.localPlayerIndex = saveData.localPlayerIndex;
          this.handActions = saveData.handActions || [];
          this.gameStartTime = saveData.gameStartTime;
          this.levelUpInterval = saveData.levelUpInterval;
          this.initialStack = saveData.initialStack;
          this.gameConfig = saveData.gameConfig;
          
          // Switch to game screen
          this.switchToGameScreen();
          
          // Start tournament timer if in tournament mode
          if (this.gameState.gameMode === 'tournament') {
            this.startTournamentTimer();
          }
          
          this.updateGameUI();
        }
      } else {
        // Clear the save
        localStorage.removeItem('pokerGameSave');
      }
    } catch (error) {
      console.error('Failed to restore game:', error);
      localStorage.removeItem('pokerGameSave');
    }
  }
  
  clearSavedGame() {
    try {
      localStorage.removeItem('pokerGameSave');
    } catch (error) {
      console.error('Failed to clear saved game:', error);
    }
  }

  setupGameUI() {
    // Will be populated when game starts
  }
  
  getRandomBotName() {
    const botNames = [
      'Ace', 'Bluff Master', 'Chip Leader', 'Diamond Dave', 'Flush Fred',
      'King Kong', 'Lady Luck', 'Monster', 'Nuts', 'Pocket Rockets',
      'The Shark', 'The Professor', 'Maverick', 'Cowboy', 'The Grinder',
      'All-In Annie', 'Check Charlie', 'River Rat', 'The Rock', 'Maniac Mike',
      'Tight Ted', 'Loose Lucy', 'The Magician', 'Bulldog', 'The Hammer',
      'Card Shark', 'High Roller', 'Vegas Vic', 'Lucky Luke', 'Big Stack Bob',
      'The Calculator', 'Poker Face', 'The Terminator', 'Wild Bill', 'The Iceman',
      'Suited Sally', 'The Gambler', 'Smooth Sam', 'Quick Draw', 'The Dealer',
      'Straight Steve', 'Full House Frank', 'Royal Ray', 'The Boss', 'The Snake'
    ];
    
    // Pick a random name and add a random number to make it more unique
    const randomName = botNames[Math.floor(Math.random() * botNames.length)];
    const randomNum = Math.floor(Math.random() * 100);
    return `${randomName}${randomNum > 50 ? randomNum : ''}`;
  }

  updatePlayerConfigs(numPlayers) {
    const container = document.getElementById('player-configs');
    if (!container) {
      console.error('player-configs container not found!');
      return;
    }
    container.innerHTML = '';

    for (let i = 0; i < numPlayers; i++) {
      const playerDiv = document.createElement('div');
      playerDiv.className = 'player-config';
      
      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.placeholder = `Player ${i + 1}`;
      
      if (i === 0) {
        // First player is the human - use saved name or default
        nameInput.value = this.playerName || 'Player';
        // Add click event to allow changing name
        nameInput.addEventListener('click', (e) => {
          e.target.select();
        });
        nameInput.addEventListener('blur', (e) => {
          const newName = e.target.value.trim();
          if (newName) {
            this.playerName = newName;
            this.savePlayerName(newName);
          }
        });
        nameInput.addEventListener('input', (e) => {
          this.playerName = e.target.value.trim();
        });
      } else {
        nameInput.value = this.getRandomBotName();
      }
      
      const typeSelect = document.createElement('select');
      typeSelect.innerHTML = `
        <option value="human">Human</option>
        <option value="basic_bot">Basic Bot</option>
        <option value="ml_bot">ML Bot</option>
      `;
      typeSelect.value = i === 0 ? 'human' : 'basic_bot';
      
      playerDiv.appendChild(nameInput);
      playerDiv.appendChild(typeSelect);
      container.appendChild(playerDiv);
    }
  }

  async startGame() {
    try {
      const gameMode = document.getElementById('gameMode').value;
      const startingStack = parseInt(document.getElementById('startingStack').value);
      const numPlayers = parseInt(document.getElementById('numPlayers').value);
      const levelUpInterval = parseInt(document.getElementById('levelUpInterval').value);
      const startingLevel = parseInt(document.getElementById('startingLevel').value);

      const playerConfigs = [];
      // detect local player index (first human player) so we only show that player's cards locally
      let localIdx = null;
      document.querySelectorAll('.player-config').forEach((div, index) => {
        const inputs = div.querySelectorAll('input, select');
        const cfg = { name: inputs[0].value || `Player ${index + 1}`, playerType: inputs[1].value };
        playerConfigs.push(cfg);
        if (localIdx === null && cfg.playerType === 'human') {
          localIdx = index;
        }
      });
      this.localPlayerIndex = localIdx;

      const config = {
        gameMode,
        startingStack,
        numPlayers,
        levelUpInterval,
        startingLevel,
        players: playerConfigs
      };
      
      this.gameConfig = config; // Store config for saving

      const result = await window.electronAPI.startGame(config);
      
      if (result.success) {
        this.gameState = result.gameState;
        this.gameInProgress = true;
        this.handActions = []; // Reset hand actions for new game
        this.initialStack = startingStack; // Store initial stack for rebuy
        this.levelUpInterval = levelUpInterval; // Store for timer
        this.gameStartTime = Date.now(); // Track game start time
        
        // Start tournament timer if in tournament mode
        if (gameMode === 'tournament') {
          this.startTournamentTimer();
        }
        
        this.switchToGameScreen();
        this.updateGameUI();
        this.saveGameState(); // Save initial state;
      } else {
        alert('Error starting game: ' + result.error);
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  }

  switchToGameScreen() {
    document.getElementById('setup-screen').classList.remove('active');
    document.getElementById('game-screen').classList.add('active');
    
    // Setup hand history toggle button
    const historyToggle = document.getElementById('historyToggle');
    if (historyToggle) {
      historyToggle.addEventListener('click', () => {
        const handHistory = document.getElementById('handHistory');
        handHistory.classList.toggle('expanded');
      });
    }
  }

  async updateGameUI() {
    if (!this.gameInProgress) return;

    this.gameState = await window.electronAPI.getGameState();
    
    if (!this.gameState) return;

    // Update game type
    const gameTypeDisplay = document.getElementById('gameTypeDisplay');
    if (gameTypeDisplay) {
      gameTypeDisplay.textContent = this.gameState.gameMode === 'tournament' ? 'Tournament' : 'Cash Game';
    }

    // Update info panel
    const potElement = document.getElementById('potAmount');
    if (potElement) {
      potElement.textContent = this.gameState.pot;
    }
    
    // Update pot on the table
    const tablePotElement = document.getElementById('tablePotAmount');
    if (tablePotElement) {
      tablePotElement.textContent = this.gameState.pot;
    }
    
    document.getElementById('handNumber').textContent = this.gameState.handNumber;
    document.getElementById('currentStreet').textContent = this.capitalizeStreet(this.gameState.currentStreet);
    document.getElementById('blindsAmount').textContent = 
      `${this.gameState.blinds.small}/${this.gameState.blinds.big}`;

    // Update tournament-specific info
    if (this.gameState.gameMode === 'tournament') {
      document.getElementById('nextBlindsSection').style.display = 'flex';
      document.getElementById('blindTimerSection').style.display = 'flex';
      
      // Display next blinds
      if (this.gameState.nextBlinds) {
        document.getElementById('nextBlindsAmount').textContent = 
          `${this.gameState.nextBlinds.small}/${this.gameState.nextBlinds.big}`;
      }
    } else {
      document.getElementById('nextBlindsSection').style.display = 'none';
      document.getElementById('blindTimerSection').style.display = 'none';
    }

    // Update community cards
    this.renderCommunityCards(this.gameState.communityCards);

    // Update players
    this.renderPlayers(this.gameState.players);

    // Update action panel for current player
    if (this.gameState.currentStreet !== 'showdown') {
      this.updateActionPanel(this.gameState);
    } else {
      this.showShowdown(this.gameState);
    }
  }

  capitalizeStreet(street) {
    const map = {
      'preflop': 'Preflop',
      'flop': 'Flop',
      'turn': 'Turn',
      'river': 'River',
      'showdown': 'Showdown'
    };
    return map[street] || street;
  }

  renderCommunityCards(cards) {
    const container = document.getElementById('communityCards');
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

  renderPlayers(players) {
    const playerInfoContainer = document.getElementById('playerInfoContainer');
    const playerCardsContainer = document.getElementById('playerCardsContainer');
    const pokerTable = document.querySelector('.poker-table');
    
    if (!playerInfoContainer || !playerCardsContainer || !pokerTable) return;

    playerInfoContainer.innerHTML = '';
    playerCardsContainer.innerHTML = '';

    // Get table dimensions
    const rect = pokerTable.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const centerX = width / 2;
    const centerY = height / 2;

    // Ellipse radii for player positioning
    const radiusX = (width / 2) * 0.75;
    const radiusY = (height / 2) * 0.70;

    const n = players.length;

    players.forEach((player, i) => {
      // ===== PLAYER INFO SECTION (outside table) =====
      const playerEl = document.createElement('div');
      playerEl.className = 'player-seat';
      
      if (player.folded) playerEl.classList.add('folded');
      if (player.allIn) playerEl.classList.add('allin');
      if (this.gameState.currentToAct === i) playerEl.classList.add('current-to-act');
      if (i === this.gameState.dealerButton) playerEl.classList.add('dealer-button');

      let positionLabel = '';
      if (i === this.gameState.dealerButton) positionLabel = ' (D)';
      else if (i === (this.gameState.dealerButton + 1) % n) positionLabel = ' (SB)';
      else if (i === (this.gameState.dealerButton + 2) % n) positionLabel = ' (BB)';

      const positionLabelHtml = positionLabel ? `<div class="player-position-label">${positionLabel}</div>` : '';

      playerEl.innerHTML = `
        <div class="player-name">${player.name}</div>
        <div class="player-stack">$${player.stack}</div>
        <div class="player-bet">Bet: $${player.bet}</div>
        <div class="player-type">${this.formatPlayerType(player.playerType)}</div>
        ${positionLabelHtml}
      `;

      // Position around ellipse
      const angle = (i / n) * 2 * Math.PI;
      const x = centerX + radiusX * Math.cos(angle);
      const y = centerY + radiusY * Math.sin(angle);

      playerEl.style.left = x + 'px';
      playerEl.style.top = y + 'px';

      playerInfoContainer.appendChild(playerEl);

      // ===== PLAYER CARDS ON TABLE =====
      // Only show cards if not folded
      if (!player.folded) {
        const showdown = this.gameState.currentStreet === 'showdown';
        const isLocal = (this.localPlayerIndex === i);

        const cardStr = (player.cards || []).map(c => {
          const toNotation = (card) => {
            if (!card) return '?';
            if (typeof card.toString === 'function') return card.toString();
            const rankMap = { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: 'T', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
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

        const cardsEl = document.createElement('div');
        cardsEl.className = 'player-card';
        cardsEl.textContent = cardStr;
        cardsEl.style.left = x + 'px';
        cardsEl.style.top = (y + 75) + 'px'; // Position at bottom of player seat
        playerCardsContainer.appendChild(cardsEl);
      }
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
    const isPostFlop = gameState.currentStreet !== 'preflop';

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
      // Can fold or call/check
      const foldBtn = document.createElement('button');
      foldBtn.textContent = 'Fold';
      foldBtn.className = 'button button-action button-danger';
      foldBtn.onclick = () => this.playerFold(gameState.currentToAct);
      actionButtons.appendChild(foldBtn);

      // Postflop: show "Check" if it's the first action of the street and no bet yet
      // Otherwise show "Call" with amount
      if (isPostFlop && toCall === 0) {
        const checkBtn = document.createElement('button');
        checkBtn.textContent = 'Check';
        checkBtn.className = 'button button-action button-success';
        checkBtn.onclick = () => this.playerCheck(gameState.currentToAct);
        actionButtons.appendChild(checkBtn);
      } else {
        const callBtn = document.createElement('button');
        callBtn.textContent = `Call $${toCall}`;
        callBtn.className = 'button button-action button-success';
        callBtn.onclick = () => this.playerCall(gameState.currentToAct);
        actionButtons.appendChild(callBtn);
      }
    }

    // Raise button
    const raiseBtn = document.createElement('button');
    raiseBtn.textContent = 'Raise';
    raiseBtn.className = 'button button-action button-warning';
    raiseBtn.onclick = () => this.showBetInput('Raise', maxRaise, toCall > 0 ? toCall : 1);
    actionButtons.appendChild(raiseBtn);

    // All In button
    const allInBtn = document.createElement('button');
    allInBtn.textContent = 'All In';
    allInBtn.className = 'button button-action';
    allInBtn.onclick = () => this.playerAllIn(gameState.currentToAct);
    actionButtons.appendChild(allInBtn);
  }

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

  logAction(playerName, action, amount = null) {
    let actionStr = `${playerName}: `;
    
    if (action === 'fold') {
      actionStr += 'Folds';
    } else if (action === 'check') {
      actionStr += 'Checks';
    } else if (action === 'call') {
      actionStr += 'Calls';
    } else if (action === 'raise') {
      actionStr += `Raises to $${amount}`;
    } else if (action === 'bet') {
      actionStr += `Bets $${amount}`;
    } else if (action === 'allin') {
      actionStr += 'Goes All-In';
    }
    
    this.handActions.push(actionStr);
    
    // Display in the recent action display at bottom center
    this.showRecentAction(actionStr);
  }
  
  showRecentAction(actionText) {
    const displayEl = document.getElementById('recentActionDisplay');
    if (!displayEl) return;
    
    displayEl.textContent = actionText;
    displayEl.classList.add('visible');
    
    // Clear any existing timeout
    if (this.recentActionTimeout) {
      clearTimeout(this.recentActionTimeout);
    }
    
    // Hide after 3 seconds
    this.recentActionTimeout = setTimeout(() => {
      displayEl.classList.remove('visible');
    }, 3000);
  }

  async playerFold(playerIndex) {
    const playerName = this.gameState.players[playerIndex].name;
    this.logAction(playerName, 'fold');
    
    const result = await window.electronAPI.fold(playerIndex);
    if (result.success) {
      this.gameState = result.gameState;
      this.updateGameUI();
    }
  }

  async playerCall(playerIndex) {
    const playerName = this.gameState.players[playerIndex].name;
    this.logAction(playerName, 'call');
    
    const result = await window.electronAPI.checkCall(playerIndex);
    if (result.success) {
      this.gameState = result.gameState;
      this.updateGameUI();
    }
  }

  playerCheck(playerIndex) {
    const playerName = this.gameState.players[playerIndex].name;
    this.logAction(playerName, 'check');
    this.playerCall(playerIndex);
  }

  async playerRaise(playerIndex, amount) {
    const playerName = this.gameState.players[playerIndex].name;
    this.logAction(playerName, 'raise', amount);
    
    const result = await window.electronAPI.raiseBet(playerIndex, amount);
    if (result.success) {
      this.gameState = result.gameState;
      this.updateGameUI();
    }
  }

  async playerAllIn(playerIndex) {
    try {
      const playerName = this.gameState.players[playerIndex].name;
      this.logAction(playerName, 'allin');
      
      console.log(`Player ${playerName} going all-in at index ${playerIndex}`);
      const result = await window.electronAPI.allIn(playerIndex);
      console.log('All-in result:', result);
      
      if (result && result.success) {
        this.gameState = result.gameState;
        this.updateGameUI();
      } else if (result && result.error) {
        console.error('All-in error:', result.error);
        alert('Error during all-in: ' + result.error);
      } else {
        console.error('Unexpected all-in result:', result);
        alert('Unexpected error during all-in');
      }
    } catch (error) {
      console.error('All-in exception:', error);
      alert('Exception during all-in: ' + error.message);
    }
  }

  showShowdown(gameState) {
    // Show action panel with Next Hand/Rebuy buttons
    const actionPanel = document.getElementById('actionPanel');
    actionPanel.style.display = 'block';
    
    // Clear and populate action buttons
    const actionButtons = document.getElementById('actionButtons');
    actionButtons.innerHTML = '';
    
    // Check for busted players (zero or negative chips) who are the human player
    const bustedPlayers = gameState.players.filter(p => p.stack <= 0 && p.playerType === 'human');
    
    if (bustedPlayers.length > 0) {
      // Player has busted out - show rebuy options in action panel
      const reBuyBtn = document.createElement('button');
      reBuyBtn.textContent = `Re-buy ($${this.initialStack})`;
      reBuyBtn.className = 'button button-action button-primary';
      reBuyBtn.onclick = () => this.reBuy(gameState);
      actionButtons.appendChild(reBuyBtn);
      
      const mainMenuBtn = document.createElement('button');
      mainMenuBtn.textContent = 'Main Menu';
      mainMenuBtn.className = 'button button-action button-secondary';
      mainMenuBtn.onclick = () => this.goMainMenu();
      actionButtons.appendChild(mainMenuBtn);
    } else {
      // Normal next hand button in action panel
      const nextBtn = document.createElement('button');
      nextBtn.textContent = 'Next Hand';
      nextBtn.className = 'button button-action button-primary';
      nextBtn.onclick = () => this.nextHand();
      actionButtons.appendChild(nextBtn);
    }
    
    // Populate hand history content with results
    const historyContent = document.getElementById('historyContent');
    historyContent.innerHTML = '';
    
    // Create a container for the summary (always visible when collapsed)
    const summaryDiv = document.createElement('div');
    summaryDiv.className = 'history-summary';
    
    // Create a container for detailed history (only visible when expanded)
    const detailsDiv = document.createElement('div');
    detailsDiv.className = 'history-details';
    
    // Show most recent action in summary
    if (this.handActions.length > 0) {
      const reversedActions = [...this.handActions].reverse();
      const recentActionP = document.createElement('p');
      recentActionP.style.fontSize = '0.85em';
      recentActionP.style.margin = '0 0 8px 0';
      recentActionP.style.color = '#f39c12';
      recentActionP.textContent = `Last: ${reversedActions[0]}`;
      summaryDiv.appendChild(recentActionP);
      
      // Add all actions to details div for expanded view
      const actionsTitle = document.createElement('h4');
      actionsTitle.style.color = '#f39c12';
      actionsTitle.style.marginTop = '0';
      actionsTitle.style.marginBottom = '6px';
      actionsTitle.style.fontSize = '0.9em';
      actionsTitle.textContent = 'All Actions:';
      detailsDiv.appendChild(actionsTitle);
      
      reversedActions.forEach(action => {
        const actionP = document.createElement('p');
        actionP.style.fontSize = '0.8em';
        actionP.style.margin = '2px 0';
        actionP.textContent = action;
        detailsDiv.appendChild(actionP);
      });
      
      const hr = document.createElement('hr');
      hr.style.margin = '8px 0';
      hr.style.border = 'none';
      hr.style.borderTop = '1px solid #34495e';
      detailsDiv.appendChild(hr);
    }
    
    // Count non-folded players
    const activePlayers = gameState.players.filter(p => !p.folded);
    const showAllHands = activePlayers.length > 1; // Show all cards if multiple players reached showdown
    
    // Show winning hand name (in details)
    if (gameState.winningHandName) {
      const winningHandP = document.createElement('p');
      winningHandP.style.fontWeight = 'bold';
      winningHandP.style.color = '#2ecc71';
      winningHandP.textContent = `Winning Hand: ${gameState.winningHandName}`;
      detailsDiv.appendChild(winningHandP);
    }
    
    // Show all active players' hands if multiple reached showdown (in details)
    if (showAllHands) {
      activePlayers.forEach(player => {
        const isWinner = gameState.winners.includes(player.id);
        const cards = player.cards.join(' ');
        const winnerText = isWinner ? ' (WINNER)' : '';
        const handP = document.createElement('p');
        handP.textContent = `${player.name}: ${cards}${winnerText}`;
        if (isWinner) {
          handP.style.color = '#2ecc71';
          handP.style.fontWeight = 'bold';
        }
        detailsDiv.appendChild(handP);
      });
    } else {
      // Only one player didn't fold - just show winner name (in details)
      gameState.winners.forEach(winnerId => {
        const winner = gameState.players.find(p => p.id === winnerId);
        if (winner) {
          const winnerP = document.createElement('p');
          winnerP.textContent = `${winner.name} wins!`;
          detailsDiv.appendChild(winnerP);
        }
      });
    }

    // Add summary and details to content
    historyContent.appendChild(summaryDiv);
    historyContent.appendChild(detailsDiv);
    
    // Check for busted players (any player with stack <= 0) and announce
    const allBustedPlayers = gameState.players.filter(p => p.stack <= 0);
    if (allBustedPlayers.length > 0) {
      allBustedPlayers.forEach(bustedPlayer => {
        const bustMsg = `${bustedPlayer.name} has busted!`;
        
        // Show in recent action display
        this.showRecentAction(bustMsg);
        
        // Add to hand history
        const bustP = document.createElement('p');
        bustP.style.color = '#e74c3c';
        bustP.style.fontWeight = 'bold';
        bustP.style.margin = '8px 0';
        bustP.textContent = bustMsg;
        detailsDiv.appendChild(bustP);
      });
    }

    if (gameState.gameOver) {
      const gameOverMsg = document.createElement('p');
      gameOverMsg.textContent = 'Tournament Over!';
      gameOverMsg.style.fontWeight = 'bold';
      gameOverMsg.style.margin = '8px 0';
      summaryDiv.appendChild(gameOverMsg);
    }
  }
  
  async reBuy(gameState) {
    // Find human player and reset their stack
    const humanPlayer = gameState.players.find(p => p.playerType === 'human');
    if (humanPlayer) {
      // Re-buy to initial stack
      const result = await window.electronAPI.reBuyPlayer(humanPlayer.id);
      if (result.success) {
        this.gameState = result.gameState;
        this.updateGameUI();
      }
    }
  }
  
  goMainMenu() {
    // Return to main menu and reset game state
    this.gameInProgress = false;
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.gameState = null;
    this.handActions = [];
    this.gameStartTime = null;
    this.levelUpInterval = 0;
    this.initialStack = 0;
    this.gameConfig = null;
    
    // Clear saved game
    this.clearSavedGame();
    
    // Switch screens
    document.getElementById('game-screen').classList.remove('active');
    document.getElementById('setup-screen').classList.add('active');
  }

  async nextHand() {
    this.handActions = []; // Reset actions for new hand
    const result = await window.electronAPI.nextHand();
    if (result.success) {
      if (result.gameOver) {
        alert('Tournament is over!');
        this.resetGame();
      } else {
        this.gameState = result.gameState;
        this.updateGameUI();
      }
    }
  }

  resetGame() {
    this.gameInProgress = false;
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    document.getElementById('game-screen').classList.remove('active');
    document.getElementById('setup-screen').classList.add('active');
  }

  startTournamentTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }

    // Update timer every second
    this.timerInterval = setInterval(() => {
      this.updateTournamentTimer();
    }, 1000);
  }

  updateTournamentTimer() {
    const timerDisplay = document.getElementById('blindsTimer');
    if (!timerDisplay) return;

    const elapsedMs = Date.now() - this.gameStartTime;
    const intervalMs = this.levelUpInterval * 60 * 1000;
    const remainingMs = intervalMs - (elapsedMs % intervalMs);
    
    const minutes = Math.floor(remainingMs / 60000);
    const seconds = Math.floor((remainingMs % 60000) / 1000);
    
    timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }
}

const gameController = new GameController();
