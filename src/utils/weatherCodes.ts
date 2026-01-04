interface WeatherCode {
  label: string;
  icon: string;
}

export const weatherCodes: Record<number, WeatherCode> = {
  0: { 
    label: 'Ciel dégagé',
    icon: 'CLEAR_DAY'
  },
  1: { 
    label: 'Principalement dégagé',
    icon: 'PARTLY_CLOUDY_DAY'
  },
  2: { 
    label: 'Partiellement nuageux',
    icon: 'PARTLY_CLOUDY_DAY'
  },
  3: { 
    label: 'Couvert',
    icon: 'CLOUDY'
  },
  45: { 
    label: 'Brouillard',
    icon: 'FOG'
  },
  48: { 
    label: 'Brouillard givrant',
    icon: 'FOG'
  },
  51: { 
    label: 'Bruine légère',
    icon: 'RAIN'
  },
  53: { 
    label: 'Bruine modérée',
    icon: 'RAIN'
  },
  55: { 
    label: 'Bruine dense',
    icon: 'RAIN'
  },
  61: { 
    label: 'Pluie légère',
    icon: 'RAIN'
  },
  63: { 
    label: 'Pluie modérée',
    icon: 'RAIN'
  },
  65: { 
    label: 'Pluie forte',
    icon: 'RAIN'
  },
  71: { 
    label: 'Neige légère',
    icon: 'SNOW'
  },
  73: { 
    label: 'Neige modérée',
    icon: 'SNOW'
  },
  75: { 
    label: 'Neige forte',
    icon: 'SNOW'
  },
  77: { 
    label: 'Grains de neige',
    icon: 'SNOW'
  },
  80: { 
    label: 'Averses légères',
    icon: 'SLEET'
  },
  81: { 
    label: 'Averses modérées',
    icon: 'SLEET'
  },
  82: { 
    label: 'Averses violentes',
    icon: 'SLEET'
  },
  95: { 
    label: 'Orage',
    icon: 'WIND'
  },
  96: { 
    label: 'Orage avec grêle légère',
    icon: 'WIND'
  },
  99: { 
    label: 'Orage avec grêle forte',
    icon: 'WIND'
  }
};