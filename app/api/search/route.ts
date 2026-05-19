import { NextRequest, NextResponse } from 'next/server';
import { searchWorkshops, SearchFilters } from '@/lib/search/actions';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    const filters: SearchFilters = {
      query: searchParams.get('q') || undefined,
      lat: searchParams.get('lat') ? parseFloat(searchParams.get('lat')!) : undefined,
      lng: searchParams.get('lng') ? parseFloat(searchParams.get('lng')!) : undefined,
      radius: searchParams.get('radius') ? parseFloat(searchParams.get('radius')!) : 50, // default 50km
      plan: (searchParams.get('plan') as SearchFilters['plan']) || 'all',
      city: searchParams.get('city') || undefined,
      province: searchParams.get('province') || undefined,
    };

    console.log('Search API received filters:', filters);

    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '12', 10);

    const { workshops, total } = await searchWorkshops(filters, page, limit);

    return NextResponse.json({
      workshops,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { error: 'Failed to search workshops' },
      { status: 500 }
    );
  }
}
