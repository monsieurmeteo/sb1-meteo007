import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { searchCities } from '../services/cityService';
import { City } from '../types/weather';

interface CitySearchProps {
  onCitySelect: (city: City) => void;
}

export const CitySearch: React.FC<CitySearchProps> = ({ onCitySelect }) => {
  const [query, setQuery] = useState('');
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const formatCityName = (name: string): string => {
    return name.toUpperCase().replace(/\s+/g, '-');
  };

  const handleSearch = async () => {
    if (query.length >= 3) {
      setLoading(true);
      try {
        const results = await searchCities(query);
        const formattedResults = results.map(city => ({
          ...city,
          name: formatCityName(city.name)
        }));
        setCities(formattedResults);
        setShowDropdown(true);
        
        if (/^\d{5}$/.test(query) && formattedResults.length === 1) {
          onCitySelect(formattedResults[0]);
          setQuery('');
          setShowDropdown(false);
        }
      } catch (error) {
        console.error('Error searching cities:', error);
      } finally {
        setLoading(false);
      }
    } else {
      setCities([]);
      setShowDropdown(false);
    }
  };

  useEffect(() => {
    const searchTimeout = setTimeout(handleSearch, 300);
    return () => clearTimeout(searchTimeout);
  }, [query]);

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (cities.length > 0) {
        onCitySelect(cities[0]);
        setQuery('');
        setShowDropdown(false);
      } else if (query.length >= 3) {
        await handleSearch();
      }
    }
  };

  return (
    <div className="relative">
      <div className="relative">
        <input
          type="text"
          placeholder="Ville ou code postal"
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-700 bg-gray-800 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-all duration-200"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          {loading ? (
            <div className="animate-spin h-4 w-4 border-2 border-blue-500 rounded-full border-t-transparent" />
          ) : (
            <Search className="text-gray-400" size={16} />
          )}
        </div>
      </div>

      {showDropdown && cities.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-gray-800 rounded-lg shadow-lg border border-gray-700 overflow-hidden">
          {cities.map((city) => (
            <button
              key={`${city.name}-${city.postalCode}`}
              className="w-full px-3 py-2 text-left hover:bg-gray-700 transition-colors duration-200 flex items-center gap-2"
              onClick={() => {
                onCitySelect(city);
                setQuery('');
                setShowDropdown(false);
              }}
            >
              <div>
                <span className="text-sm font-medium text-white">{city.name}</span>
                <span className="text-xs text-gray-400 ml-2">
                  {city.postalCode}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};