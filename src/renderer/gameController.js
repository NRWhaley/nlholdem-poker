// Import modules
import { UIManager } from './modules/uiManager.js';
import { ActionLogger } from './modules/actionLogger.js';
import { CardRenderer } from './modules/cardRenderer.js';
import { GameStateManager } from './modules/gameStateManager.js';
import { PlayerRenderer } from './modules/playerRenderer.js';
import { TournamentTimer } from './modules/tournamentTimer.js';
import { getRandomBotName } from './utils/formatters.js';

class GameController {
  constructor() {
    // Initialize modules
    this.ui = new UIManager();
    this.logger = new ActionLogger();
    this.cardRenderer = new CardRenderer();
    this.stateManager = new GameStateManager();
    this.playerRenderer = new PlayerRenderer(this.cardRenderer);
    this.tournamentTimer = new TournamentTimer();
    
    // Game state
    this.gameState = null;
    this.currentPlayerIndex = -1;
    this.localPlayerIndex = null;
    this.gameInProgress = false;
    this.initialStack = 0;
    this.gameConfig = null;
    this.playerName = this.stateManager.loadPlayerName();
    
    // Initialize
    this.setupUI();
    this.setupGameUI();
    this.attemptRestoreGame();
  }


  setupUI() {
    const numPlayersSelect = document.getElementById('numPlayers');
    const startGameBtn = document.getElementById('startGameBtn');
    const playerNameInput = document.getElementById('playerName');
    
    if (!numPlayersSelect || !startGameBtn) {
      console.error('Required UI elements not found!');
      return;
    }
    
    // Set up player name input
    if (playerNameInput) {
      playerNameInput.value = this.playerName || 'Player';
      playerNameInput.addEventListener('input', (e) => {
        this.playerName = e.target.value.trim();
        this.stateManager.savePlayerName(this.playerName);
        
        // Sync with player config if it exists
        const playerConfigs = document.getElementById('player-configs');
        if (playerConfigs) {
          const firstPlayerInput = playerConfigs.querySelector('.player-config:first-child input[type="text"]');
          if (firstPlayerInput) {
            firstPlayerInput.value = this.playerName;
          }
        }
      });
    }
    
    // Set up collapsible sections
    this.setupCollapsibleSections();
    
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
          this.logger.logAction(actionData.playerName, actionData.action, actionData.amount);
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
        handActions: this.logger.getHandActions(),
        gameStartTime: this.tournamentTimer.getStartTime(),
        levelUpInterval: this.tournamentTimer.getInterval(),
        initialStack: this.initialStack,
        gameConfig: this.gameConfig
      };
      this.stateManager.saveGame(saveData);
    } catch (error) {
      console.error('Failed to save game state:', error);
    }
  }
  
  async attemptRestoreGame() {
    try {
      const saveData = this.stateManager.loadGame();
      if (!saveData) return;
      
      // Ask user if they want to resume
      if (confirm('A saved game was found. Do you want to resume?')) {
        // Restore game state via IPC
        const result = await window.electronAPI.restoreGame(saveData.gameState);
        
        if (result.success) {
          this.gameState = result.gameState;
          this.gameInProgress = saveData.gameInProgress;
          this.localPlayerIndex = saveData.localPlayerIndex;
          
          // Restore action logger state
          if (saveData.handActions) {
            saveData.handActions.forEach(action => {
              this.logger.handActions.push(action);
            });
          }
          
          // Restore tournament timer state
          if (saveData.gameStartTime) {
            this.tournamentTimer.setStartTime(saveData.gameStartTime);
            this.tournamentTimer.setInterval(saveData.levelUpInterval);
          }
          
          this.initialStack = saveData.initialStack;
          this.gameConfig = saveData.gameConfig;
          
          // Switch to game screen
          this.ui.switchToGameScreen();
          
          // Start tournament timer if in tournament mode
          if (this.gameState.gameMode === 'tournament') {
            this.tournamentTimer.start(this.tournamentTimer.getInterval());
          }
          
          this.updateGameUI();
        }
      } else {
        // Clear the save
        this.stateManager.clearGame();
      }
    } catch (error) {
      console.error('Failed to restore game:', error);
      this.stateManager.clearGame();
    }
  }
  
  clearSavedGame() {
    this.stateManager.clearGame();
  }

  setupCollapsibleSections() {
    // Game Settings Toggle
    const gameSettingsToggle = document.getElementById('gameSettingsToggle');
    const gameSettingsContent = document.getElementById('gameSettingsContent');
    
    if (gameSettingsToggle && gameSettingsContent) {
      gameSettingsToggle.addEventListener('click', () => {
        gameSettingsToggle.classList.toggle('active');
        gameSettingsContent.classList.toggle('expanded');
      });
    }
    
    // Player Configuration Toggle
    const playerConfigToggle = document.getElementById('playerConfigToggle');
    const playerConfigContent = document.getElementById('playerConfigContent');
    
    if (playerConfigToggle && playerConfigContent) {
      playerConfigToggle.addEventListener('click', () => {
        playerConfigToggle.classList.toggle('active');
        playerConfigContent.classList.toggle('expanded');
      });
    }
  }

  setupGameUI() {
    // Will be populated when game starts
  }

  updatePlayerConfigs(numPlayers) {
    const container = document.getElementById('player-configs');
    if (!container) {
      console.error('player-configs container not found!');
      return;
    }
    console.log('Updating player configs for', numPlayers, 'players');
    container.innerHTML = '';

    for (let i = 0; i < numPlayers; i++) {
      const playerDiv = document.createElement('div');
      playerDiv.className = 'player-config';
      
      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.placeholder = `Player ${i + 1}`;
      
      if (i === 0) {
        // First player is the human - use the name from main input or saved name
        const playerNameInput = document.getElementById('playerName');
        const currentName = playerNameInput ? playerNameInput.value : (this.playerName || 'Player');
        nameInput.value = currentName;
        // Sync with main player name input
        nameInput.addEventListener('input', (e) => {
          const newName = e.target.value.trim();
          this.playerName = newName;
          if (playerNameInput) {
            playerNameInput.value = newName;
          }
          this.stateManager.savePlayerName(newName);
        });
      } else {
        nameInput.value = getRandomBotName();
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
        this.logger.resetHandActions(); // Reset hand actions for new game
        this.initialStack = startingStack; // Store initial stack for rebuy
        
        // Start tournament timer if in tournament mode
        if (gameMode === 'tournament') {
          this.tournamentTimer.start(levelUpInterval);
        }
        
        this.ui.switchToGameScreen();
        this.updateGameUI();
        this.saveGameState(); // Save initial state;
      } else {
        alert('Error starting game: ' + result.error);
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  }

  async updateGameUI() {
    if (!this.gameInProgress) return;

    this.gameState = await window.electronAPI.getGameState();
    
    if (!this.gameState) return;

    // Update game info via UIManager
    this.ui.updateGameType(this.gameState.gameMode);
    this.ui.updatePot(this.gameState.pot);
    this.ui.updateGameInfo(
      this.gameState.handNumber,
      this.gameState.currentStreet,
      this.gameState.blinds
    );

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
    this.cardRenderer.renderCommunityCards(
      this.ui.elements.communityCards,
      this.gameState.communityCards
    );

    // Update players
    this.playerRenderer.renderPlayers(
      this.gameState.players,
      this.localPlayerIndex,
      this.gameState
    );

    // Update hand history display
    this.logger.renderHandHistory(this.ui.elements.historyContent, this.gameState);

    // Update action panel for current player
    if (this.gameState.currentStreet !== 'showdown') {
      this.updateActionPanel(this.gameState);
    } else {
      this.showShowdown(this.gameState);
    }
  }

  updateActionPanel(gameState) {
    const currentPlayer = gameState.players[gameState.currentToAct];
    
    if (currentPlayer.playerType !== 'human') {
      this.ui.hideActionPanel();
      return;
    }

    this.ui.showActionPanel();
    this.ui.updateActionPanelPlayer(currentPlayer.name, currentPlayer.stack);

    const maxBet = Math.max(...gameState.players.map(p => p.bet));
    const toCall = maxBet - currentPlayer.bet;
    const maxRaise = currentPlayer.stack + currentPlayer.bet;
    const isPostFlop = gameState.currentStreet !== 'preflop';

    this.ui.clearActionButtons();

    // Check/Fold buttons
    if (toCall === 0) {
      // Can check or bet
      this.ui.addActionButton('Check', 'button-success', () => this.playerCheck(gameState.currentToAct));
      this.ui.addActionButton('Bet', 'button-primary', () => this.showBetInput('Bet', maxRaise));
    } else {
      // Can fold or call/check
      this.ui.addActionButton('Fold', 'button-danger', () => this.playerFold(gameState.currentToAct));

      // Postflop: show "Check" if it's the first action of the street and no bet yet
      // Otherwise show "Call" with amount
      if (isPostFlop && toCall === 0) {
        this.ui.addActionButton('Check', 'button-success', () => this.playerCheck(gameState.currentToAct));
      } else {
        this.ui.addActionButton(`Call $${toCall}`, 'button-success', () => this.playerCall(gameState.currentToAct));
      }
    }

    // Raise button
    this.ui.addActionButton('Raise', 'button-warning', () => this.showBetInput('Raise', maxRaise, toCall > 0 ? toCall : 1));

    // All In button
    this.ui.addActionButton('All In', '', () => this.playerAllIn(gameState.currentToAct));
  }

  showBetInput(actionType, maxAmount, minAmount = 0) {
    this.ui.showBetInput(
      actionType,
      maxAmount,
      minAmount,
      (amount) => {
        if (actionType === 'Bet' || actionType === 'Raise') {
          this.playerRaise(this.gameState.currentToAct, amount);
        }
      },
      () => {
        // Cancel action - nothing to do
      }
    );
  }

  async playerFold(playerIndex) {
    const playerName = this.gameState.players[playerIndex].name;
    this.logger.logAction(playerName, 'fold');
    
    const result = await window.electronAPI.fold(playerIndex);
    if (result.success) {
      this.gameState = result.gameState;
      this.updateGameUI();
    }
  }

  async playerCall(playerIndex) {
    const playerName = this.gameState.players[playerIndex].name;
    this.logger.logAction(playerName, 'call');
    
    const result = await window.electronAPI.checkCall(playerIndex);
    if (result.success) {
      this.gameState = result.gameState;
      this.updateGameUI();
    }
  }

  playerCheck(playerIndex) {
    const playerName = this.gameState.players[playerIndex].name;
    this.logger.logAction(playerName, 'check');
    this.playerCall(playerIndex);
  }

  async playerRaise(playerIndex, amount) {
    const playerName = this.gameState.players[playerIndex].name;
    this.logger.logAction(playerName, 'raise', amount);
    
    const result = await window.electronAPI.raiseBet(playerIndex, amount);
    if (result.success) {
      this.gameState = result.gameState;
      this.updateGameUI();
    }
  }

  async playerAllIn(playerIndex) {
    try {
      const playerName = this.gameState.players[playerIndex].name;
      this.logger.logAction(playerName, 'allin');
      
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
    this.ui.showActionPanel();
    this.ui.clearActionButtons();
    
    // Check for busted players (zero or negative chips) who are the human player
    const bustedPlayers = gameState.players.filter(p => p.stack <= 0 && p.playerType === 'human');
    
    if (bustedPlayers.length > 0) {
      // Player has busted out - show rebuy options in action panel
      this.ui.addActionButton(`Re-buy ($${this.initialStack})`, 'button-primary', () => this.reBuy(gameState));
      this.ui.addActionButton('Main Menu', 'button-secondary', () => this.goMainMenu());
    } else {
      // Normal next hand button in action panel
      this.ui.addActionButton('Next Hand', 'button-primary', () => this.nextHand());
    }
    
    // Announce winner(s)
    if (gameState.winners && gameState.winners.length > 0) {
      gameState.winners.forEach(winnerId => {
        const winner = gameState.players.find(p => p.id === winnerId);
        if (winner) {
          const winMsg = gameState.winningHandName 
            ? `${winner.name} wins with ${gameState.winningHandName}!`
            : `${winner.name} wins!`;
          this.logger.showRecentAction(winMsg);
        }
      });
    }
    
    // Render hand history with action logger
    this.logger.renderHandHistory(this.ui.elements.historyContent, gameState);
    
    // Check for busted players (any player with stack <= 0) and announce
    const allBustedPlayers = gameState.players.filter(p => p.stack <= 0);
    if (allBustedPlayers.length > 0) {
      allBustedPlayers.forEach(bustedPlayer => {
        const bustMsg = `${bustedPlayer.name} has busted!`;
        this.logger.showRecentAction(bustMsg);
      });
    }

    if (gameState.gameOver) {
      const gameOverMsg = document.createElement('p');
      gameOverMsg.textContent = 'Tournament Over!';
      gameOverMsg.style.fontWeight = 'bold';
      gameOverMsg.style.margin = '8px 0';
      this.ui.elements.historyContent.appendChild(gameOverMsg);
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
    this.tournamentTimer.stop();
    this.gameState = null;
    this.logger.resetHandActions();
    this.initialStack = 0;
    this.gameConfig = null;
    
    // Clear saved game
    this.clearSavedGame();
    
    // Switch screens
    this.ui.switchToSetupScreen();
  }

  async nextHand() {
    this.logger.resetHandActions(); // Reset actions for new hand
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
    this.tournamentTimer.stop();
    this.ui.switchToSetupScreen();
  }
}

// Initialize when DOM is ready
// Module scripts are deferred by default, so DOM should be ready
// But we'll add extra safety check
function initializeGame() {
  const gameController = new GameController();
  window.gameController = gameController; // Make accessible for debugging
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeGame);
} else {
  // DOM already loaded (most likely case with module scripts)
  initializeGame();
}
