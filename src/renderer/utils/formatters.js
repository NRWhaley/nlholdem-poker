// Utility functions for formatting text and values

export function capitalizeStreet(street) {
  const map = {
    'preflop': 'Preflop',
    'flop': 'Flop',
    'turn': 'Turn',
    'river': 'River',
    'showdown': 'Showdown'
  };
  return map[street] || street;
}

export function formatPlayerType(type) {
  const typeMap = {
    'human': 'Human',
    'basic_bot': 'Basic Bot',
    'ml_bot': 'ML Bot'
  };
  return typeMap[type] || type;
}

export function getRandomBotName() {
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
  
  const randomName = botNames[Math.floor(Math.random() * botNames.length)];
  const randomNum = Math.floor(Math.random() * 100);
  return `${randomName}${randomNum > 50 ? randomNum : ''}`;
}
