// lib/search/actions.ts
import { createClient } from "@/lib/supabase/server";

export interface SearchFilters {
  query?: string;
  lat?: number;
  lng?: number;
  radius?: number; // in kilometers
  plan?: 'listed' | 'starter' | 'professional' | 'enterprise' | 'associated' | 'all';
  city?: string;
  province?: string;
}

export interface WorkshopResult {
  id: string;
  name: string;
  slug: string;
  description: string;
  address: string;
  city: string;
  province: string;
  postal_code: string;
  phone: string;
  email: string;
  logo_url: string | null;
  cover_url: string | null;
  latitude: number | null;
  longitude: number | null;
  plan: string;
  distance?: number; // in kilometers
}

export async function searchWorkshops(
  filters: SearchFilters,
  page: number = 1,
  limit: number = 12
): Promise<{ workshops: WorkshopResult[]; total: number }> {
  const supabase = await createClient();
  
  console.log('searchWorkshops called with filters:', filters);
  
  let query = supabase
    .from('tenants')
    .select('*', { count: 'exact' })
    .eq('is_active', true);

  // Full-text search on name and description
  if (filters.query) {
    query = query.or(`name.ilike.%${filters.query}%,description.ilike.%${filters.query}%`);
  }

  // Location-based search using PostGIS
  // Note: For now, we'll filter by distance in JavaScript after fetching
  // A production implementation would use a PostGIS function or raw SQL

  // Filter by plan
  if (filters.plan && filters.plan !== 'all') {
    if (filters.plan === 'associated') {
      query = query.in('plan', ['starter', 'professional', 'enterprise']);
    } else {
      query = query.eq('plan', filters.plan);
    }
  }

  // Filter by city
  if (filters.city) {
    console.log('Applying city filter:', filters.city);
    query = query.ilike('city', `%${filters.city}%`);
  }

  // Filter by province
  if (filters.province) {
    query = query.ilike('province', `%${filters.province}%`);
  }

  // Sort: associated workshops first, then by plan tier
  const planOrder = { enterprise: 0, professional: 1, starter: 2, listed: 3 };
  query = query.order('plan', { ascending: true });

  // Pagination
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;

  console.log('Search query result:', { error, count, dataLength: data?.length });

  if (error) {
    console.error('Error searching workshops:', error);
    return { workshops: [], total: 0 };
  }

  // Calculate distance if location is provided
  let workshops = data || [];
  if (filters.lat && filters.lng) {
    workshops = workshops.map(workshop => {
      if (workshop.latitude && workshop.longitude) {
        const distance = calculateDistance(
          filters.lat!,
          filters.lng!,
          workshop.latitude,
          workshop.longitude
        );
        return { ...workshop, distance };
      }
      return workshop;
    });

    // Sort by distance
    workshops.sort((a, b) => {
      const distA = a.distance || Infinity;
      const distB = b.distance || Infinity;
      return distA - distB;
    });
  }

  return { workshops, total: count || 0 };
}

export async function getFeaturedWorkshops(limit: number = 6): Promise<WorkshopResult[]> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('tenants')
    .select('*')
    .eq('is_active', true)
    .in('plan', ['enterprise', 'professional', 'starter'])
    .order('plan', { ascending: true })
    .limit(limit);

  if (error) {
    console.error('Error fetching featured workshops:', error);
    return [];
  }

  return data || [];
}

export async function getNearbyWorkshops(
  lat: number,
  lng: number,
  radius: number = 10 // default 10km
): Promise<WorkshopResult[]> {
  return searchWorkshops({ lat, lng, radius }, 1, 20).then(result => result.workshops);
}

// Haversine formula to calculate distance between two points in kilometers
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}
