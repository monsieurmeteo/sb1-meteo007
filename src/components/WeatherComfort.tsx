// ... (garder le début du fichier inchangé)

// Dans le composant WeatherComfort, modifier le span de la température ressentie :

<span className={`text-2xl font-bold ${comfort.color} ${
  feelsLike >= 35 || feelsLike <= 0 ? 'alert-high' :
  feelsLike >= 30 || feelsLike <= 5 ? 'alert-medium' :
  feelsLike >= 25 || feelsLike <= 10 ? 'alert-low' : ''
}`}>
  {Math.round(feelsLike)}°C
</span>