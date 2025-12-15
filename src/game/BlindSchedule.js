class BlindSchedule {
  constructor(startingLevel = 0) {
    this.levels = [
      { level: 1, small: 1, big: 2, ante: 0 },
      { level: 2, small: 2, big: 4, ante: 0 },
      { level: 3, small: 3, big: 6, ante: 0 },
      { level: 4, small: 5, big: 10, ante: 0 },
      { level: 5, small: 10, big: 20, ante: 0 },
      { level: 6, small: 15, big: 30, ante: 0 },
      { level: 7, small: 25, big: 50, ante: 5 },
      { level: 8, small: 50, big: 100, ante: 10 },
      { level: 9, small: 75, big: 150, ante: 15 },
      { level: 10, small: 100, big: 200, ante: 25 },
      { level: 11, small: 150, big: 300, ante: 30 },
      { level: 12, small: 200, big: 400, ante: 50 },
      { level: 13, small: 300, big: 600, ante: 75 },
      { level: 14, small: 400, big: 800, ante: 100 },
      { level: 15, small: 500, big: 1000, ante: 100 }
    ];
    
    this.currentLevelIndex = Math.min(startingLevel, this.levels.length - 1);
  }

  getCurrentLevel() {
    return this.levels[this.currentLevelIndex];
  }

  nextLevel() {
    if (this.currentLevelIndex < this.levels.length - 1) {
      this.currentLevelIndex++;
      return this.levels[this.currentLevelIndex];
    }
    return this.levels[this.currentLevelIndex];
  }

  getLevel(levelIndex) {
    if (levelIndex >= 0 && levelIndex < this.levels.length) {
      return this.levels[levelIndex];
    }
    return this.levels[this.levels.length - 1];
  }

  getLevelCount() {
    return this.levels.length;
  }
}

module.exports = BlindSchedule;
