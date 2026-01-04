import { checkApiStatus } from './services/apiCheck';

// Vérifier l'état de l'API
checkApiStatus().then(result => {
  console.log('État de l\'API:', JSON.stringify(result, null, 2));
}).catch(error => {
  console.error('Erreur lors de la vérification:', error);
});