import Link from 'next/link';
import { MapPin, Star, Crown, BadgeCheck } from 'lucide-react';

interface TallerCardProps {
  id: string;
  name: string;
  slug: string;
  description: string;
  address: string;
  city: string;
  province: string;
  logo_url: string | null;
  plan: string;
  distance?: number;
}

export function TallerCard({ name, slug, description, address, city, province, logo_url, plan, distance }: TallerCardProps) {
  const isAssociated = ['starter', 'professional', 'enterprise'].includes(plan);
  const planBadgeColor = {
    enterprise: 'bg-purple-100 text-purple-700 border-purple-200',
    professional: 'bg-blue-100 text-blue-700 border-blue-200',
    starter: 'bg-green-100 text-green-700 border-green-200',
    listed: 'bg-stone-200 text-stone-600 border-stone-300',
  }[plan];

  const planLabel = {
    enterprise: 'Enterprise',
    professional: 'Professional',
    starter: 'Starter',
    listed: 'Listado',
  }[plan];

  return (
    <div className="group bg-white rounded-xl border border-stone-200 hover:border-amber-500 hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col">
      {/* Header with logo and plan badge */}
      <div className="relative h-40 bg-gradient-to-br from-stone-100 to-stone-200 flex items-center justify-center flex-shrink-0">
        {logo_url ? (
          <img
            src={logo_url}
            alt={name}
            className="h-24 w-24 object-contain rounded-lg shadow-md"
          />
        ) : (
          <div className="h-24 w-24 bg-white rounded-lg flex items-center justify-center shadow-md border-2 border-stone-300">
            <span className="text-4xl font-bold text-stone-500">
              {name.charAt(0)}
            </span>
          </div>
        )}
        
        {/* Plan badge */}
        <div className={`absolute top-3 right-3 px-3 py-1.5 rounded-full text-xs font-semibold border ${planBadgeColor} z-10`}>
          {isAssociated && <Crown className="w-3 h-3 inline mr-1" />}
          {planLabel}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow">
        <h3 className="font-bold text-lg text-stone-900 mb-2 group-hover:text-amber-600 transition-colors line-clamp-1" style={{ fontFamily: 'DM Serif Display, serif' }}>
          {name}
        </h3>
        
        <p className="text-sm text-stone-600 mb-3 line-clamp-2 leading-relaxed">
          {description}
        </p>

        {/* Location */}
        <div className="flex items-center text-sm text-stone-700 mb-4">
          <MapPin className="w-4 h-4 mr-2 flex-shrink-0 text-amber-600" />
          <span className="truncate">
            {city}, {province}
            {distance && ` • ${distance.toFixed(1)} km`}
          </span>
        </div>

        {/* CTA */}
        <div className="mt-auto">
          {isAssociated ? (
            <Link
              href={`/t/${slug}`}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-amber-600 hover:bg-white hover:text-amber-600 hover:border-2 hover:border-amber-600 text-white font-bold text-sm uppercase tracking-widest rounded-lg transition-all duration-300 border-2 border-amber-600"
            >
              <BadgeCheck className="w-4 h-4" />
              Reservar Cita
            </Link>
          ) : (
            <Link
              href={`/t/${slug}`}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold rounded-lg transition-colors border border-stone-300"
            >
              ¿Es tu taller?
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
