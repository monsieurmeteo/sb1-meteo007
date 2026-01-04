// Seuils de canicule officiels de Météo-France par département
export interface HeatwaveThreshold {
  dayThreshold: number;
  nightThreshold: number;
}

export const HEATWAVE_THRESHOLDS: Record<string, HeatwaveThreshold> = {
  // Auvergne-Rhône-Alpes
  '01': { dayThreshold: 35, nightThreshold: 20 }, // Ain
  '03': { dayThreshold: 34, nightThreshold: 18 }, // Allier
  '07': { dayThreshold: 36, nightThreshold: 21 }, // Ardèche
  '15': { dayThreshold: 32, nightThreshold: 18 }, // Cantal
  '26': { dayThreshold: 36, nightThreshold: 21 }, // Drôme
  '38': { dayThreshold: 34, nightThreshold: 19 }, // Isère
  '42': { dayThreshold: 35, nightThreshold: 19 }, // Loire
  '43': { dayThreshold: 32, nightThreshold: 18 }, // Haute-Loire
  '63': { dayThreshold: 34, nightThreshold: 19 }, // Puy-de-Dôme
  '69': { dayThreshold: 34, nightThreshold: 20 }, // Rhône
  '73': { dayThreshold: 34, nightThreshold: 19 }, // Savoie
  '74': { dayThreshold: 34, nightThreshold: 19 }, // Haute-Savoie

  // Bourgogne-Franche-Comté
  '21': { dayThreshold: 34, nightThreshold: 19 }, // Côte-d'Or
  '25': { dayThreshold: 33, nightThreshold: 19 }, // Doubs
  '39': { dayThreshold: 34, nightThreshold: 20 }, // Jura
  '58': { dayThreshold: 34, nightThreshold: 19 }, // Nièvre
  '70': { dayThreshold: 34, nightThreshold: 18 }, // Haute-Saône
  '71': { dayThreshold: 34, nightThreshold: 20 }, // Saône-et-Loire
  '89': { dayThreshold: 35, nightThreshold: 19 }, // Yonne
  '90': { dayThreshold: 33, nightThreshold: 18 }, // Territoire de Belfort

  // Bretagne
  '22': { dayThreshold: 30, nightThreshold: 18 }, // Côtes d'Armor
  '29': { dayThreshold: 30, nightThreshold: 18 }, // Finistère
  '35': { dayThreshold: 32, nightThreshold: 18 }, // Ille-et-Vilaine
  '56': { dayThreshold: 32, nightThreshold: 18 }, // Morbihan

  // Centre-Val de Loire
  '18': { dayThreshold: 35, nightThreshold: 19 }, // Cher
  '28': { dayThreshold: 34, nightThreshold: 18 }, // Eure-et-Loir
  '36': { dayThreshold: 35, nightThreshold: 19 }, // Indre
  '37': { dayThreshold: 35, nightThreshold: 19 }, // Indre-et-Loire
  '41': { dayThreshold: 35, nightThreshold: 19 }, // Loir-et-Cher
  '45': { dayThreshold: 34, nightThreshold: 19 }, // Loiret

  // Corse (seuils spécifiques à l'île)
  '2A': { dayThreshold: 35, nightThreshold: 25 }, // Corse-du-Sud
  '2B': { dayThreshold: 35, nightThreshold: 25 }, // Haute-Corse

  // Grand Est
  '08': { dayThreshold: 33, nightThreshold: 18 }, // Ardennes
  '10': { dayThreshold: 35, nightThreshold: 18 }, // Aube
  '51': { dayThreshold: 34, nightThreshold: 18 }, // Marne
  '52': { dayThreshold: 34, nightThreshold: 19 }, // Haute-Marne
  '54': { dayThreshold: 34, nightThreshold: 18 }, // Meurthe-et-Moselle
  '55': { dayThreshold: 34, nightThreshold: 18 }, // Meuse
  '57': { dayThreshold: 34, nightThreshold: 19 }, // Moselle
  '67': { dayThreshold: 34, nightThreshold: 19 }, // Bas-Rhin
  '68': { dayThreshold: 35, nightThreshold: 19 }, // Haut-Rhin
  '88': { dayThreshold: 34, nightThreshold: 18 }, // Vosges

  // Hauts-de-France
  '02': { dayThreshold: 33, nightThreshold: 18 }, // Aisne
  '59': { dayThreshold: 33, nightThreshold: 18 }, // Nord
  '60': { dayThreshold: 34, nightThreshold: 18 }, // Oise
  '62': { dayThreshold: 32, nightThreshold: 18 }, // Pas-de-Calais
  '80': { dayThreshold: 33, nightThreshold: 18 }, // Somme

  // Île-de-France
  '75': { dayThreshold: 31, nightThreshold: 21 }, // Paris
  '77': { dayThreshold: 34, nightThreshold: 18 }, // Seine-et-Marne
  '78': { dayThreshold: 33, nightThreshold: 20 }, // Yvelines
  '91': { dayThreshold: 35, nightThreshold: 20 }, // Essonne
  '92': { dayThreshold: 31, nightThreshold: 21 }, // Hauts-de-Seine
  '93': { dayThreshold: 31, nightThreshold: 21 }, // Seine-St-Denis
  '94': { dayThreshold: 31, nightThreshold: 21 }, // Val-de-Marne
  '95': { dayThreshold: 35, nightThreshold: 20 }, // Val-D'Oise

  // Normandie
  '14': { dayThreshold: 31, nightThreshold: 18 }, // Calvados
  '27': { dayThreshold: 34, nightThreshold: 19 }, // Eure
  '50': { dayThreshold: 30, nightThreshold: 17 }, // Manche
  '61': { dayThreshold: 34, nightThreshold: 19 }, // Orne
  '76': { dayThreshold: 33, nightThreshold: 18 }, // Seine-Maritime

  // Nouvelle-Aquitaine
  '16': { dayThreshold: 36, nightThreshold: 20 }, // Charente
  '17': { dayThreshold: 34, nightThreshold: 20 }, // Charente-Maritime
  '19': { dayThreshold: 36, nightThreshold: 19 }, // Corrèze
  '23': { dayThreshold: 34, nightThreshold: 20 }, // Creuse
  '24': { dayThreshold: 36, nightThreshold: 20 }, // Dordogne
  '33': { dayThreshold: 35, nightThreshold: 21 }, // Gironde
  '40': { dayThreshold: 35, nightThreshold: 20 }, // Landes
  '47': { dayThreshold: 36, nightThreshold: 20 }, // Lot-et-Garonne
  '64': { dayThreshold: 34, nightThreshold: 20 }, // Pyrénées-Atlantiques
  '79': { dayThreshold: 35, nightThreshold: 20 }, // Deux-Sèvres
  '86': { dayThreshold: 34, nightThreshold: 20 }, // Vienne
  '87': { dayThreshold: 35, nightThreshold: 19 }, // Haute-Vienne

  // Occitanie
  '09': { dayThreshold: 34, nightThreshold: 19 }, // Ariège
  '11': { dayThreshold: 37, nightThreshold: 23 }, // Aude
  '12': { dayThreshold: 36, nightThreshold: 19 }, // Aveyron
  '30': { dayThreshold: 36, nightThreshold: 23 }, // Gard
  '31': { dayThreshold: 36, nightThreshold: 21 }, // Haute-Garonne
  '32': { dayThreshold: 36, nightThreshold: 20 }, // Gers
  '34': { dayThreshold: 36, nightThreshold: 23 }, // Hérault
  '46': { dayThreshold: 36, nightThreshold: 20 }, // Lot
  '48': { dayThreshold: 33, nightThreshold: 18 }, // Lozère
  '65': { dayThreshold: 34, nightThreshold: 19 }, // Hautes-Pyrénées
  '66': { dayThreshold: 37, nightThreshold: 24 }, // Pyrénées-Orientales
  '81': { dayThreshold: 36, nightThreshold: 21 }, // Tarn
  '82': { dayThreshold: 36, nightThreshold: 21 }, // Tarn-et-Garonne

  // Pays de la Loire
  '44': { dayThreshold: 34, nightThreshold: 20 }, // Loire-Atlantique
  '49': { dayThreshold: 34, nightThreshold: 20 }, // Maine-et-Loire
  '53': { dayThreshold: 34, nightThreshold: 20 }, // Mayenne
  '72': { dayThreshold: 35, nightThreshold: 20 }, // Sarthe
  '85': { dayThreshold: 34, nightThreshold: 20 }, // Vendée

  // Provence-Alpes-Côte d'Azur
  '04': { dayThreshold: 36, nightThreshold: 19 }, // Alpes-de-Haute-Provence
  '05': { dayThreshold: 34, nightThreshold: 18 }, // Hautes-Alpes
  '06': { dayThreshold: 32, nightThreshold: 24 }, // Alpes-Maritimes
  '13': { dayThreshold: 36, nightThreshold: 24 }, // Bouches-du-Rhône
  '83': { dayThreshold: 36, nightThreshold: 24 }, // Var
  '84': { dayThreshold: 36, nightThreshold: 21 }, // Vaucluse
};

// Géolocalisation précise des départements (centres géographiques)
export const DEPARTMENT_COORDINATES: Record<string, { lat: number; lng: number; name: string }> = {
  // Auvergne-Rhône-Alpes
  '01': { lat: 46.1, lng: 5.3, name: 'Ain' },
  '03': { lat: 46.4, lng: 3.2, name: 'Allier' },
  '07': { lat: 44.7, lng: 4.4, name: 'Ardèche' },
  '15': { lat: 45.0, lng: 2.7, name: 'Cantal' },
  '26': { lat: 44.7, lng: 5.2, name: 'Drôme' },
  '38': { lat: 45.2, lng: 5.7, name: 'Isère' },
  '42': { lat: 45.7, lng: 4.2, name: 'Loire' },
  '43': { lat: 45.1, lng: 3.8, name: 'Haute-Loire' },
  '63': { lat: 45.7, lng: 3.1, name: 'Puy-de-Dôme' },
  '69': { lat: 45.8, lng: 4.6, name: 'Rhône' },
  '73': { lat: 45.5, lng: 6.3, name: 'Savoie' },
  '74': { lat: 46.0, lng: 6.4, name: 'Haute-Savoie' },

  // Bourgogne-Franche-Comté
  '21': { lat: 47.5, lng: 4.7, name: 'Côte-d\'Or' },
  '25': { lat: 47.2, lng: 6.3, name: 'Doubs' },
  '39': { lat: 46.7, lng: 5.7, name: 'Jura' },
  '58': { lat: 47.1, lng: 3.5, name: 'Nièvre' },
  '70': { lat: 47.6, lng: 6.1, name: 'Haute-Saône' },
  '71': { lat: 46.6, lng: 4.5, name: 'Saône-et-Loire' },
  '89': { lat: 47.8, lng: 3.6, name: 'Yonne' },
  '90': { lat: 47.6, lng: 6.9, name: 'Territoire de Belfort' },

  // Bretagne
  '22': { lat: 48.5, lng: -2.8, name: 'Côtes d\'Armor' },
  '29': { lat: 48.2, lng: -4.1, name: 'Finistère' },
  '35': { lat: 48.2, lng: -1.7, name: 'Ille-et-Vilaine' },
  '56': { lat: 47.9, lng: -2.8, name: 'Morbihan' },

  // Centre-Val de Loire
  '18': { lat: 47.1, lng: 2.4, name: 'Cher' },
  '28': { lat: 48.4, lng: 1.4, name: 'Eure-et-Loir' },
  '36': { lat: 46.8, lng: 1.7, name: 'Indre' },
  '37': { lat: 47.2, lng: 0.7, name: 'Indre-et-Loire' },
  '41': { lat: 47.6, lng: 1.4, name: 'Loir-et-Cher' },
  '45': { lat: 47.9, lng: 2.2, name: 'Loiret' },

  // Corse
  '2A': { lat: 41.9, lng: 8.9, name: 'Corse-du-Sud' },
  '2B': { lat: 42.4, lng: 9.2, name: 'Haute-Corse' },

  // Grand Est
  '08': { lat: 49.8, lng: 4.7, name: 'Ardennes' },
  '10': { lat: 48.3, lng: 4.1, name: 'Aube' },
  '51': { lat: 48.9, lng: 4.2, name: 'Marne' },
  '52': { lat: 48.1, lng: 5.1, name: 'Haute-Marne' },
  '54': { lat: 48.7, lng: 6.2, name: 'Meurthe-et-Moselle' },
  '55': { lat: 49.0, lng: 5.4, name: 'Meuse' },
  '57': { lat: 49.1, lng: 6.7, name: 'Moselle' },
  '67': { lat: 48.6, lng: 7.5, name: 'Bas-Rhin' },
  '68': { lat: 47.9, lng: 7.3, name: 'Haut-Rhin' },
  '88': { lat: 48.2, lng: 6.4, name: 'Vosges' },

  // Hauts-de-France
  '02': { lat: 49.5, lng: 3.5, name: 'Aisne' },
  '59': { lat: 50.6, lng: 3.1, name: 'Nord' },
  '60': { lat: 49.4, lng: 2.4, name: 'Oise' },
  '62': { lat: 50.5, lng: 2.5, name: 'Pas-de-Calais' },
  '80': { lat: 49.9, lng: 2.3, name: 'Somme' },

  // Île-de-France
  '75': { lat: 48.8566, lng: 2.3522, name: 'Paris' },
  '77': { lat: 48.6, lng: 3.0, name: 'Seine-et-Marne' },
  '78': { lat: 48.8, lng: 1.9, name: 'Yvelines' },
  '91': { lat: 48.5, lng: 2.2, name: 'Essonne' },
  '92': { lat: 48.9, lng: 2.2, name: 'Hauts-de-Seine' },
  '93': { lat: 48.9, lng: 2.4, name: 'Seine-St-Denis' },
  '94': { lat: 48.7, lng: 2.4, name: 'Val-de-Marne' },
  '95': { lat: 49.1, lng: 2.1, name: 'Val-D\'Oise' },

  // Normandie
  '14': { lat: 49.1, lng: -0.4, name: 'Calvados' },
  '27': { lat: 49.1, lng: 1.2, name: 'Eure' },
  '50': { lat: 49.1, lng: -1.3, name: 'Manche' },
  '61': { lat: 48.6, lng: 0.1, name: 'Orne' },
  '76': { lat: 49.7, lng: 1.0, name: 'Seine-Maritime' },

  // Nouvelle-Aquitaine
  '16': { lat: 45.9, lng: 0.3, name: 'Charente' },
  '17': { lat: 45.9, lng: -0.9, name: 'Charente-Maritime' },
  '19': { lat: 45.3, lng: 1.9, name: 'Corrèze' },
  '23': { lat: 46.0, lng: 2.1, name: 'Creuse' },
  '24': { lat: 45.1, lng: 0.7, name: 'Dordogne' },
  '33': { lat: 44.8, lng: -0.6, name: 'Gironde' },
  '40': { lat: 43.9, lng: -0.8, name: 'Landes' },
  '47': { lat: 44.4, lng: 0.4, name: 'Lot-et-Garonne' },
  '64': { lat: 43.3, lng: -0.7, name: 'Pyrénées-Atlantiques' },
  '79': { lat: 46.5, lng: -0.3, name: 'Deux-Sèvres' },
  '86': { lat: 46.6, lng: 0.4, name: 'Vienne' },
  '87': { lat: 45.9, lng: 1.3, name: 'Haute-Vienne' },

  // Occitanie
  '09': { lat: 42.9, lng: 1.6, name: 'Ariège' },
  '11': { lat: 43.1, lng: 2.4, name: 'Aude' },
  '12': { lat: 44.3, lng: 2.6, name: 'Aveyron' },
  '30': { lat: 44.0, lng: 4.2, name: 'Gard' },
  '31': { lat: 43.4, lng: 1.3, name: 'Haute-Garonne' },
  '32': { lat: 43.7, lng: 0.4, name: 'Gers' },
  '34': { lat: 43.6, lng: 3.3, name: 'Hérault' },
  '46': { lat: 44.6, lng: 1.6, name: 'Lot' },
  '48': { lat: 44.5, lng: 3.5, name: 'Lozère' },
  '65': { lat: 43.0, lng: 0.1, name: 'Hautes-Pyrénées' },
  '66': { lat: 42.6, lng: 2.5, name: 'Pyrénées-Orientales' },
  '81': { lat: 43.8, lng: 2.2, name: 'Tarn' },
  '82': { lat: 44.0, lng: 1.3, name: 'Tarn-et-Garonne' },

  // Pays de la Loire
  '44': { lat: 47.3, lng: -1.6, name: 'Loire-Atlantique' },
  '49': { lat: 47.4, lng: -0.5, name: 'Maine-et-Loire' },
  '53': { lat: 48.1, lng: -0.6, name: 'Mayenne' },
  '72': { lat: 48.0, lng: 0.2, name: 'Sarthe' },
  '85': { lat: 46.7, lng: -1.4, name: 'Vendée' },

  // Provence-Alpes-Côte d'Azur
  '04': { lat: 44.1, lng: 6.2, name: 'Alpes-de-Haute-Provence' },
  '05': { lat: 44.5598, lng: 6.0822, name: 'Hautes-Alpes' }, // Gap
  '06': { lat: 43.9, lng: 7.1, name: 'Alpes-Maritimes' },
  '13': { lat: 43.5, lng: 5.1, name: 'Bouches-du-Rhône' },
  '83': { lat: 43.4, lng: 6.2, name: 'Var' },
  '84': { lat: 44.0, lng: 5.2, name: 'Vaucluse' },
};

/**
 * Trouve le département le plus proche d'une coordonnée donnée
 */
export const findNearestDepartment = (lat: number, lng: number): string => {
  let nearestDept = '75'; // Paris par défaut
  let minDistance = Infinity;

  Object.entries(DEPARTMENT_COORDINATES).forEach(([deptCode, coords]) => {
    const distance = Math.sqrt(
      Math.pow(lat - coords.lat, 2) + Math.pow(lng - coords.lng, 2)
    );
    
    if (distance < minDistance) {
      minDistance = distance;
      nearestDept = deptCode;
    }
  });

  return nearestDept;
};

/**
 * Calcule la probabilité de canicule selon les seuils officiels
 */
export const getHeatwaveProbability = (
  lat: number, 
  lng: number, 
  tempMax: number, 
  tempMin: number
): { probability: number; department: string; thresholds: HeatwaveThreshold; details: string } => {
  const deptCode = findNearestDepartment(lat, lng);
  const thresholds = HEATWAVE_THRESHOLDS[deptCode] || HEATWAVE_THRESHOLDS['75'];
  const deptInfo = DEPARTMENT_COORDINATES[deptCode];

  // Calcul de la probabilité basé sur les seuils officiels
  let probability = 0;
  let details = '';

  const dayExceeded = tempMax >= thresholds.dayThreshold;
  const nightExceeded = tempMin >= thresholds.nightThreshold;

  if (dayExceeded && nightExceeded) {
    probability = 90; // Canicule confirmée
    details = `Seuils jour ET nuit dépassés (${tempMax}°/${tempMin}° vs ${thresholds.dayThreshold}°/${thresholds.nightThreshold}°)`;
  } else if (dayExceeded) {
    probability = 60; // Seuil jour dépassé
    details = `Seuil jour dépassé (${tempMax}° vs ${thresholds.dayThreshold}°)`;
  } else if (nightExceeded) {
    probability = 40; // Seuil nuit dépassé
    details = `Seuil nuit dépassé (${tempMin}° vs ${thresholds.nightThreshold}°)`;
  } else {
    // Calcul de proximité des seuils
    const dayProximity = Math.max(0, (tempMax - (thresholds.dayThreshold - 3)) / 3);
    const nightProximity = Math.max(0, (tempMin - (thresholds.nightThreshold - 3)) / 3);
    probability = Math.min(30, Math.max(dayProximity, nightProximity) * 30);
    
    if (probability > 0) {
      details = `Approche des seuils (${tempMax}°/${tempMin}° vs ${thresholds.dayThreshold}°/${thresholds.nightThreshold}°)`;
    } else {
      details = `Températures normales (${tempMax}°/${tempMin}° vs ${thresholds.dayThreshold}°/${thresholds.nightThreshold}°)`;
    }
  }

  return {
    probability: Math.round(probability),
    department: `${deptInfo?.name || 'Inconnu'} (${deptCode})`,
    thresholds,
    details
  };
};