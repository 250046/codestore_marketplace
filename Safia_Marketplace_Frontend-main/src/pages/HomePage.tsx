import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import Layout from '../components/Layout';
import HeroBanner from '../components/HeroBanner';
import CategoryGrid from '../components/CategoryGrid';
import ServicesGrid from '../components/ServicesGrid';
import ProductCard from '../components/ProductCard';
import LoadingState from '../components/LoadingState';
import { ArrowRight, TrendingUp } from 'lucide-react';

const homeCategoryOrder = [
  'it-technology',
  'plugins',
  'technical-equipments',
  'training-centre',
  'food-and-catering',
  'packaging-consumables',
];

export default function HomePage() {
  const [banners, setBanners] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [bannersData, categoriesData, servicesData, productsData] = await Promise.all([
        api.banners.list('home'),
        api.categories.list(),
        api.services.list(),
        api.products.featured(4),
      ]);

      setBanners(bannersData);

      // Order categories according to homepage order
      if (categoriesData && categoriesData.length > 0) {
        const bySlug = new Map(categoriesData.map((c: any) => [c.slug, c]));
        const ordered = homeCategoryOrder
          .map((slug) => bySlug.get(slug))
          .filter(Boolean);
        setCategories(ordered);
      }

      setServices(servicesData?.slice(0, 6) || []);
      setFeaturedProducts(productsData || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <Layout currentPath="/">
        <LoadingState message="Loading marketplace..." fullScreen />
      </Layout>
    );
  }

  return (
    <Layout currentPath="/">
      <div className="space-y-8 md:space-y-12">
        {banners.length > 0 && <HeroBanner banners={banners} />}

        {categories.length > 0 && (
          <section>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Shop by Category</h2>
                <p className="text-gray-600">Everything your business needs in one place</p>
              </div>
              <a
                href="/catalog"
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                <span>View all</span>
                <ArrowRight size={20} />
              </a>
            </div>
            <CategoryGrid categories={categories} />
          </section>
        )}

        {featuredProducts.length > 0 && (
          <section>
            <div className="flex items-center space-x-2 mb-6">
              <TrendingUp className="text-blue-600" size={28} />
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Featured Products</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {services.length > 0 && (
          <section>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Apps & Services</h2>
                <p className="text-gray-600">Digital solutions to grow your business</p>
              </div>
              <a
                href="/services"
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                <span>View all services</span>
                <ArrowRight size={20} />
              </a>
            </div>
            <ServicesGrid services={services} />
          </section>
        )}

        <section className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 sm:p-8 lg:p-12 text-white text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">
            Ready to grow your business?
          </h2>
          <p className="text-base sm:text-lg lg:text-xl text-blue-100 mb-6 sm:mb-8 max-w-2xl mx-auto">
            Join hundreds of restaurants and businesses that trust Codestore Marketplace for their supplies and services
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <a
              href="/catalog"
              className="w-full sm:w-auto px-8 py-3.5 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
            >
              Browse Products
            </a>
            <a
              href="/solutions"
              className="w-full sm:w-auto px-8 py-3.5 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-400 transition-colors"
            >
              View Solutions
            </a>
          </div>
        </section>
      </div>
    </Layout>
  );
}
