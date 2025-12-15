const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const PokerGame = require('../game/PokerGame');
const BasicBot = require('../ai/BasicBot');
const MLBot = require('../ai/MLBot');

let mainWindow;
let currentGame = null;

// Disable hardware acceleration to avoid GPU process crashes on some Windows setups
try {
  app.disableHardwareAcceleration();
} catch (e) {
  // ignore if not available yet; will still work when called early in runtime
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  // Open DevTools in dev mode
  if (process.argv.includes('--dev')) {
    // use webContents to open DevTools
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// IPC Handlers

ipcMain.handle('start-game', async (event, config) => {
  try {
    currentGame = new PokerGame(config);
    currentGame.startNewHand();
    
    // Initialize bot instances
    currentGame.players.forEach(player => {
      if (player.playerType === 'basic_bot') {
        player.bot = new BasicBot(player);
      } else if (player.playerType === 'ml_bot') {
        player.bot = new MLBot(player);
      }
    });

    // Let bots act immediately if they are first to act
    await processBotActions();

    // push initial state to renderer
    if (mainWindow && currentGame) {
      mainWindow.webContents.send('game-state-updated', currentGame.getGameState());
    }

    return { success: true, gameState: currentGame.getGameState() };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('restore-game', async (event, savedGameState) => {
  try {
    // Note: We can't fully restore the PokerGame object from JSON
    // We need to create a new game and then restore its state
    // This is a simplified restoration - for full restoration,
    // we'd need to serialize/deserialize the entire game state including deck, etc.
    
    // For now, just return success if we have saved state
    // The renderer will handle displaying the saved state
    if (savedGameState) {
      return { success: true, gameState: savedGameState };
    }
    return { success: false, error: 'No saved state provided' };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-game-state', async () => {
  if (!currentGame) return null;
  return currentGame.getGameState();
});

ipcMain.handle('player-action', async (event, playerIndex, action, amount) => {
  try {
    if (!currentGame) {
      return { success: false, error: 'No game in progress' };
    }

    // VALIDATION FIX: Verify player exists and can act
    const player = currentGame.players[playerIndex];
    if (!player || !player.canAct()) {
      return { success: false, error: 'Player cannot act at this time' };
    }

    currentGame.playerAction(playerIndex, action, amount);
    
    // Process bot actions
    await processBotActions();

    // push updated state after action(s)
    if (mainWindow && currentGame) {
      mainWindow.webContents.send('game-state-updated', currentGame.getGameState());
    }

    // Check if hand is over
    if (currentGame.currentStreet === 'showdown') {
      return {
        success: true,
        gameState: currentGame.getGameState(),
        handOver: true
      };
    }

    return { success: true, gameState: currentGame.getGameState() };
  } catch (error) {
    console.error('Player action error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('next-hand', async () => {
  try {
    if (!currentGame) {
      return { success: false, error: 'No game in progress' };
    }

    if (currentGame.gameOver && currentGame.config.gameMode === 'tournament') {
      return {
        success: true,
        gameState: currentGame.getGameState(),
        gameOver: true
      };
    }

    currentGame.startNewHand();
    
    // Initialize bots for new hand
    currentGame.players.forEach(player => {
      if (!player.bot && player.playerType === 'basic_bot') {
        player.bot = new BasicBot(player);
      } else if (!player.bot && player.playerType === 'ml_bot') {
        player.bot = new MLBot(player);
      }
    });

    await processBotActions();

    // push updated state for new hand
    if (mainWindow && currentGame) {
      mainWindow.webContents.send('game-state-updated', currentGame.getGameState());
    }

    return { success: true, gameState: currentGame.getGameState() };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

async function processBotActions() {
  while (currentGame && currentGame.currentStreet !== 'showdown') {
    const currentPlayer = currentGame.getCurrentPlayer();
    
    if (!currentPlayer || !currentPlayer.canAct()) {
      break;
    }
    
    if (currentPlayer.playerType === 'human') {
      break;
    }

    if (!currentPlayer.bot || typeof currentPlayer.bot.getAction !== 'function') {
      console.error('Bot not properly initialized for player:', currentPlayer.name);
      const playerIndex = currentGame.players.indexOf(currentPlayer);
      if (playerIndex !== -1 && currentPlayer.canAct()) {
        currentGame.playerAction(playerIndex, 'fold');
      }
      break;
    }

    // Simulate bot thinking
    await new Promise(resolve => setTimeout(resolve, 500));

    try {
      const playerIndex = currentGame.players.indexOf(currentPlayer);
      
      if (playerIndex === -1) {
        console.error('Current player not found in players array');
        break;
      }

      const decision = await currentPlayer.bot.getAction(currentGame.getGameState());
      
      if (!decision || !decision.action) {
        console.error('Invalid bot decision:', decision);
        currentGame.playerAction(playerIndex, decision.action, decision.amount || 0);
      } else {
        currentGame.playerAction(playerIndex, decision.action, decision.amount || 0);
        
        // Send bot action to renderer for logging
        if (mainWindow) {
          mainWindow.webContents.send('bot-action', {
            playerName: currentPlayer.name,
            action: decision.action,
            amount: decision.amount || 0
          });
        }
      }
      
      if (mainWindow && currentGame) {
        mainWindow.webContents.send('game-state-updated', currentGame.getGameState());
      }
    } catch (error) {
      console.error('Bot action error for', currentPlayer.name, ':', error);
      const playerIndex = currentGame.players.indexOf(currentPlayer);
      if (playerIndex !== -1 && currentPlayer.canAct()) {
        currentGame.playerAction(playerIndex, 'fold');
      }
    }
  }
}

ipcMain.handle('fold', async (event, playerIndex) => {
  try {
    currentGame.playerAction(playerIndex, 'fold');
    await processBotActions();
    return { success: true, gameState: currentGame.getGameState() };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('check-call', async (event, playerIndex) => {
  try {
    const player = currentGame.players[playerIndex];
    const maxBet = Math.max(...currentGame.players.map(p => p.bet));
    
    if (player.bet === maxBet) {
      currentGame.playerAction(playerIndex, 'check');
    } else {
      currentGame.playerAction(playerIndex, 'call');
    }
    
    await processBotActions();
    return { success: true, gameState: currentGame.getGameState() };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('raise-bet', async (event, playerIndex, amount) => {
  try {
    currentGame.playerAction(playerIndex, 'raise', amount);
    await processBotActions();
    return { success: true, gameState: currentGame.getGameState() };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('all-in', async (event, playerIndex) => {
  try {
    console.log(`Processing all-in for player at index ${playerIndex}`);
    currentGame.playerAction(playerIndex, 'allin');
    console.log('Player action processed, processing bot actions');
    await processBotActions();
    console.log('Bot actions processed, returning game state');
    return { success: true, gameState: currentGame.getGameState() };
  } catch (error) {
    console.error('All-in handler error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('re-buy-player', async (event, playerId) => {
  try {
    if (!currentGame) {
      return { success: false, error: 'No game in progress' };
    }

    const player = currentGame.players.find(p => p.id === playerId);
    if (!player) {
      return { success: false, error: 'Player not found' };
    }

    // Re-buy the player to initial stack
    player.stack = currentGame.config.startingStack;
    
    // Start a new hand
    currentGame.startNewHand();
    
    // Initialize bots for new hand
    currentGame.players.forEach(p => {
      if (p.playerType === 'basic_bot') {
        p.bot = new BasicBot(p);
      } else if (p.playerType === 'ml_bot') {
        p.bot = new MLBot(p);
      }
    });

    await processBotActions();

    return { success: true, gameState: currentGame.getGameState() };
  } catch (error) {
    console.error('Re-buy error:', error);
    return { success: false, error: error.message };
  }
});

