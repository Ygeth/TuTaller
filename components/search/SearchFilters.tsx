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
    <div className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 shadow-md">
      {/* Main search bar */}
      <div className="space-y-2 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
          <input
            type="text"
            placeholder="¿Qué necesitas reparar?"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 font-body text-sm"
          />
        </div>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Ciudad o código postal"
            value={city}
            onChange={(e) => handleCityChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 font-body text-sm"
          />
        </div>
        <button
          onClick={handleSearch}
          className="w-full px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold text-sm rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
        >
          Buscar
        </button>
      </div>

      {/* Advanced filters */}
      <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4 space-y-3">
          {/* Plan filter */}
          <div>
            <label className="block text-xs font-display font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
              Tipo de taller
            </label>
            <div className="flex flex-wrap gap-1.5">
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
                  className={`px-3 py-1.5 rounded-lg text-xs font-body font-medium transition-colors ${
                    plan === option.value
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                  }`}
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
              className="flex items-center gap-1.5 text-xs font-body text-orange-500 hover:text-orange-600 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5" />
              Usar mi ubicación
            </button>
          </div>

          {/* Clear filters */}
          <div className="flex justify-end">
            <button
              onClick={handleClear}
              className="flex items-center gap-1.5 text-xs font-body text-neutral-600 dark:text-neutral-400 hover:text-red-500 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              Limpiar filtros
            </button>
          </div>
        </div>
    </div>
  );
}
