// Manages tournament timer display and blind level tracking

export class TournamentTimer {
  constructor() {
    this.gameStartTime = null;
    this.levelUpInterval = 0; // Minutes between blind increases
    this.timerInterval = null;
  }

  start(intervalMinutes) {
    this.gameStartTime = Date.now();
    this.levelUpInterval = intervalMinutes;
    
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }

    // Update timer every second
    this.timerInterval = setInterval(() => {
      this.update();
    }, 1000);
  }

  stop() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  update() {
    const timerDisplay = document.getElementById('blindsTimer');
    if (!timerDisplay || !this.gameStartTime) return;

    const elapsedMs = Date.now() - this.gameStartTime;
    const intervalMs = this.levelUpInterval * 60 * 1000;
    const remainingMs = intervalMs - (elapsedMs % intervalMs);

    const minutes = Math.floor(remainingMs / 60000);
    const seconds = Math.floor((remainingMs % 60000) / 1000);
    timerDisplay.textContent = `Next Blinds: ${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  getStartTime() {
    return this.gameStartTime;
  }

  getInterval() {
    return this.levelUpInterval;
  }

  setStartTime(time) {
    this.gameStartTime = time;
  }

  setInterval(intervalMinutes) {
    this.levelUpInterval = intervalMinutes;
  }

  isRunning() {
    return this.timerInterval !== null;
  }
}
