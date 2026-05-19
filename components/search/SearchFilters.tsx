'use client';

import { useState } from 'react';
import { Search, MapPin, X } from 'lucide-react';
import { SearchFilters as SearchFiltersType } from '@/lib/search/actions';

interface SearchFiltersProps {
  onFiltersChange: (filters: SearchFiltersType) => void;
  initialFilters?: SearchFiltersType;
}

export function SearchFilters({ onFiltersChange, initialFilters }: SearchFiltersProps) {
  const [query, setQuery] = useState(initialFilters?.query || '');
  const [city, setCity] = useState(initialFilters?.city || '');
  const [plan, setPlan] = useState<SearchFiltersType['plan']>(initialFilters?.plan || 'all');

  const handleSearch = () => {
    onFiltersChange({
      query: query || undefined,
      city: city || undefined,
      plan,
    });
  };

  const handlePlanChange = (newPlan: SearchFiltersType['plan']) => {
    setPlan(newPlan);
    onFiltersChange({
      query: query || undefined,
      city: city || undefined,
      plan: newPlan,
    });
  };

  const handleCityChange = (newCity: string) => {
    setCity(newCity);
    onFiltersChange({
      query: query || undefined,
      city: newCity || undefined,
      plan,
    });
  };

  const handleQueryChange = (newQuery: string) => {
    setQuery(newQuery);
    onFiltersChange({
      query: newQuery || undefined,
      city: city || undefined,
      plan,
    });
  };

  const handleClear = () => {
    setQuery('');
    setCity('');
    setPlan('all');
    onFiltersChange({});
  };

  const handleUseLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          onFiltersChange({
            query: query || undefined,
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            radius: 50,
            city: city || undefined,
            plan,
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('No se pudo obtener tu ubicación. Por favor, introduce tu ciudad manualmente.');
        }
      );
    } else {
      alert('Tu navegador no soporta geolocalización.');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
      {/* Main search bar */}
      <div className="space-y-3 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="¿Qué necesitas reparar? (ej. cambio de aceite, frenos)"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
            style={{ fontFamily: 'DM Sans, sans-serif' }}
          />
        </div>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Tu ciudad o código postal"
            value={city}
            onChange={(e) => handleCityChange(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
            style={{ fontFamily: 'DM Sans, sans-serif' }}
          />
        </div>
        <button
          onClick={handleSearch}
          className="w-full px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors"
          style={{ fontFamily: 'DM Sans, sans-serif' }}
        >
          Buscar
        </button>
      </div>

      {/* Advanced filters */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-4">
          {/* Plan filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2" style={{ fontFamily: 'DM Sans, sans-serif' }}>
              Tipo de taller
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'all', label: 'Todos' },
                { value: 'associated', label: 'Asociados' },
                { value: 'listed', label: 'Listados' },
                { value: 'enterprise', label: 'Enterprise' },
                { value: 'professional', label: 'Professional' },
                { value: 'starter', label: 'Starter' },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => handlePlanChange(option.value as SearchFiltersType['plan'])}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    plan === option.value
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                  style={{ fontFamily: 'DM Sans, sans-serif' }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Location button */}
          <div>
            <button
              onClick={handleUseLocation}
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 transition-colors"
              style={{ fontFamily: 'DM Sans, sans-serif' }}
            >
              <MapPin className="w-4 h-4" />
              Usar mi ubicación actual
            </button>
          </div>

          {/* Clear filters */}
          <div className="flex justify-end">
            <button
              onClick={handleClear}
              className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-red-500 transition-colors"
              style={{ fontFamily: 'DM Sans, sans-serif' }}
            >
              <X className="w-4 h-4" />
              Limpiar filtros
            </button>
          </div>
        </div>
    </div>
  );
}
