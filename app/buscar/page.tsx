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
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      {/* Header */}
      <div className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-neutral-900 dark:text-white">
            Buscar Talleres
          </h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters Sidebar */}
          <aside className="lg:w-64 flex-shrink-0">
            <div className="lg:sticky lg:top-6">
              <SearchFilters
                onFiltersChange={setFilters}
                initialFilters={filters}
              />
            </div>
          </aside>

          {/* Results */}
          <main className="flex-1 min-w-0">
            <SearchResults filters={filters} />
          </main>
        </div>
      </div>
    </div>
  );
}
