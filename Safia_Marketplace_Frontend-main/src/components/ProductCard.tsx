import { Star, ShoppingCart, Truck, Globe } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { getImageUrl } from '../lib/api';

interface Product {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  short_description?: string | null;
  price: number | string;
  images?: any;
  image_url?: string;
  rating_average?: number;
  rating_count?: number;
  delivery_time?: string | null;
  stock_quantity?: number;
  website_url?: string | null;
}

interface ProductCardProps {
  product: Product;
  onPreviewClick?: (product: Product) => void;
}

export default function ProductCard({ product, onPreviewClick }: ProductCardProps) {
  const { addToCart } = useCart();
  const { isAuthenticated, login } = useAuth();
  const images = Array.isArray(product.images) ? product.images : [];
  const rawImage = product.image_url || images[0] || '';
  const mainImage = rawImage ? getImageUrl(rawImage) : 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80';
  const productSlug = product.slug || product.id;
  const hasPreview = onPreviewClick && product.website_url;

  const handleCardClick = (e: React.MouseEvent) => {
    if (hasPreview) {
      e.preventDefault();
      onPreviewClick(product);
    }
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      if (confirm('Please login to add items to cart')) {
        login();
      }
      return;
    }
    await addToCart(product);
  };

  const formatPrice = (price: number) => {
    const priceInThousands = price / 1000;
    return `${priceInThousands.toLocaleString('en-US')}k`;
  };
  const parsedPrice =
    typeof product.price === 'number'
      ? product.price
      : typeof product.price === 'string'
        ? Number(product.price.replace(/,/g, '').trim())
        : NaN;
  const showNumericPrice = Number.isFinite(parsedPrice);

  return (
    <a
      href={hasPreview ? '#' : `/product/${productSlug}`}
      onClick={handleCardClick}
      className={`group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all border border-gray-100 ${
        hasPreview ? 'cursor-pointer ring-0 hover:ring-2 hover:ring-blue-400/50' : ''
      }`}
    >
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <img
          src={mainImage}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {hasPreview && (
          <span className="absolute top-3 right-3 flex items-center space-x-1 px-2.5 py-1 bg-blue-600 text-white text-xs font-semibold rounded-full shadow-lg">
            <Globe size={12} />
            <span>Live Preview</span>
          </span>
        )}
        {product.stock_quantity !== undefined && product.stock_quantity <= 5 && product.stock_quantity > 0 && (
          <span className="absolute top-3 left-3 px-3 py-1 bg-orange-500 text-white text-xs font-semibold rounded-full">
            Low Stock
          </span>
        )}
        {product.stock_quantity !== undefined && product.stock_quantity === 0 && (
          <span className="absolute top-3 left-3 px-3 py-1 bg-red-500 text-white text-xs font-semibold rounded-full">
            Out of Stock
          </span>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2 group-hover:text-blue-600 transition-colors">
          {product.name}
        </h3>

        {(product.short_description || product.description) && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {product.short_description || product.description}
          </p>
        )}

        {product.rating_count && product.rating_count > 0 && product.rating_average && (
          <div className="flex items-center space-x-1 mb-3">
            <Star size={14} className="text-yellow-400 fill-yellow-400" />
            <span className="text-sm font-medium text-gray-900">
              {product.rating_average.toFixed(1)}
            </span>
            <span className="text-sm text-gray-500">
              ({product.rating_count})
            </span>
          </div>
        )}

        {product.delivery_time && (
          <div className="flex items-center space-x-1 mb-3 text-sm text-gray-600">
            <Truck size={14} />
            <span>{product.delivery_time}</span>
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div>
            <span className="text-xl font-bold text-gray-900">
              {showNumericPrice ? formatPrice(parsedPrice) : product.price}
            </span>
            {showNumericPrice && (
              <span className="text-sm text-gray-500 ml-1">UZS</span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            title="Add to cart"
            disabled={product.stock_quantity !== undefined && product.stock_quantity === 0}
          >
            <ShoppingCart size={18} />
          </button>
        </div>
      </div>
    </a>
  );
}
