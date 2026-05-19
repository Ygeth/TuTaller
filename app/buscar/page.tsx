'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { SearchFilters } from '@/components/search/SearchFilters';
import { SearchResults } from '@/components/search/SearchResults';
import { SearchFilters as SearchFiltersType } from '@/lib/search/actions';

export default function BuscarPage() {
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<SearchFiltersType>({
    query: searchParams.get('q') || undefined,
    city: searchParams.get('city') || undefined,
    plan: (searchParams.get('plan') as SearchFiltersType['plan']) || 'all',
  });

  useEffect(() => {
    setFilters({
      query: searchParams.get('q') || undefined,
      city: searchParams.get('city') || undefined,
      plan: (searchParams.get('plan') as SearchFiltersType['plan']) || 'all',
    });
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="font-bold text-3xl text-gray-900 dark:text-white mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Buscar Talleres
          </h1>
          <p className="text-gray-600 dark:text-gray-400" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Encuentra el taller perfecto para tu vehículo
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-8">
              <SearchFilters
                onFiltersChange={setFilters}
                initialFilters={filters}
              />
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-3">
            <SearchResults filters={filters} />
          </div>
        </div>
      </div>
    </div>
  );
}
