// Manages game state persistence and restoration

export class GameStateManager {
  constructor() {
    this.storageKey = 'pokerGameSave';
    this.playerNameKey = 'pokerPlayerName';
  }

  saveGame(gameData) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(gameData));
      return true;
    } catch (error) {
      console.error('Failed to save game:', error);
      return false;
    }
  }

  loadGame() {
    try {
      const savedData = localStorage.getItem(this.storageKey);
      if (!savedData) return null;
      
      const saveData = JSON.parse(savedData);
      
      // Validate saved data
      if (!saveData.gameState?.players?.length) {
        console.warn('Invalid saved game, clearing');
        this.clearGame();
        return null;
      }
      
      return saveData;
    } catch (error) {
      console.error('Failed to load game:', error);
      return null;
    }
  }

  clearGame() {
    try {
      localStorage.removeItem(this.storageKey);
      return true;
    } catch (error) {
      console.error('Failed to clear game:', error);
      return false;
    }
  }

  savePlayerName(name) {
    try {
      localStorage.setItem(this.playerNameKey, name);
      return true;
    } catch (error) {
      console.error('Failed to save player name:', error);
      return false;
    }
  }

  loadPlayerName() {
    try {
      return localStorage.getItem(this.playerNameKey) || null;
    } catch (error) {
      console.error('Failed to load player name:', error);
      return null;
    }
  }
}
