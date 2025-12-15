const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  startGame: (config) => ipcRenderer.invoke('start-game', config),
  restoreGame: (gameState) => ipcRenderer.invoke('restore-game', gameState),
  getGameState: () => ipcRenderer.invoke('get-game-state'),
  playerAction: (playerIndex, action, amount) => 
    ipcRenderer.invoke('player-action', playerIndex, action, amount),
  nextHand: () => ipcRenderer.invoke('next-hand'),
  fold: (playerIndex) => ipcRenderer.invoke('fold', playerIndex),
  checkCall: (playerIndex) => ipcRenderer.invoke('check-call', playerIndex),
  raiseBet: (playerIndex, amount) => ipcRenderer.invoke('raise-bet', playerIndex, amount),
  allIn: (playerIndex) => ipcRenderer.invoke('all-in', playerIndex),
  reBuyPlayer: (playerId) => ipcRenderer.invoke('re-buy-player', playerId),
  
  // subscribe to pushed updates from main
  onGameStateUpdated: (callback) => {
    ipcRenderer.on('game-state-updated', (event, state) => {
      try { callback(state); } catch (e) { console.error('onGameStateUpdated callback error', e); }
    });
  },
  
  // subscribe to bot actions for logging
  onBotAction: (callback) => {
    ipcRenderer.on('bot-action', (event, actionData) => {
      try { callback(actionData); } catch (e) { console.error('onBotAction callback error', e); }
    });
  }
});
