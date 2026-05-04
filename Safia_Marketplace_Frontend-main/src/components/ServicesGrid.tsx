import * as Icons from 'lucide-react';

interface Service {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  price: number | null;
  price_type: string;
  is_free: boolean;
  delivery_time: string | null;
}

interface ServicesGridProps {
  services: Service[];
  showAll?: boolean;
}

export default function ServicesGrid({ services, showAll = false }: ServicesGridProps) {
  const displayServices = showAll ? services : services.slice(0, 6);

  const getIcon = (iconName: string | null) => {
    if (!iconName) return <Icons.Wrench size={24} />;
    const Icon = (Icons as any)[iconName];
    return Icon ? <Icon size={24} /> : <Icons.Wrench size={24} />;
  };

  const formatPrice = (service: Service) => {
    if (service.is_free) return 'Free';
    if (service.price_type === 'quote') return 'Request Quote';
    if (!service.price) return 'Contact us';

    const priceInThousands = service.price / 1000;
    const formatted = priceInThousands.toLocaleString('en-US');

    if (service.price_type === 'monthly') {
      return `${formatted}k UZS/mo`;
    }
    return `${formatted}k UZS`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {displayServices.map((service) => (
        <a
          key={service.id}
          href={`/services/${service.slug}`}
          className="group bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-all border border-gray-100"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 group-hover:bg-blue-100 transition-colors">
              {getIcon(service.icon)}
            </div>
            {service.is_free && (
              <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                Free
              </span>
            )}
            {service.price_type === 'quote' && (
              <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full">
                Quote
              </span>
            )}
          </div>

          <h3 className="font-bold text-lg mb-2 text-gray-900 group-hover:text-blue-600 transition-colors">
            {service.name}
          </h3>

          {service.description && (
            <p className="text-sm text-gray-600 mb-4 line-clamp-2">
              {service.description}
            </p>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <span className="font-semibold text-gray-900">
              {formatPrice(service)}
            </span>
            {service.delivery_time && (
              <span className="text-xs text-gray-500">
                {service.delivery_time}
              </span>
            )}
          </div>
        </a>
      ))}
    </div>
  );
}
