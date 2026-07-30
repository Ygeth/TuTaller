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
    <div className="group bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-orange-500 hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col">
      {/* Header with logo and plan badge */}
      <div className="relative h-28 bg-gradient-to-br from-neutral-100 to-neutral-200 dark:from-neutral-800 dark:to-neutral-900 flex items-center justify-center flex-shrink-0">
        {logo_url ? (
          <img
            src={logo_url}
            alt={name}
            className="h-16 w-16 object-contain rounded-lg shadow-sm"
          />
        ) : (
          <div className="h-16 w-16 bg-white dark:bg-neutral-800 rounded-lg flex items-center justify-center shadow-sm border border-neutral-300 dark:border-neutral-700">
            <span className="text-2xl font-display font-bold text-neutral-500 dark:text-neutral-400">
              {name.charAt(0)}
            </span>
          </div>
        )}
        
        {/* Plan badge */}
        <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-semibold border ${planBadgeColor} z-10`}>
          {isAssociated && <Crown className="w-3 h-3 inline mr-1" />}
          {planLabel}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-2 group-hover:text-orange-500 transition-colors line-clamp-1">
          {name}
        </h3>
        
        <p className="font-body text-sm text-neutral-600 dark:text-neutral-400 mb-3 line-clamp-2">
          {description}
        </p>

        {/* Location */}
        <div className="flex items-center text-sm text-neutral-700 dark:text-neutral-300 mb-3">
          <MapPin className="w-4 h-4 mr-2 flex-shrink-0 text-orange-500" />
          <span className="truncate font-body">
            {city}, {province}
            {distance && ` • ${distance.toFixed(1)} km`}
          </span>
        </div>

        {/* CTA */}
        <div className="mt-auto">
          {isAssociated ? (
            <Link
              href={`/t/${slug}`}
              className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold text-sm rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
            >
              <BadgeCheck className="w-4 h-4" />
              Reservar Cita
            </Link>
          ) : (
            <Link
              href={`/t/${slug}`}
              className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-body font-semibold text-sm rounded-xl transition-colors border border-neutral-300 dark:border-neutral-700"
            >
              ¿Es tu taller?
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
