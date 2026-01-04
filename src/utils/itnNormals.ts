// Moyennes mensuelles de l'ITN
const MONTHLY_NORMALS = [
  5.6,  // Janvier
  7.0,  // Février
  9.5,  // Mars
  13.0, // Avril
  16.5, // Mai
  20.0, // Juin
  23.5, // Juillet
  23.5, // Août
  20.0, // Septembre
  16.5, // Octobre
  13.0, // Novembre
  9.5   // Décembre
];

// Jours cumulés par mois (année non bissextile)
const CUMULATIVE_DAYS = [
  0,   // Début janvier
  31,  // Début février
  59,  // Début mars
  90,  // Début avril
  120, // Début mai
  151, // Début juin
  181, // Début juillet
  212, // Début août
  243, // Début septembre
  273, // Début octobre
  304, // Début novembre
  334, // Début décembre
  365  // Fin décembre
];

/**
 * Interpolation cubique de Hermite
 */
function cubicInterpolate(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  
  return (2 * t3 - 3 * t2 + 1) * p1 + 
         (t3 - 2 * t2 + t) * (p2 - p0) / 2 +
         (-2 * t3 + 3 * t2) * p2 +
         (t3 - t2) * (p3 - p1) / 2;
}

/**
 * Génère les normales journalières par interpolation
 */
export function generateDailyNormals(): number[] {
  const dailyNormals: number[] = [];
  
  // Étendre les données mensuelles pour l'interpolation
  const extendedMonths = [
    ...MONTHLY_NORMALS.slice(-1),
    ...MONTHLY_NORMALS,
    ...MONTHLY_NORMALS.slice(0, 1)
  ];
  
  // Pour chaque jour de l'année
  for (let day = 0; day < 365; day++) {
    // Trouver le mois correspondant
    let month = 0;
    while (day >= CUMULATIVE_DAYS[month + 1]) {
      month++;
    }
    
    // Calculer la position relative dans le mois (0 à 1)
    const monthStart = CUMULATIVE_DAYS[month];
    const monthEnd = CUMULATIVE_DAYS[month + 1];
    const t = (day - monthStart) / (monthEnd - monthStart);
    
    // Points pour l'interpolation
    const p0 = extendedMonths[month];
    const p1 = extendedMonths[month + 1];
    const p2 = extendedMonths[month + 2];
    const p3 = extendedMonths[month + 3];
    
    // Interpoler la valeur
    const value = cubicInterpolate(p0, p1, p2, p3, t);
    
    // Arrondir à une décimale
    dailyNormals.push(Math.round(value * 10) / 10);
  }
  
  return dailyNormals;
}

/**
 * Obtient la normale pour une date donnée
 */
export function getNormalForDate(date: Date): number {
  const normals = generateDailyNormals();
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((date.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
  return normals[dayOfYear] || normals[0];
}