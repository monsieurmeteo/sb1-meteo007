// Types
export type AlertLevel = 'extreme' | 'high' | 'medium' | 'low' | 'none';

// Fonction pour le gel selon les seuils exacts demandés
export const getFrostProbability = (tempMin: number): number => {
  if (tempMin <= -5) return 90;  // Gel sévère
  if (tempMin <= -2) return 70;  // Gel modéré
  if (tempMin <= 0) return 50;   // Gel léger
  if (tempMin <= 2) return 25;   // Risque de gel
  return 0;
};

// Fonction pour la chaleur - UTILISE UNIQUEMENT LA TEMPÉRATURE MAXIMALE
export const getHeatProbability = (tempMax: number): number => {
  if (tempMax >= 40) return 90;  // Chaleur extrême
  if (tempMax >= 35) return 70;  // Canicule
  if (tempMax >= 30) return 50;  // Très forte chaleur
  if (tempMax >= 25) return 25;  // Forte chaleur
  return 0;
};

// Fonction pour la pluie
export const getRainProbability = (baseProb: number, precipSum: number, weathercode: number): number => {
  if (precipSum === 0) return 0;
  if (precipSum >= 50) return 90;
  if (precipSum >= 30) return 70;
  if (precipSum >= 20) return 50;
  if (precipSum >= 10) return 25;
  if (precipSum >= 5) return 15;
  if (precipSum >= 1) return 10;
  return 5;
};

// Fonction pour le brouillard
export const getFogProbability = (fogHours: number, humidity: number, windSpeed: number): number => {
  if (fogHours >= 6) return 90;
  if (fogHours >= 4) return 70;
  if (fogHours >= 2) return 50;
  if (fogHours >= 1) return 25;
  return 0;
};

// Fonction pour la neige
export const getSnowProbability = (snowHours: number, precip: number, temp: number, weathercode: number, snowfallSum: number): number => {
  if ([75, 77].includes(weathercode)) return 90;
  if ([71, 73].includes(weathercode)) return 70;
  if (snowfallSum >= 10) return 90;
  if (snowfallSum >= 5) return 70;
  if (snowfallSum >= 2) return 50;
  if (snowfallSum > 0) return 25;
  return 0;
};

// Fonction pour l'orage basée sur l'échelle MUCAPE et la présence de précipitations
export const getThunderProbability = (cape: number, humidity: number, weathercode: number, precipSum: number): number => {
  // Si pas de précipitations, pas de risque d'orage
  if (precipSum === 0) return 0;

  // Si un code météo orageux est déjà présent, priorité maximale
  if ([96, 99].includes(weathercode)) return 90;  // Orage avec grêle
  if ([95].includes(weathercode)) return 70;      // Orage simple

  // Échelle MUCAPE (J/kg) - uniquement si précipitations
  if (cape >= 2000) {
    return 90;  // Très instable, risque de supercellules
  }
  if (cape >= 1000) {
    return 70;  // Saison orageuse typique, orages potentiellement violents
  }
  if (cape >= 500) {
    return 50;  // Début d'instabilité notable
  }
  if (cape >= 100) {
    return 20;  // Formation possible d'orages faibles/isolés
  }
  
  // En dessous de 100, risque très faible
  return 0;
};

// Fonction pour le vent
export const getWindProbability = (windSpeed: number): number => {
  if (windSpeed >= 100) return 90;
  if (windSpeed >= 80) return 70;
  if (windSpeed >= 60) return 50;
  if (windSpeed >= 40) return 25;
  return 0;
};

// Fonction pour déterminer le niveau d'alerte
export const getAlertLevel = (probability: number): AlertLevel => {
  if (probability >= 90) return 'extreme';
  if (probability >= 70) return 'high';
  if (probability >= 50) return 'medium';
  if (probability >= 25) return 'low';
  return 'none';
};

// Fonction pour obtenir la classe CSS d'alerte
export const getAlertClass = (level: AlertLevel): string => {
  switch (level) {
    case 'extreme':
      return 'bg-red-500/10 border border-red-500/30 probability-badge-extreme';
    case 'high':
      return 'bg-red-500/10 border border-red-500/30 probability-badge-high';
    case 'medium':
      return 'bg-red-500/10 border border-red-500/30 probability-badge-medium';
    default:
      return '';
  }
};

// Fonction pour déterminer si une valeur doit être animée
export const shouldAnimate = (probability: number): boolean => {
  return probability >= 50;
};