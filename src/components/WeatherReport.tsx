import React from 'react';
import { Document, Page, Text, View, StyleSheet, PDFViewer, Font } from '@react-pdf/renderer';
import { WeatherData, City } from '../types/weather';
import { weatherCodes } from '../utils/weatherCodes';

interface WeatherReportProps {
  weatherData: WeatherData;
  city: City;
}

// Utiliser une police système par défaut pour éviter les problèmes de chargement
const styles = StyleSheet.create({
  page: {
    padding: 30,
    backgroundColor: '#F8FAFC',
    fontFamily: 'Helvetica'
  },
  header: {
    marginBottom: 30,
    backgroundColor: '#1E40AF',
    padding: 20,
    borderRadius: 10,
    color: 'white'
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: {
    fontSize: 28,
    marginBottom: 5,
    color: 'white',
    fontWeight: 'bold'
  },
  subtitle: {
    fontSize: 14,
    color: '#E5E7EB',
    marginBottom: 3
  },
  section: {
    marginBottom: 20,
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    border: 1,
    borderColor: '#E2E8F0'
  },
  sectionTitle: {
    fontSize: 18,
    color: '#1E40AF',
    marginBottom: 15,
    fontWeight: 'bold',
    borderBottom: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 5
  },
  row: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'center'
  },
  label: {
    flex: 1,
    fontSize: 12,
    color: '#64748B'
  },
  value: {
    flex: 1,
    fontSize: 12,
    color: '#1E293B',
    fontWeight: 'bold'
  },
  alert: {
    marginTop: 15,
    padding: 12,
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    borderLeft: 4,
    borderLeftColor: '#DC2626'
  },
  alertText: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: 'bold'
  },
  chart: {
    height: 150,
    marginVertical: 10,
    padding: 10,
    backgroundColor: '#F1F5F9',
    borderRadius: 8
  },
  chartBar: {
    backgroundColor: '#3B82F6',
    position: 'absolute',
    bottom: 0,
    width: '8%',
    borderRadius: 4
  },
  chartLabel: {
    position: 'absolute',
    bottom: -20,
    left: '50%',
    fontSize: 8,
    color: '#64748B'
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 10,
    paddingTop: 10,
    borderTop: 1,
    borderTopColor: '#E2E8F0'
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -10
  },
  gridItem: {
    width: '50%',
    padding: 10
  },
  statCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    border: 1,
    borderColor: '#E2E8F0'
  },
  statValue: {
    fontSize: 24,
    color: '#1E40AF',
    fontWeight: 'bold',
    marginBottom: 5
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B'
  },
  weatherIcon: {
    fontSize: 24,
    color: '#3B82F6',
    marginRight: 8
  }
});

const WeatherReport: React.FC<WeatherReportProps> = ({ weatherData, city }) => {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTemp = (temp: number) => `${Math.round(temp)}°C`;
  const formatPrecip = (precip: number) => `${precip.toFixed(1)} mm`;
  const formatWind = (wind: number) => `${Math.round(wind)} km/h`;

  // Données pour les graphiques
  const tempData = weatherData.daily.temperature_2m_max.slice(0, 7);
  const maxTemp = Math.max(...tempData);
  const minTemp = Math.min(...tempData);

  return (
    <PDFViewer style={{ width: '100%', height: '800px' }}>
      <Document>
        <Page size="A4" style={styles.page}>
          {/* En-tête */}
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <View>
                <Text style={styles.title}>Rapport Météorologique</Text>
                <Text style={styles.subtitle}>{city.name} ({city.postalCode})</Text>
                <Text style={styles.subtitle}>
                  Généré le {new Date().toLocaleDateString('fr-FR')}
                </Text>
              </View>
            </View>
          </View>

          {/* Statistiques principales */}
          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>
                  {formatTemp(Math.max(...weatherData.daily.temperature_2m_max))}
                </Text>
                <Text style={styles.statLabel}>Température maximale</Text>
              </View>
            </View>
            <View style={styles.gridItem}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>
                  {formatTemp(Math.min(...weatherData.daily.temperature_2m_min))}
                </Text>
                <Text style={styles.statLabel}>Température minimale</Text>
              </View>
            </View>
            <View style={styles.gridItem}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>
                  {formatPrecip(weatherData.daily.precipitation_sum.reduce((a, b) => a + b, 0))}
                </Text>
                <Text style={styles.statLabel}>Cumul de précipitations</Text>
              </View>
            </View>
            <View style={styles.gridItem}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>
                  {formatWind(Math.max(...weatherData.daily.windgusts_10m_max))}
                </Text>
                <Text style={styles.statLabel}>Rafales maximales</Text>
              </View>
            </View>
          </View>

          {/* Graphique des températures */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Évolution des températures</Text>
            <View style={styles.chart}>
              {tempData.map((temp, i) => {
                const height = ((temp - minTemp) / (maxTemp - minTemp)) * 100;
                return (
                  <View
                    key={i}
                    style={[
                      styles.chartBar,
                      {
                        height: `${height}%`,
                        left: `${i * 12 + 4}%`
                      }
                    ]}
                  >
                    <Text style={styles.chartLabel}>
                      {formatTemp(temp)}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Détails quotidiens */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Prévisions détaillées</Text>
            {weatherData.daily.time.slice(0, 7).map((date, index) => (
              <View key={date} style={{ marginBottom: 15 }}>
                <Text style={[styles.subtitle, { color: '#1E40AF', marginBottom: 5 }]}>
                  {formatDate(date)}
                </Text>
                <View style={styles.row}>
                  <Text style={styles.label}>Température max/min :</Text>
                  <Text style={styles.value}>
                    {formatTemp(weatherData.daily.temperature_2m_max[index])} / {formatTemp(weatherData.daily.temperature_2m_min[index])}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Précipitations :</Text>
                  <Text style={styles.value}>
                    {formatPrecip(weatherData.daily.precipitation_sum[index])}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Probabilité de pluie :</Text>
                  <Text style={styles.value}>
                    {weatherData.daily.precipitation_probability_max[index]}%
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Rafales de vent :</Text>
                  <Text style={styles.value}>
                    {formatWind(weatherData.daily.windgusts_10m_max[index])}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Conditions :</Text>
                  <Text style={styles.value}>
                    {weatherCodes[weatherData.hourly.weathercode[index * 24]].label}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Alertes */}
          {(weatherData.daily.temperature_2m_max.some(temp => temp >= 30) ||
            weatherData.daily.windgusts_10m_max.some(wind => wind >= 70)) && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Alertes météorologiques</Text>
              {weatherData.daily.temperature_2m_max.some(temp => temp >= 30) && (
                <View style={styles.alert}>
                  <Text style={styles.alertText}>
                    ⚠️ Attention : Des températures élevées sont prévues
                  </Text>
                </View>
              )}
              {weatherData.daily.windgusts_10m_max.some(wind => wind >= 70) && (
                <View style={styles.alert}>
                  <Text style={styles.alertText}>
                    ⚠️ Attention : Des rafales de vent importantes sont attendues
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Pied de page */}
          <Text style={styles.footer}>
            © {new Date().getFullYear()} MONSIEUR METEO - Données fournies par Open-Meteo
          </Text>
        </Page>
      </Document>
    </PDFViewer>
  );
};

export default WeatherReport;