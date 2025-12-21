// Manages all DOM manipulation and UI updates

import { capitalizeStreet } from '../utils/formatters.js';

export class UIManager {
  constructor() {
    this.elements = this.cacheElements();
  }

  cacheElements() {
    return {
      // Screens
      setupScreen: document.getElementById('setup-screen'),
      gameScreen: document.getElementById('game-screen'),
      
      // Action panel
      actionPanel: document.getElementById('actionPanel'),
      actionButtons: document.getElementById('actionButtons'),
      currentPlayerName: document.getElementById('currentPlayerName'),
      currentPlayerStack: document.getElementById('currentPlayerStack'),
      
      // Game info
      potAmount: document.getElementById('potAmount'),
      tablePotAmount: document.getElementById('tablePotAmount'),
      handNumber: document.getElementById('handNumber'),
      currentStreet: document.getElementById('currentStreet'),
      blindsAmount: document.getElementById('blindsAmount'),
      gameTypeDisplay: document.getElementById('gameTypeDisplay'),
      blindsTimer: document.getElementById('blindsTimer'),
      
      // Cards and players
      communityCards: document.getElementById('communityCards'),
      playerInfoContainer: document.getElementById('playerInfoContainer'),
      playerCardsContainer: document.getElementById('playerCardsContainer'),
      
      // Hand history
      handHistory: document.getElementById('handHistory'),
      historyContent: document.getElementById('historyContent'),
      historyToggle: document.getElementById('historyToggle'),
      
      // Recent action display
      recentActionDisplay: document.getElementById('recentActionDisplay'),
      
      // Bet input
      betInputSection: document.getElementById('betInputSection'),
      betInputAmount: document.getElementById('betInputAmount'),
      confirmBetBtn: document.getElementById('confirmBetBtn'),
      cancelBetBtn: document.getElementById('cancelBetBtn')
    };
  }

  switchToGameScreen() {
    if (this.elements.setupScreen) {
      this.elements.setupScreen.classList.remove('active');
    }
    if (this.elements.gameScreen) {
      this.elements.gameScreen.classList.add('active');
    }
    this.setupHandHistoryToggle();
  }

  switchToSetupScreen() {
    if (this.elements.gameScreen) {
      this.elements.gameScreen.classList.remove('active');
    }
    if (this.elements.setupScreen) {
      this.elements.setupScreen.classList.add('active');
    }
  }

  setupHandHistoryToggle() {
    if (this.elements.historyToggle && this.elements.handHistory) {
      this.elements.historyToggle.addEventListener('click', () => {
        this.elements.handHistory.classList.toggle('expanded');
      });
    }
  }

  updatePot(amount) {
    if (this.elements.potAmount) {
      this.elements.potAmount.textContent = amount;
    }
    if (this.elements.tablePotAmount) {
      this.elements.tablePotAmount.textContent = amount;
    }
  }

  updateGameInfo(handNumber, street, blinds) {
    if (this.elements.handNumber) {
      this.elements.handNumber.textContent = handNumber;
    }
    if (this.elements.currentStreet) {
      this.elements.currentStreet.textContent = capitalizeStreet(street);
    }
    if (this.elements.blindsAmount) {
      this.elements.blindsAmount.textContent = `${blinds.small}/${blinds.big}`;
    }
  }

  updateGameType(gameMode) {
    if (this.elements.gameTypeDisplay) {
      const displayText = gameMode === 'tournament' ? 'Tournament' : 'Cash Game';
      this.elements.gameTypeDisplay.textContent = displayText;
    }
  }

  updateTournamentTimer(timeString) {
    if (this.elements.blindsTimer) {
      this.elements.blindsTimer.textContent = timeString;
    }
  }

  hideTournamentTimer() {
    const timerSection = document.getElementById('tournamentTimerSection');
    if (timerSection) {
      timerSection.style.display = 'none';
    }
  }

  showActionPanel() {
    if (this.elements.actionPanel) {
      this.elements.actionPanel.style.display = 'block';
    }
  }

  hideActionPanel() {
    if (this.elements.actionPanel) {
      this.elements.actionPanel.style.display = 'none';
    }
  }

  updateActionPanelPlayer(playerName, stack) {
    if (this.elements.currentPlayerName) {
      this.elements.currentPlayerName.textContent = playerName;
    }
    if (this.elements.currentPlayerStack) {
      this.elements.currentPlayerStack.textContent = `Stack: $${stack}`;
    }
  }

  clearActionButtons() {
    if (this.elements.actionButtons) {
      this.elements.actionButtons.innerHTML = '';
    }
  }

  addActionButton(text, className, onclick) {
    if (!this.elements.actionButtons) return null;
    
    const button = document.createElement('button');
    button.textContent = text;
    button.className = `button button-action ${className}`;
    button.onclick = onclick;
    this.elements.actionButtons.appendChild(button);
    return button;
  }

  showBetInput(actionType, maxAmount, minAmount, onConfirm, onCancel) {
    const section = this.elements.betInputSection;
    const label = section?.querySelector('label');
    const input = this.elements.betInputAmount;
    const confirmBtn = this.elements.confirmBetBtn;
    const cancelBtn = this.elements.cancelBetBtn;

    if (section && label && input && confirmBtn && cancelBtn) {
      label.textContent = `${actionType} Amount ($${minAmount} - $${maxAmount}):`;
      input.value = minAmount;
      input.min = minAmount;
      input.max = maxAmount;
      section.style.display = 'block';

      // Restrict input to numerical characters only
      const newInput = input.cloneNode(true);
      input.parentNode.replaceChild(newInput, input);
      this.elements.betInputAmount = newInput;

      newInput.addEventListener('input', (e) => {
        // Remove non-numeric characters
        let value = e.target.value.replace(/[^0-9]/g, '');
        e.target.value = value;

        // Warn if exceeding max amount (stack size)
        if (value && parseInt(value) > maxAmount) {
          // Show warning message
          let warningMsg = section.querySelector('.bet-warning');
          if (!warningMsg) {
            warningMsg = document.createElement('div');
            warningMsg.className = 'bet-warning';
            warningMsg.style.color = '#ff6b6b';
            warningMsg.style.fontSize = '0.9em';
            warningMsg.style.marginTop = '5px';
            section.appendChild(warningMsg);
          }
          warningMsg.textContent = `Cannot bet more than your stack ($${maxAmount})`;
        } else {
          // Remove warning if exists
          const warningMsg = section.querySelector('.bet-warning');
          if (warningMsg) {
            warningMsg.remove();
          }
        }
      });

      // Remove old event listeners by cloning
      const newConfirmBtn = confirmBtn.cloneNode(true);
      const newCancelBtn = cancelBtn.cloneNode(true);
      confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
      cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);

      // Update cached reference
      this.elements.confirmBetBtn = newConfirmBtn;
      this.elements.cancelBetBtn = newCancelBtn;

      newConfirmBtn.onclick = () => {
        const amount = parseInt(newInput.value);
        if (amount >= minAmount && amount <= maxAmount) {
          section.style.display = 'none';
          // Remove warning if exists
          const warningMsg = section.querySelector('.bet-warning');
          if (warningMsg) {
            warningMsg.remove();
          }
          onConfirm(amount);
        } else {
          alert(`Amount must be between $${minAmount} and $${maxAmount}`);
        }
      };

      newCancelBtn.onclick = () => {
        section.style.display = 'none';
        // Remove warning if exists
        const warningMsg = section.querySelector('.bet-warning');
        if (warningMsg) {
          warningMsg.remove();
        }
        onCancel();
      };
    }
  }

  hideBetInput() {
    if (this.elements.betInputSection) {
      this.elements.betInputSection.style.display = 'none';
    }
  }

  clearHistoryContent() {
    if (this.elements.historyContent) {
      this.elements.historyContent.innerHTML = '';
    }
  }

  appendToHistory(element) {
    if (this.elements.historyContent) {
      this.elements.historyContent.appendChild(element);
    }
  }
}
