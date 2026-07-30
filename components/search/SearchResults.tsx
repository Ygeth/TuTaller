'use client';

import { useEffect, useState } from 'react';
import { TallerCard } from './TallerCard';
import { WorkshopResult } from '@/lib/search/actions';
import { Loader2, SearchX } from 'lucide-react';

interface SearchResultsProps {
  filters: {
    query?: string;
    city?: string;
    lat?: number;
    lng?: number;
    radius?: number;
    plan?: string;
  };
}

export function SearchResults({ filters }: SearchResultsProps) {
  const [workshops, setWorkshops] = useState<WorkshopResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (filters.query) params.append('q', filters.query);
        if (filters.city) params.append('city', filters.city);
        if (filters.lat) params.append('lat', filters.lat.toString());
        if (filters.lng) params.append('lng', filters.lng.toString());
        if (filters.radius) params.append('radius', filters.radius.toString());
        if (filters.plan) params.append('plan', filters.plan);
        params.append('page', page.toString());
        params.append('limit', '12');

        const response = await fetch(`/api/search?${params.toString()}`);
        const data = await response.json();

        if (page === 1) {
          setWorkshops(data.workshops);
        } else {
          setWorkshops(prev => [...prev, ...data.workshops]);
        }
        setTotal(data.total);
        setHasMore(data.page < data.totalPages);
      } catch (error) {
        console.error('Error fetching search results:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [filters, page]);

  const handleLoadMore = () => {
    setPage(prev => prev + 1);
  };

  if (loading && page === 1) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
      </div>
    );
  }

  if (workshops.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed border-neutral-300 dark:border-neutral-700 rounded-xl bg-neutral-50 dark:bg-neutral-800">
        <SearchX className="w-12 h-12 text-neutral-400 mx-auto mb-3" />
        <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-2">
          No se encontraron talleres
        </h3>
        <p className="font-body text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
          Intenta con otros términos de búsqueda o amplía el área de búsqueda.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Results count */}
      <div className="mb-4">
        <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
          {total} {total === 1 ? 'taller encontrado' : 'talleres encontrados'}
        </p>
      </div>

      {/* Results grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {workshops.map((workshop) => (
          <TallerCard key={workshop.id} {...workshop} />
        ))}
      </div>

      {/* Load more button */}
      {hasMore && (
        <div className="flex justify-center">
          <button
            onClick={handleLoadMore}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Cargando...
              </>
            ) : (
              'Cargar más resultados'
            )}
          </button>
        </div>
      )}
    </div>
  );
}
