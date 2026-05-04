import * as Icons from 'lucide-react';
import { getImageUrl } from '../lib/api';

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  icon: string | null;
}

interface CategoryGridProps {
  categories: Category[];
}

export default function CategoryGrid({ categories }: CategoryGridProps) {
  const getIcon = (iconName: string | null) => {
    if (!iconName) return <Icons.Package size={32} />;
    const Icon = (Icons as any)[iconName];
    return Icon ? <Icon size={32} /> : <Icons.Package size={32} />;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {categories.map((category) => (
        <a
          key={category.id}
          href={`/catalog/${category.slug}`}
          className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all"
        >
          <div className="relative h-48 overflow-hidden">
            {category.image_url ? (
              <>
                <img
                  src={getImageUrl(category.image_url)}
                  alt={category.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </>
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <div className="text-white">{getIcon(category.icon)}</div>
              </div>
            )}

            <div className="absolute bottom-4 left-4 right-4">
              <h3 className="text-white font-bold text-xl mb-1">
                {category.name}
              </h3>
              {category.description && (
                <p className="text-white/90 text-sm line-clamp-2">
                  {category.description}
                </p>
              )}
            </div>
          </div>

          <div className="p-4 flex items-center justify-between">
            <span className="text-sm font-medium text-blue-600 group-hover:text-blue-700">
              View Products
            </span>
            <Icons.ArrowRight
              size={18}
              className="text-blue-600 group-hover:translate-x-1 transition-transform"
            />
          </div>
        </a>
      ))}
    </div>
  );
}
