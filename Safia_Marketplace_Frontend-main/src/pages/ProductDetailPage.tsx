import { useState, useEffect } from 'react';
import { api, getImageUrl } from '../lib/api';
import Layout from '../components/Layout';
import Breadcrumb from '../components/Breadcrumb';
import LoadingState from '../components/LoadingState';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { Star, Truck, ShieldCheck, Package, ShoppingCart, Heart } from 'lucide-react';

interface ProductDetailPageProps {
  slug: string;
}

export default function ProductDetailPage({ slug }: ProductDetailPageProps) {
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const { addToCart } = useCart();
  const { isAuthenticated, login } = useAuth();

  useEffect(() => {
    loadProduct();
  }, [slug]);

  async function loadProduct() {
    setLoading(true);
    try {
      const data = await api.products.getBySlug(slug);
      setProduct(data);
    } catch (error) {
      console.error('Error loading product:', error);
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      if (confirm('Please login to add items to cart')) {
        login();
      }
      return;
    }
    if (product) {
      for (let i = 0; i < quantity; i++) {
        await addToCart(product);
      }
    }
  };

  const formatPrice = (price: number) => {
    const priceInThousands = price / 1000;
    return `${priceInThousands.toLocaleString('en-US')}k`;
  };

  if (loading) {
    return (
      <Layout currentPath="/catalog">
        <LoadingState message="Loading product..." fullScreen />
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout currentPath="/catalog">
        <div className="text-center py-16">
          <Package size={64} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h2>
          <p className="text-gray-600 mb-4">The product you're looking for doesn't exist.</p>
          <a href="/catalog" className="text-blue-600 hover:text-blue-700 font-medium">
            Browse all products
          </a>
        </div>
      </Layout>
    );
  }

  const rawImages = product.images && Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : product.image_url
      ? [product.image_url]
      : [];
  const images = rawImages.length > 0
    ? rawImages.map((img: string) => getImageUrl(img))
    : ['https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80'];

  return (
    <Layout currentPath="/catalog">
      <div className="space-y-8">
        <Breadcrumb
          items={[
            { label: 'Product Catalog', href: '/catalog' },
            { label: product.name }
          ]}
        />

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 p-4 sm:p-6 lg:p-8">
            <div>
              <div className="aspect-square bg-gray-50 rounded-xl overflow-hidden mb-4 border border-gray-100">
                <img
                  src={images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {images.map((image: string, index: number) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                        selectedImage === index
                          ? 'border-blue-600 shadow-md'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <img src={image} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
                  {product.rating_count > 0 && (
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            className={i < Math.floor(product.rating_average || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">
                        {product.rating_average?.toFixed(1)} ({product.rating_count} reviews)
                      </span>
                    </div>
                  )}
                </div>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <Heart size={24} className="text-gray-400 hover:text-red-500" />
                </button>
              </div>

              <div className="mb-6 pb-6 border-b border-gray-200">
                <div className="flex items-baseline space-x-2 mb-4">
                  <span className="text-4xl font-bold text-gray-900">
                    {formatPrice(product.price)}
                  </span>
                  <span className="text-xl text-gray-600">UZS</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                  <div className="flex items-center space-x-2 text-sm bg-blue-50 rounded-lg p-3">
                    <Truck className="text-blue-600 flex-shrink-0" size={20} />
                    <div>
                      <p className="font-medium text-gray-900">Delivery</p>
                      <p className="text-gray-600">{product.delivery_time || 'Contact us'}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 text-sm bg-green-50 rounded-lg p-3">
                    <ShieldCheck className="text-green-600 flex-shrink-0" size={20} />
                    <div>
                      <p className="font-medium text-gray-900">Warranty</p>
                      <p className="text-gray-600">Included</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 text-sm bg-blue-50 rounded-lg p-3">
                    <Package className="text-blue-600 flex-shrink-0" size={20} />
                    <div>
                      <p className="font-medium text-gray-900">In Stock</p>
                      <p className={product.stock_quantity > 0 ? 'text-green-600' : 'text-red-600'}>
                        {product.stock_quantity > 0 ? 'Available' : 'Out of Stock'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                  <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50 w-full sm:w-auto justify-between sm:justify-start">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-4 py-2 hover:bg-gray-100 transition-colors font-medium text-gray-700"
                    >
                      -
                    </button>
                    <span className="px-6 py-2 font-medium border-x border-gray-200 bg-white">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-4 py-2 hover:bg-gray-100 transition-colors font-medium text-gray-700"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={handleAddToCart}
                    disabled={product.stock_quantity === 0}
                    className="w-full sm:flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors flex items-center justify-center space-x-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ShoppingCart size={20} />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>

              {product.description && (
                <div>
                  <h3 className="font-bold text-lg mb-3 text-gray-900">Description</h3>
                  <p className="text-gray-700 leading-relaxed">{product.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h3 className="font-bold text-xl mb-6 text-gray-900">Customer Reviews</h3>
          <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-100">
            <Package size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600 font-medium">No reviews yet</p>
            <p className="text-gray-500 text-sm mt-1">Be the first to review this product!</p>
            <button className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors">
              Write a Review
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
